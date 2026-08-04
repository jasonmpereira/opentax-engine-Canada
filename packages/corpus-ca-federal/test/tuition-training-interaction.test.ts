/**
 * s. 118.5(1.2) — the Canada training credit reduces the tuition credit.
 *
 * This was the ONLY approximation in the corpus that erred toward too LITTLE
 * tax. `tuitionFees` fed the s. 118.5 amount at full value while the same fees
 * also generated a refundable training credit, so a filer claiming both was
 * over-credited.
 *
 * s. 118.5(1.2) reduces the s. 118.5(1) deduction "by the amount determined by
 * the formula A x B", where A is the appropriate percentage and B is the
 * amount deemed paid under s. 122.91(1). Since A is the same appropriate
 * percentage the whole Part B ladder is multiplied by, reducing the CREDIT by
 * A x B is arithmetically identical to reducing the AMOUNT by B — which keeps
 * the rule inside the ladder.
 */

import { coerceFacts, evaluate } from "@invaro/opentax-core";
import { describe, expect, it } from "vitest";
import { getCorpus } from "../src/index.js";

const TY2025 = "2025-06-15";

function cents(facts: Record<string, unknown>, target: string): bigint {
  const c = getCorpus();
  const r = evaluate(c, coerceFacts(c, facts), { asOf: TY2025, target });
  if (r.value.type !== "money") throw new Error(`${target} is not money`);
  return r.value.cents;
}

const STUDENT = {
  province: "ON",
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
  employmentIncome: 45000,
  tuitionFees: 6000,
} as const;

describe("the tuition amount is net of the training credit", () => {
  it("is the full fees where no training credit is available", () => {
    expect(cents(STUDENT, "ca.federal.tuition_amount")).toBe(600000n);
  });

  it("drops by the training credit claimed", () => {
    const claimed = { ...STUDENT, trainingAmountLimit: 1000 };
    expect(cents(claimed, "ca.federal.canada_training_credit")).toBe(100000n);
    expect(cents(claimed, "ca.federal.tuition_amount")).toBe(500000n);
  });

  it("raises net federal tax by exactly 14.5% of the credit claimed", () => {
    const claimed = { ...STUDENT, trainingAmountLimit: 1000 };
    expect(cents(claimed, "ca.federal.net_tax") - cents(STUDENT, "ca.federal.net_tax")).toBe(14500n);
  });

  it("respects s. 122.91(2)'s half-of-fees ceiling on the training credit", () => {
    // A $5,000 limit against $6,000 of fees yields a $3,000 credit, not
    // $5,000, so the tuition amount falls to $3,000 and not below.
    const claimed = { ...STUDENT, trainingAmountLimit: 5000 };
    expect(cents(claimed, "ca.federal.canada_training_credit")).toBe(300000n);
    expect(cents(claimed, "ca.federal.tuition_amount")).toBe(300000n);
  });

  it("never goes negative", () => {
    // The half-of-fees ceiling means the subtraction cannot go negative on its
    // own; the floor guards an attested limit larger than the year's fees.
    const claimed = { ...STUDENT, tuitionFees: 500, trainingAmountLimit: 99999 };
    expect(cents(claimed, "ca.federal.tuition_amount")).toBe(25000n);
  });

  it("leaves a filer with no tuition entirely alone", () => {
    const noTuition = { ...STUDENT, tuitionFees: 0, trainingAmountLimit: 1000 };
    expect(cents(noTuition, "ca.federal.canada_training_credit")).toBe(0n);
    expect(cents(noTuition, "ca.federal.tuition_amount")).toBe(0n);
  });
});
