/**
 * `ca.provincial_tax` — the single entry point for T1 line 42800.
 *
 * The dispatch depends on `match` evaluating LAZILY. Only the selected branch
 * runs, which is what lets the Quebec branch hold an `unsupported` node
 * without poisoning every other province's return. If `match` were eager,
 * every Canadian return would refuse.
 */

import { coerceFacts, evaluate, NotModeledError } from "@opencantax/opentax-core";
import { describe, expect, it } from "vitest";
import { getCorpus } from "../src/index.js";

const TY2025 = "2025-06-15";

function cents(facts: Record<string, unknown>, target: string): bigint {
  const c = getCorpus();
  const r = evaluate(c, coerceFacts(c, facts), { asOf: TY2025, target });
  if (r.value.type !== "money") throw new Error(`${target} is not money`);
  return r.value.cents;
}

const BASE = {
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
  employmentIncome: 60000,
} as const;

const JURISDICTIONS: [string, string][] = [
  ["AB", "ca.ab.provincial_tax"],
  ["BC", "ca.bc.provincial_tax"],
  ["MB", "ca.mb.provincial_tax"],
  ["NB", "ca.nb.provincial_tax"],
  ["NL", "ca.nl.provincial_tax"],
  ["NS", "ca.ns.provincial_tax"],
  ["NT", "ca.nt.provincial_tax"],
  ["NU", "ca.nu.provincial_tax"],
  ["ON", "ca.on.provincial_tax"],
  ["PE", "ca.pe.provincial_tax"],
  ["SK", "ca.sk.provincial_tax"],
  ["YT", "ca.yt.provincial_tax"],
];

describe("dispatches to the right Form 428", () => {
  it.each(JURISDICTIONS)("%s routes to %s", (province, ruleId) => {
    const facts = { ...BASE, province };
    expect(cents(facts, "ca.provincial_tax")).toBe(cents(facts, ruleId));
  });

  it("covers all twelve — every jurisdiction that files a Form 428", () => {
    expect(JURISDICTIONS).toHaveLength(12);
  });

  it("gives twelve genuinely different answers on identical facts", () => {
    // If any two matched it would suggest a copied parameter block. At
    // $60,000 the spread runs from Nunavut's $1,788 to Nova Scotia's $6,058.
    const answers = JURISDICTIONS.map(([province]) => cents({ ...BASE, province }, "ca.provincial_tax"));
    expect(new Set(answers.map(String)).size).toBe(12);
  });
});

describe("Quebec refuses rather than reporting nil", () => {
  it("throws NotModeled, because a Quebec resident files a TP-1 instead", () => {
    expect(() => cents({ ...BASE, province: "QC" }, "ca.provincial_tax")).toThrow(NotModeledError);
  });

  it("carries a resolvable link to what would close it", () => {
    try {
      cents({ ...BASE, province: "QC" }, "ca.provincial_tax");
      expect.unreachable("Quebec should refuse");
    } catch (e) {
      expect(e).toBeInstanceOf(NotModeledError);
      expect((e as NotModeledError).message).toContain("https://www.revenuquebec.ca");
    }
  });

  it("does not stop a Quebec return computing its federal tax or abatement", () => {
    // The refusal is CONDITIONAL. A Quebec filer still gets every federal
    // answer, including the abatement that exists because of this very
    // arrangement.
    const qc = { ...BASE, province: "QC" };
    expect(cents(qc, "ca.federal.net_tax")).toBeGreaterThan(0n);
    expect(cents(qc, "ca.federal.quebec_abatement")).toBeGreaterThan(0n);
  });

  it("does not stop any OTHER province computing line 42800", () => {
    // The lazy-match property, stated as a test: the Quebec branch exists in
    // the same expression and must never be reached for an Ontario return.
    expect(cents({ ...BASE, province: "ON" }, "ca.provincial_tax")).toBeGreaterThan(0n);
  });
});
