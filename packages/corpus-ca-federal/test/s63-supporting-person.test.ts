/**
 * s. 63(2) — the supporting-person cap, on BOTH limbs of the definition.
 *
 * s. 63(3) makes a supporting person anyone other than the taxpayer who is
 * (a) a parent of the child, (b) the taxpayer's spouse or common-law partner,
 * or (c) someone who deducted an amount under s. 118 for the child, in each
 * case having resided with the taxpayer at some point in the year or within 60
 * days after.
 *
 * This rule keyed on marital status alone — limb (b) — so two co-resident
 * parents who are neither married nor in a common-law partnership escaped the
 * cap entirely, and the HIGHER earner could take the full deduction. The whole
 * point of s. 63(2) is that the lower earner must claim.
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

const PARENT = {
  province: "ON",
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
  employmentIncome: 80000,
  numOtherEligibleChildren: 1,
  childcareExpenses: 5000,
  supportingPersonQualifyingWeeks: 0,
} as const;

describe("the cap reaches a non-spouse supporting person", () => {
  it("caps a co-resident parent who is neither married nor common-law", () => {
    // Limb (a). With no qualifying weeks the s. 63(2) cap is nil, so the
    // higher earner deducts nothing — which is the provision working.
    const capped = { ...PARENT, hasNonSpouseSupportingPerson: true, nonSpouseSupportingPersonNetIncome: 30000 };
    expect(cents(capped, "ca.federal.child_care_expenses")).toBe(0n);
  });

  it("left that filer uncapped before the fix — limb (b) alone missed it", () => {
    // Without the flag the rule sees no supporting person at all and gives
    // the full s. 63(1) amount, which is what used to happen to every
    // unmarried co-resident pair.
    expect(cents(PARENT, "ca.federal.child_care_expenses")).toBe(500000n);
  });

  it("does NOT cap the lower earner, who is the one meant to claim", () => {
    const lower = { ...PARENT, hasNonSpouseSupportingPerson: true, nonSpouseSupportingPersonNetIncome: 120000 };
    expect(cents(lower, "ca.federal.child_care_expenses")).toBe(500000n);
  });

  it("distinguishes 'no supporting person' from 'one with nil income'", () => {
    // The two give opposite answers, which is why the existence flag is a
    // separate fact rather than inferred from a zero.
    const none = { ...PARENT, hasNonSpouseSupportingPerson: false, nonSpouseSupportingPersonNetIncome: 0 };
    const nilIncome = { ...PARENT, hasNonSpouseSupportingPerson: true, nonSpouseSupportingPersonNetIncome: 0 };
    expect(cents(none, "ca.federal.child_care_expenses")).toBe(500000n);
    expect(cents(nilIncome, "ca.federal.child_care_expenses")).toBe(0n);
  });

  it("still caps a higher-earning spouse under limb (b)", () => {
    const married = { ...PARENT, maritalStatus: "married", spouseNetIncome: 30000 };
    expect(cents(married, "ca.federal.child_care_expenses")).toBe(0n);
  });

  it("allows the periodic weekly amounts either way", () => {
    // The periodic amount is 1/40 of the child's annual band. This child is
    // in the $5,000 band (7 or older, no disability certificate), so 10 weeks
    // x $125 gives a $1,250 cap — and the limb the supporting person falls
    // under makes no difference to it.
    const weeks = { hasNonSpouseSupportingPerson: true, nonSpouseSupportingPersonNetIncome: 30000, supportingPersonQualifyingWeeks: 10 };
    expect(cents({ ...PARENT, ...weeks }, "ca.federal.child_care_expenses")).toBe(125000n);
    expect(cents({ ...PARENT, ...weeks, maritalStatus: "married", spouseNetIncome: 30000 }, "ca.federal.child_care_expenses")).toBe(125000n);
  });
});
