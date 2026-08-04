/**
 * Canada Child Benefit — ITA ss. 122.6, 122.61, including the Child
 * Disability Benefit that s. 122.61(1) folds into the same formula.
 *
 * The percentages are statutory and come from the pinned consolidation. The
 * DOLLAR amounts are indexed under s. 122.61(5) — its own CPI formula, not
 * s. 117.1 — and come from CRA's indexation page. The statute's own $6,400 /
 * $5,400 / $30,000 / $65,000 / $2,730 are 2016-BASE figures and would
 * understate the benefit by roughly a quarter if used as current.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { coerceFacts, evaluate } from "@opencantax/opentax-core";
import { describe, expect, it } from "vitest";
import { getCorpus } from "../src/index.js";

const TY2025 = "2025-06-15";

function cents(facts: Record<string, unknown>, target: string): bigint {
  const c = getCorpus();
  const r = evaluate(c, coerceFacts(c, facts), { asOf: TY2025, target });
  if (r.value.type !== "money") throw new Error(`${target} is not money`);
  return r.value.cents;
}

const WHO = { province: "ON", maritalStatus: "single" } as const;

describe("the pinned parameters self-validate", () => {
  const pin = JSON.parse(
    readFileSync(
      fileURLToPath(new URL("../../../docs/parameters/ccb-gstc-benefit-years.json", import.meta.url)),
      "utf8",
    ),
  );

  it("the printed base phase-out amount equals rate x (second threshold − first)", () => {
    // CRA prints a redundant column. It must equal the first-tier rate times
    // the gap between the thresholds, so it checks the rates and BOTH
    // thresholds at once — the same species of check as the bracket tables.
    const b = pin.ccb.benefitYear2026;
    const gap = BigInt(b.secondThreshold.cents) - BigInt(b.phaseOutStart.cents);
    for (const k of ["oneChild", "twoChildren", "threeChildren", "fourOrMore"]) {
      const r = b.firstTierRates[k];
      const derived = (gap * BigInt(r.num)) / BigInt(r.den);
      const printed = BigInt(b.secondTierFixed[k].cents);
      const diff = derived > printed ? derived - printed : printed - derived;
      expect(diff, `${k}: derived ${derived} vs printed ${printed}`).toBeLessThan(100n);
    }
  });

  it("uses the BENEFIT-year column, not the tax-year column", () => {
    // The easy error. CRA indexes CCB amounts each 1 July, so its "2026"
    // column is the benefit year July 2026 – June 2027, whose BASE taxation
    // year is 2025. A TY2025 return uses that column. Reading the "2025"
    // column would apply amounts one indexation step stale.
    expect(pin.ccb.benefitYear2026.baseTaxationYear).toBe("2025");
    expect(pin.ccb.benefitYear2026.maxUnder6.cents).toBe("815700");
    expect(pin.ccb.benefitYear2025.maxUnder6.cents).toBe("799700");
  });
});

describe("the base benefit and its two-tier reduction", () => {
  it("pays the full amount below the first threshold", () => {
    // One child under 6, income under $38,237: no reduction.
    const f = { ...WHO, employmentIncome: 30000, numCcbChildrenUnder6: 1 };
    expect(cents(f, "ca.federal.ccb_base_benefit")).toBe(815700n);
    expect(cents(f, "ca.federal.ccb_reduction")).toBe(0n);
    expect(cents(f, "ca.federal.ccb_annual")).toBe(815700n);
    expect(cents(f, "ca.federal.ccb")).toBe(67975n); // 8,157 / 12
  });

  it("reduces at the first-tier rate between the thresholds", () => {
    // Two children (one under 6, one 6–17), income $50,000.
    // E = 8,157 + 6,883 = 15,040
    // Q = 13.5% x (50,000 − 38,237) = 13.5% x 11,763 = 1,588.005 -> 1,588.01
    const f = {
      ...WHO,
      employmentIncome: 50000,
      numCcbChildrenUnder6: 1,
      numCcbChildren6to17: 1,
    };
    expect(cents(f, "ca.federal.ccb_base_benefit")).toBe(1504000n);
    expect(cents(f, "ca.federal.ccb_reduction")).toBe(158801n);
    expect(cents(f, "ca.federal.ccb_annual")).toBe(1504000n - 158801n);
  });

  it("switches to the fixed amount plus a lower rate above the second threshold", () => {
    // One child, income $100,000: Q = 3,123 + 3.2% x (100,000 − 82,847)
    //                               = 3,123 + 3.2% x 17,153 = 3,123 + 548.90
    const f = { ...WHO, employmentIncome: 100000, numCcbChildrenUnder6: 1 };
    expect(cents(f, "ca.federal.ccb_reduction")).toBe(312300n + 54890n);
  });

  it("floors at nil rather than going negative", () => {
    const rich = { ...WHO, employmentIncome: 400000, numCcbChildrenUnder6: 1 };
    expect(cents(rich, "ca.federal.ccb_annual")).toBe(0n);
    expect(cents(rich, "ca.federal.ccb")).toBe(0n);
  });

  it("is nil with no children, and does not divide by an empty count", () => {
    const none = { ...WHO, employmentIncome: 50000 };
    expect(cents(none, "ca.federal.ccb_reduction")).toBe(0n);
    expect(cents(none, "ca.federal.ccb")).toBe(0n);
  });
});

describe("the Child Disability Benefit", () => {
  it("adds on top of the base benefit, phasing out from the SAME second threshold", () => {
    const f = {
      ...WHO,
      employmentIncome: 30000,
      numCcbChildrenUnder6: 1,
      numCcbChildrenWithDisabilityCert: 1,
    };
    // Below $82,847 there is no CDB reduction at all.
    expect(cents(f, "ca.federal.child_disability_benefit")).toBe(348000n);
    expect(cents(f, "ca.federal.ccb_annual")).toBe(815700n + 348000n);
  });

  it("reduces at 3.2% for one child and 5.7% for two or more", () => {
    const one = {
      ...WHO,
      employmentIncome: 100000,
      numCcbChildrenUnder6: 1,
      numCcbChildrenWithDisabilityCert: 1,
    };
    // 3,480 − 3.2% x (100,000 − 82,847) = 3,480 − 548.90
    expect(cents(one, "ca.federal.child_disability_benefit")).toBe(348000n - 54890n);

    const two = {
      ...WHO,
      employmentIncome: 100000,
      numCcbChildrenUnder6: 2,
      numCcbChildrenWithDisabilityCert: 2,
    };
    // 6,960 − 5.7% x 17,153 = 6,960 − 977.72
    expect(cents(two, "ca.federal.child_disability_benefit")).toBe(696000n - 97772n);
  });
});

describe("adjusted income differs from the GST credit's, by design", () => {
  it("takes the spouse at YEAR END, where the GST credit takes the benefit month", () => {
    // s. 122.6 tests the cohabiting spouse at the end of the taxation year;
    // s. 122.5(1) tests the qualified relation at the beginning of the
    // specified month, up to sixteen months later. A couple separating in
    // between gets DIFFERENT bases for the two benefits from one return.
    const separated = {
      ...WHO,
      maritalStatus: "married",
      employmentIncome: 50000,
      spouseNetIncome: 30000,
      // married at year end, but no qualified relation by the benefit month
      hasGstcQualifiedRelation: false,
    };
    expect(cents(separated, "ca.federal.ccb_adjusted_income")).toBe(8000000n);
    expect(cents(separated, "ca.federal.gstc_adjusted_income")).toBe(5000000n);
  });
});

describe("shared custody halves the monthly payment — s. 122.61(1.1)", () => {
  it("pays half", () => {
    const base = { ...WHO, employmentIncome: 30000, numCcbChildrenUnder6: 1 };
    const shared = { ...base, isSharedCustodyParent: true };
    expect(cents(shared, "ca.federal.ccb")).toBe(33988n); // 8,157 / 24
    expect(cents(base, "ca.federal.ccb")).toBe(67975n);
  });
});
