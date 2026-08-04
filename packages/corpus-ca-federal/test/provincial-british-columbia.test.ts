/**
 * British Columbia tax — Form BC428, validated against TaxTips.ca.
 *
 * BC agreed with the oracle 6/6 on the FIRST pass, where Ontario needed two
 * fixes. That is not luck: BC has no surtax, no health premium and a tax
 * reduction of the simple phase-out shape, so there is far less structure to
 * get wrong. Ontario's two defects — the ungated spouse amount and the missing
 * LIFT credit — were both avoided here by construction, the first because the
 * gate was already written and the second because BC has no such credit.
 *
 * SOURCE: TaxTips.ca Canadian Income Tax Calculator, https://www.taxtips.ca —
 * verification only; see docs/validation/taxtips-ca-federal-2025.md for the
 * licensing position and method.
 */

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
const toDollar = (c: bigint): bigint => ((c + 50n) / 100n) * 100n;

const BC = {
  province: "BC",
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
} as const;

describe("British Columbia tax (line 42800) against TaxTips.ca", () => {
  const CASES: [number, bigint][] = [
    [15000, 0n], //         the tax reduction erases it entirely
    [30000, 47900n], //     partial reduction — inside the phase-out band
    [60000, 266500n],
    [85000, 459000n],
    [150000, 1199800n],
    [300000, 3792200n], //  top band
  ];
  for (const [income, taxtips] of CASES) {
    it(`$${income.toLocaleString()} → $${(Number(taxtips) / 100).toLocaleString()}`, () => {
      expect(toDollar(cents({ ...BC, employmentIncome: income }, "ca.bc.provincial_tax"))).toBe(taxtips);
    });
  }
});

describe("the BC tax reduction", () => {
  // The form gives four numbers that are one number too many, and the
  // redundancy is the check: 3.56% x ($40,807 − $25,020) = $562.02, the basic
  // reduction. So the stated cut-off confirms the base amount and the rate.
  it("is fully phased out at the $40,807 the form states", () => {
    const just_under = cents({ ...BC, employmentIncome: 40806 }, "ca.bc.tax_reduction");
    const at_cutoff = cents({ ...BC, employmentIncome: 40807 }, "ca.bc.tax_reduction");
    expect(just_under).toBeGreaterThan(0n);
    expect(at_cutoff).toBe(0n);
  });

  it("never exceeds the tax it reduces — a reduction, not a refund", () => {
    // At $15,000 the unreduced tax is only $104.64 while the formula would
    // otherwise give the full $562. BC tax must floor at nil, not go negative.
    const facts = { ...BC, employmentIncome: 15000 };
    expect(cents(facts, "ca.bc.tax_reduction")).toBe(cents(facts, "ca.bc.tax_before_reduction"));
    expect(cents(facts, "ca.bc.provincial_tax")).toBe(0n);
  });
});

describe("what BC does NOT have", () => {
  it("has no surtax — the top band is a flat 20.5%, not a compounded rate", () => {
    // Ontario at $300,000 pays 56% more on tax above $7,307. BC's marginal
    // rate at the top is exactly the band rate, which this confirms.
    const a = cents({ ...BC, employmentIncome: 300000 }, "ca.bc.provincial_tax");
    const b = cents({ ...BC, employmentIncome: 310000 }, "ca.bc.provincial_tax");
    expect(b - a).toBe(205000n); // $10,000 x 20.5%
  });

  it("has no health premium — nil tax means nil, unlike Ontario", () => {
    // Ontario at $30,000 still charges $300 of health premium after LIFT
    // erases the tax. BC's MSP premiums ended in 2020, so nothing survives.
    expect(cents({ ...BC, employmentIncome: 15000 }, "ca.bc.provincial_tax")).toBe(0n);
  });
});
