/**
 * Pins the MCP input schema to the corpus fact registry.
 *
 * The failure this guards against was real: a hand-curated schema fell behind
 * the corpus, and because unknown keys were silently stripped, a calculate_tax
 * call returned ok:true computed on a fraction of the facts given — a silent
 * wrong from the very tool whose contract is "compute or refuse loudly".
 *
 * RETARGETED TO CANADA on 2026-08-03. The US corpus carried four returns and
 * so partitioned facts across individual, business, fiduciary and s. 152
 * dependent domains; this corpus carries the T1 only, so the surviving
 * invariant is the GROUP partition — every corpus fact in exactly one group of
 * the nested calculate_tax schema, so a new fact cannot be added without being
 * placed. That is the check that would have caught the original bug, and it is
 * the one worth keeping.
 */

import { describe, expect, it } from "vitest";
import { z } from "zod";
import { evaluate } from "@opencantax/opentax-core";
import {
  buildFacts,
  buildFactsValidated,
  corpus,
  domainOf,
  FACT_SHAPE,
  factIdsForDomain,
  flattenFactsArg,
  INDIVIDUAL_GROUPS,
  individualNestedShape,
} from "../src/schema.js";

const TY2025 = "2025-12-31";

describe("the group partition", () => {
  it("covers every corpus fact exactly once — no gaps, no duplicates, no stale entries", () => {
    const grouped = Object.values(INDIVIDUAL_GROUPS).flat();
    expect(new Set(grouped).size).toBe(grouped.length); // no duplicates

    const corpusIds = new Set(corpus.facts.map((f) => f.id));
    for (const id of grouped) {
      expect(corpusIds.has(id), `group entry "${id}" is not a corpus fact (stale)`).toBe(true);
    }
    for (const id of corpusIds) {
      expect(grouped.includes(id), `corpus fact "${id}" is in no group — add it to INDIVIDUAL_GROUPS`).toBe(true);
    }
  });

  it("treats every Canadian fact as an individual fact", () => {
    // The T1 is the only return here, so the domain split the US corpus
    // needed collapses to one.
    for (const f of corpus.facts) expect(domainOf(f.id)).toBe("individual");
    expect(factIdsForDomain().length).toBe(corpus.facts.length);
  });

  it("keeps the flat runtime validator covering every fact plus target/asOf", () => {
    const flatKeys = new Set(Object.keys(FACT_SHAPE));
    for (const f of corpus.facts) expect(flatKeys.has(f.id)).toBe(true);
  });
});

describe("strict validation (no silent stripping anywhere)", () => {
  const nested = z.object(individualNestedShape).strict();

  it("rejects unknown top-level keys on the nested calculate_tax schema", () => {
    expect(() => nested.parse({ notAFact: 1, asOf: TY2025 })).toThrow();
  });

  it("rejects unknown keys inside a group", () => {
    expect(() => nested.parse({ income: { notAFact: 1 }, asOf: TY2025 })).toThrow();
  });

  it("rejects unknown keys in the runtime facts object, naming the key", () => {
    expect(() => buildFactsValidated({ wages: 50000, asOf: TY2025 })).toThrow(/wages/);
  });

  it("rejects the same fact given both flat and in a group", () => {
    expect(() =>
      flattenFactsArg({ employmentIncome: 50000, income: { employmentIncome: 60000 } }),
    ).toThrow();
  });
});

describe("grouped and flat inputs build identical engine facts", () => {
  const flat = {
    province: "ON",
    maritalStatus: "single",
    birthYear: 1985,
    employmentIncome: 85000,
    spouseNetIncome: 0,
    eligibleDependantNetIncome: 0,
    asOf: TY2025,
  };
  const grouped = {
    identification: { province: "ON", maritalStatus: "single", birthYear: 1985 },
    income: { employmentIncome: 85000 },
    family: { spouseNetIncome: 0, eligibleDependantNetIncome: 0 },
    asOf: TY2025,
  };

  it("produces the same facts either way", () => {
    expect(buildFactsValidated(grouped).facts).toEqual(buildFactsValidated(flat).facts);
  });

  it("computes the same answer either way", () => {
    const a = buildFactsValidated(flat);
    const b = buildFactsValidated(grouped);
    const at = (x: ReturnType<typeof buildFactsValidated>) =>
      evaluate(corpus, x.facts, { asOf: x.asOf, target: "ca.federal.net_tax" }).value;
    expect(at(a)).toEqual(at(b));
  });

  it("coerces int facts given as JSON numbers", () => {
    const built = buildFactsValidated({ ...flat, benefits: { numCcbChildren6to17: 2 } });
    expect(built.facts.numCcbChildren6to17).toEqual({ type: "int", value: "2" });
  });
});

describe("targeting", () => {
  it("defaults to net federal tax", () => {
    expect(buildFacts({ province: "ON", asOf: TY2025 }).target).toBe("ca.federal.net_tax");
  });

  it("moves to the bottom line when withholding is supplied", () => {
    // Jason's rule: do not report tax payable unless asked for it AND given
    // the tax withheld. Supplying withholding is the ask.
    expect(buildFacts({ province: "ON", incomeTaxDeducted: 12000, asOf: TY2025 }).target).toBe(
      "ca.federal.refund_or_balance_owing",
    );
  });

  it("an explicit target always wins", () => {
    expect(
      buildFacts({ province: "ON", incomeTaxDeducted: 12000, target: "ca.provincial_tax", asOf: TY2025 }).target,
    ).toBe("ca.provincial_tax");
  });

  it("refuses to compute without asOf instead of defaulting to today", () => {
    expect(() => buildFacts({ province: "ON" })).toThrow(/asOf is required/);
  });
});
