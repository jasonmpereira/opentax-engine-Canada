/**
 * The agent contract, locked: --json always yields one object with `ok`,
 * errors carry { code, message, data, hint }, and exit codes are stable.
 * (Runs against dist — `pnpm build` first, as CI does.)
 *
 * Retargeted to the Canadian T1 on 2026-08-01 (Phase 4). The contract itself
 * is jurisdiction-neutral and unchanged; only the facts and the numbers moved.
 *
 * Every expected value below was read off the running CLI, not hand-derived —
 * these are regression locks on a working binary, and $11,430.50 also matches
 * the corpus's own golden fixture for the same return.
 *
 * NOTE ON `--as-of`. Every case passes one explicitly. The corpus covers
 * TY2025 only, and the CLI defaults `asOf` to today — which is now 2026, so a
 * bare invocation refuses with NO_APPLICABLE_RULE. That is the corpus being
 * honest about a year it has not been given, but it does mean the date is not
 * optional in practice today.
 */

import { execFileSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getCorpus } from "@opencantax/corpus-ca-federal";
import { FACT_FLAGS, FLAG_EXEMPT_FACTS, flagFor } from "../src/flags.js";

const cli = path.join(import.meta.dirname, "..", "dist", "bin.js");

/** A complete identity — every defaultless fact, so refusals are meaningful. */
const WHO = [
  "--province", "ON",
  "--marital", "single",
  "--birth-year", "1985",
  "--spouse-income", "0",
  "--dependant-income", "0",
];
const TY2025 = ["--as-of", "2025-06-15"];

function run(args: string[]): { code: number; stdout: string } {
  try {
    const stdout = execFileSync("node", [cli, ...args], {
      encoding: "utf8",
      // full Canadian proofs run past 140 KB; the 1 MiB default is not enough
      // once the AMT and CWB subtrees are included
      maxBuffer: 16 * 1024 * 1024,
    });
    return { code: 0, stdout };
  } catch (err) {
    const e = err as { status: number; stdout: string };
    return { code: e.status, stdout: e.stdout ?? "" };
  }
}

// Every case here SPAWNS A NODE SUBPROCESS that loads the whole corpus, so the
// unit is a process start plus a 177-rule corpus load, not a function call.
// The file takes ~4s on its own and vitest's default per-test timeout is 5s,
// which the suite crossed intermittently under full parallel load once the
// corpus grew. Raised deliberately: the CLI itself answers in ~0.2s, so this
// is the harness being given honest room, not a slow path being hidden.
describe.skipIf(!existsSync(cli))("CLI agent contract (--json)", { timeout: 30_000 }, () => {
  it("success: ok=true with value, formatted, assumptions, proof; exit 0", () => {
    const { code, stdout } = run(["eval", ...WHO, "--employment", "85000", ...TY2025, "--json"]);
    expect(code).toBe(0);
    const out = JSON.parse(stdout);
    expect(out.ok).toBe(true);
    expect(out.target).toBe("ca.federal.net_tax");
    // 14.5% x 57,375 + 20.5% x 27,625 = 13,982.50, less credits of 2,552.00
    expect(out.value).toEqual({ type: "money", value: "1143050" });
    expect(out.formatted).toBe("$11,430.50");
    expect(Array.isArray(out.assumptions)).toBe(true);
    expect(out.proof.root.citation.source).toContain("Income Tax Act");
  });

  it("temporal versioning: TY2026 refuses rather than reusing the 2025 table", () => {
    // s. 117.1 indexes the thresholds annually and CRA's 2026 T1 package does
    // not exist until January 2027. Answering would mean guessing.
    const { code, stdout } = run(["eval", ...WHO, "--employment", "85000", "--as-of", "2026-06-15", "--json"]);
    expect(code).toBe(3);
    const out = JSON.parse(stdout);
    expect(out.ok).toBe(false);
    expect(out.error.code).toBe("NO_APPLICABLE_RULE");
  });

  it("missing facts: NEEDS_FACTS with data.missing and a hint; exit 2", () => {
    const { code, stdout } = run(["eval", "--employment", "50000", ...TY2025, "--json"]);
    expect(code).toBe(2);
    const out = JSON.parse(stdout);
    expect(out.ok).toBe(false);
    expect(out.error.code).toBe("NEEDS_FACTS");
    expect(out.error.data.missing.map((m: { factId: string }) => m.factId)).toContain(
      "maritalStatus",
    );
    expect(out.error.hint).toContain("--marital");
  });

  it("uncovered case: exit 3, structured code", () => {
    // TY2024 is before anything this corpus models.
    const { code, stdout } = run(["eval", ...WHO, "--employment", "50000", "--as-of", "2024-06-30", "--json"]);
    expect(code).toBe(3);
    const out = JSON.parse(stdout);
    expect(out.ok).toBe(false);
    expect(out.error.code).toBe("NO_APPLICABLE_RULE");
    expect(out.error.hint.length).toBeGreaterThan(0);
  });

  it("marital-status aliases normalize, and common-law stays distinct", () => {
    // "Common-Law" -> "common-law". It is a defined term (ITA s. 248(1)) and
    // is NOT folded into "married": several rules read the two separately.
    const { code, stdout } = run([
      "eval", "--province", "QC", "--marital", "Common-Law", "--birth-year", "1985",
      "--spouse-income", "30000", "--dependant-income", "0",
      "--employment", "85000", ...TY2025, "--json",
    ]);
    expect(code).toBe(0);
    expect(JSON.parse(stdout).ok).toBe(true);
  });

  it("rejects a province that is not a CRA code, without guessing", () => {
    const { code, stdout } = run([
      "eval", "--province", "Ontario", "--marital", "single", "--birth-year", "1985",
      "--spouse-income", "0", "--dependant-income", "0",
      "--employment", "50000", ...TY2025, "--json",
    ]);
    expect(code).not.toBe(0);
    expect(stdout).toContain("two-letter");
  });

  it("a refundable benefit flows through the same envelope", () => {
    // The Canada Workers Benefit is refundable and is its own target — it is
    // NOT part of net federal tax (line 42000).
    const { code, stdout } = run([
      "eval", ...WHO, "--employment", "20000", ...TY2025,
      "--target", "ca.federal.cwb", "--json",
    ]);
    expect(code).toBe(0);
    const out = JSON.parse(stdout);
    expect(out.formatted).toBe("$1,633.00");
  });

  it("facts --json: discoverable input catalog", () => {
    const { code, stdout } = run(["facts", "--json"]);
    expect(code).toBe(0);
    const out = JSON.parse(stdout);
    expect(out.ok).toBe(true);
    const employment = out.facts.find((f: { id: string }) => f.id === "employmentIncome");
    expect(employment.required).toBe(true);
    expect(employment.type).toBe("money");
  });

  it("check: refutes a wrong claim (exit 1) and verifies a right one (exit 0)", () => {
    const wrong = run(["check", ...WHO, "--employment", "85000", "--expect", "9999", ...TY2025, "--json"]);
    expect(wrong.code).toBe(1);
    const w = JSON.parse(wrong.stdout);
    expect(w.verdict).toBe("refuted");
    expect(w.formattedActual).toBe("$11,430.50");

    const right = run(["check", ...WHO, "--employment", "85000", "--expect", "11430.50", ...TY2025, "--json"]);
    expect(right.code).toBe(0);
    expect(JSON.parse(right.stdout).verdict).toBe("verified");
  });

  it("a malformed proof file yields a clean JSON error, never a stack trace", () => {
    const bad = path.join(tmpdir(), `opentax-bad-proof-${process.pid}.json`);
    writeFileSync(
      bad,
      JSON.stringify({
        schemaVersion: "1",
        artifactHash: "sha256:junk",
        target: "x",
        asOf: "2025-12-31",
        root: {},
      }),
    );
    const { code, stdout } = run(["verify", bad, "--json"]);
    expect(code).toBe(1);
    const out = JSON.parse(stdout); // throws if a stack trace polluted stdout
    expect(out.ok).toBe(false);
    expect(out.error.code).toContain("VERIFY");
  });
});

describe("flag table completeness", () => {
  it("every corpus fact has an inline flag (or a conscious FLAG_EXEMPT_FACTS entry)", () => {
    const factIds = getCorpus().facts.map((f) => f.id);
    for (const id of factIds) {
      if (FLAG_EXEMPT_FACTS.has(id)) continue;
      expect(flagFor(id), `fact "${id}" needs an entry in cli/src/flags.ts`).toBeDefined();
    }
  });

  it("every flag maps to a real corpus fact", () => {
    const factIds = new Set(getCorpus().facts.map((f) => f.id));
    for (const f of FACT_FLAGS) {
      expect(factIds.has(f.factId), `flag ${f.option} maps to unknown fact "${f.factId}"`).toBe(true);
    }
  });

  it("nothing is exempt — every Canadian fact is reachable from the command line", () => {
    // The US table needed 45 exemptions (dependant-qualification, corporate
    // and S-corp facts). The Canadian catalogue is small enough that `eval`
    // can express any return the corpus can compute, and that is worth
    // keeping true as facts are added.
    expect(FLAG_EXEMPT_FACTS.size).toBe(0);
    expect(FACT_FLAGS.length).toBe(getCorpus().facts.length);
  });
});
