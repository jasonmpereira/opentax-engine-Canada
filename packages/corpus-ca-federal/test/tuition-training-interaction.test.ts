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

describe("Schedule 11 — the tuition carryforward and the room that caps it", () => {
  // VALIDATED AGAINST TAXTIPS on line 32300 ITSELF, not just the resulting
  // tax: 4/4 exact, which checks the room conversion and the claim ordering
  // separately from everything downstream of them.
  const at = (income: number, tuition: number, carryforward: number, target: string): bigint =>
    cents(
      { ...STUDENT, employmentIncome: income, tuitionFees: tuition, unusedTuitionCarryforward: carryforward },
      target,
    );

  const CASES: [number, number, number, bigint, bigint][] = [
    //  income  tuition  carryfwd   line 32300      net federal tax
    [20000, 15000, 0, 240000n, 0n], //          capped by the room
    [45000, 6000, 0, 600000n, 310300n], //      room to spare
    [45000, 6000, 20000, 2600000n, 20300n], //  carryforward plus the year
    [100000, 8000, 0, 800000n, 1334600n], //    the division matters here
  ];

  for (const [income, tuition, carryforward, line32300, netTax] of CASES) {
    it(`$${income.toLocaleString()} / $${tuition.toLocaleString()} fees / $${carryforward.toLocaleString()} carried → line 32300 $${(Number(line32300) / 100).toLocaleString()}`, () => {
      expect(at(income, tuition, carryforward, "ca.federal.tuition_amount")).toBe(line32300);
      const tax = at(income, tuition, carryforward, "ca.federal.net_tax");
      expect(((tax + 50n) / 100n) * 100n).toBe(netTax);
    });
  }

  it("caps the claim at the room a low income leaves", () => {
    // $20,000 of income less the $16,129 basic personal amount and the $1,471
    // Canada employment amount leaves $2,400 of room, so $15,000 of fees
    // cannot all be claimed — the rest carries forward.
    expect(at(20000, 15000, 0, "ca.federal.tuition_room")).toBe(240000n);
  });

  it("claims the CARRYFORWARD first, as the form does", () => {
    // Order is not a choice: this year's excess carries forward again, so
    // claiming it ahead of the balance would waste room on an amount that has
    // somewhere else to go.
    expect(at(20000, 15000, 10000, "ca.federal.tuition_amount")).toBe(240000n);
    expect(at(20000, 0, 10000, "ca.federal.tuition_amount")).toBe(240000n);
  });

  it("converts tax to room by dividing by 14.5%, not by capping at taxable income", () => {
    // Above the first bracket the tax was charged at more than 14.5% while the
    // credit is worth 14.5%, so MORE tuition can be absorbed than taxable
    // income alone would allow. At $100,000 the room is $100,037.93, which is
    // larger than the $82,400 a naive taxable-income-less-credits cap gives.
    expect(at(100000, 8000, 0, "ca.federal.tuition_room")).toBe(10003793n);
  });

  it("is exactly taxable income less the protected amounts below the first threshold", () => {
    // Where all of taxable income sits in the first bracket, tax IS 14.5% of
    // it, so the division returns taxable income and CRA's two stated cases
    // coincide. $50,000 - $16,129 - $1,471 = $32,400.
    expect(at(50000, 0, 0, "ca.federal.tuition_room")).toBe(3240000n);
  });
});
