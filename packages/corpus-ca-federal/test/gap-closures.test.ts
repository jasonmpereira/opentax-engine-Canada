/**
 * The grade B gaps from docs/GAP-REGISTER.md, closed 2026-08-03.
 *
 * Every one of them made tax too HIGH or a benefit too LOW — the conservative
 * direction — so none could hand anyone a number wrong in their favour. That
 * is exactly why they had survived: nothing broke, and nobody complained.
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

const BASE = {
  province: "ON",
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
  employmentIncome: 60000,
} as const;

describe("B3 — the under-18 disability supplement", () => {
  const D = { ...BASE, hasDisabilityTaxCert: true };

  it("gives an adult claimant the base amount alone", () => {
    expect(cents(D, "ca.federal.disability_amount")).toBe(1013800n);
  });

  it("reaches the $16,052 ceiling the worksheet states — and it self-validates", () => {
    // $10,138 base + $5,914 maximum supplement is exactly the $16,052 the
    // worksheet gives separately. Three numbers, one of them redundant, which
    // is what makes the pair trustworthy.
    expect(cents({ ...D, isUnder18ForDisabilityAmount: true }, "ca.federal.disability_amount")).toBe(1605200n);
  });

  it("reduces the supplement by care expenses above $3,464, never the base", () => {
    const some = { ...D, isUnder18ForDisabilityAmount: true, childCareAndAttendantCareExpensesClaimed: 5000 };
    const lots = { ...D, isUnder18ForDisabilityAmount: true, childCareAndAttendantCareExpensesClaimed: 20000 };
    expect(cents(some, "ca.federal.disability_amount")).toBe(1451600n); // supplement cut by $1,536
    expect(cents(lots, "ca.federal.disability_amount")).toBe(1013800n); // supplement gone, base intact
  });

  it("carries a provincial supplement too, at that province's own figures", () => {
    // Ontario: $6,007 supplement at 5.05%.
    const delta =
      cents({ ...D, isUnder18ForDisabilityAmount: true }, "ca.on.non_refundable_credits") -
      cents(D, "ca.on.non_refundable_credits");
    expect(delta).toBe(30336n);
  });

  it("is Saskatchewan's outlier — supplement equal to base", () => {
    const sk = { ...BASE, province: "SK", hasDisabilityTaxCert: true };
    const adult = cents(sk, "ca.sk.non_refundable_credits");
    const child = cents({ ...sk, isUnder18ForDisabilityAmount: true }, "ca.sk.non_refundable_credits");
    // $13,986 supplement on a $13,986 base, at Saskatchewan's 10.5%.
    expect(child - adult).toBe(146853n);
  });
});

describe("B2 — medical expenses for other dependants", () => {
  it("is claimed at the province's rate", () => {
    const delta =
      cents(BASE, "ca.on.provincial_tax") - cents({ ...BASE, medicalExpensesOtherDependants: 5000 }, "ca.on.provincial_tax");
    expect(delta).toBe(25250n); // $5,000 x 5.05%
  });
});

describe("B1 — the last provincial Part C credits", () => {
  it("reduces provincial tax at face value", () => {
    const delta =
      cents(BASE, "ca.on.provincial_tax") - cents({ ...BASE, provincialOtherTaxCredits: 300 }, "ca.on.provincial_tax");
    expect(delta).toBe(30000n);
  });

  it("cannot erase Ontario's health premium, which is not reducible", () => {
    // The Part C credits are applied INSIDE the premium, so an unbounded
    // credit floors Ontario tax at the premium rather than at nil — a filer
    // whose Ontario tax is nil still pays it.
    const huge = { ...BASE, provincialOtherTaxCredits: 999999 };
    expect(cents(huge, "ca.on.provincial_tax")).toBe(cents(huge, "ca.on.health_premium"));
    expect(cents(huge, "ca.on.health_premium")).toBe(60000n);
  });

  it("does floor at nil where there is no premium to survive", () => {
    expect(cents({ ...BASE, province: "BC", provincialOtherTaxCredits: 999999 }, "ca.bc.provincial_tax")).toBe(0n);
  });
});

describe("B5 — the s. 63(1) boarding school and overnight camp limit", () => {
  const KIDS = { ...BASE, numOtherEligibleChildren: 1, childcareExpenses: 5000 };

  it("leaves an ordinary child care claim untouched", () => {
    expect(cents(KIDS, "ca.federal.child_care_expenses")).toBe(500000n);
  });

  it("caps the residential portion at $125 a week for a child in the $5,000 band", () => {
    // $4,000 of camp over 10 weeks is limited to $1,250, so $2,750 of the
    // claim falls away and $2,250 survives.
    const camp = { ...KIDS, boardingSchoolOrOvernightCampExpenses: 4000, boardingSchoolOrOvernightCampWeeks: 10 };
    expect(cents(camp, "ca.federal.child_care_expenses")).toBe(225000n);
  });

  it("does not bite where the weeks justify the spending", () => {
    const camp = { ...KIDS, boardingSchoolOrOvernightCampExpenses: 2000, boardingSchoolOrOvernightCampWeeks: 20 };
    expect(cents(camp, "ca.federal.child_care_expenses")).toBe(500000n);
  });
});

describe("B4 — the tuition carryforward the engine can now report", () => {
  const STUDENT = { ...BASE, employmentIncome: 20000, tuitionFees: 15000 };

  it("reports what carries to next year", () => {
    // $15,000 of fees against $2,400 of room leaves $12,600.
    expect(cents(STUDENT, "ca.federal.tuition_amount")).toBe(240000n);
    expect(cents(STUDENT, "ca.federal.unused_tuition_carryforward_to_next_year")).toBe(1260000n);
  });

  it("adds an unused prior balance to it", () => {
    const returning = { ...STUDENT, unusedTuitionCarryforward: 8000 };
    expect(cents(returning, "ca.federal.unused_tuition_carryforward_to_next_year")).toBe(2060000n);
  });

  it("is nil where the year's room absorbed everything", () => {
    const rich = { ...BASE, employmentIncome: 90000, tuitionFees: 6000 };
    expect(cents(rich, "ca.federal.unused_tuition_carryforward_to_next_year")).toBe(0n);
  });

  it("changes nothing on this return — it is informational", () => {
    expect(cents(STUDENT, "ca.federal.net_tax")).toBe(0n);
  });
});

describe("none of it disturbs the validated figures", () => {
  it("still gives the oracle-checked Ontario answers at $85,000", () => {
    const at85 = { ...BASE, employmentIncome: 85000 };
    expect(cents(at85, "ca.federal.net_tax")).toBe(1143050n);
    expect(cents(at85, "ca.on.provincial_tax")).toBe(571545n);
  });
});
