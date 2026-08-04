/**
 * Alberta tax — Form AB428, validated against TaxTips.ca. 6/6, no defects.
 *
 * Alberta is the year's structural change: a new 8% bracket on the first
 * $60,000 replaces a flat 10%, and the credit rate follows it down. The
 * supplemental tax credit exists to undo that rate cut above the first
 * bracket, and Alberta's 60% first-tier donation credit is unique in Canada.
 *
 * SOURCE: TaxTips.ca Canadian Income Tax Calculator, https://www.taxtips.ca —
 * verification only; see docs/validation/taxtips-ca-federal-2025.md.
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

const AB = {
  province: "AB",
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
} as const;

describe("Alberta tax (line 42800) against TaxTips.ca", () => {
  const CASES: [number, bigint][] = [
    [15000, 0n], //      the $22,323 basic personal amount covers it
    [30000, 61400n],
    [60000, 301400n],
    [85000, 551400n],
    [150000, 1201400n],
    [300000, 3175500n],
  ];
  for (const [income, taxtips] of CASES) {
    it(`$${income.toLocaleString()} → $${(Number(taxtips) / 100).toLocaleString()}`, () => {
      expect(toDollar(cents({ ...AB, employmentIncome: income }, "ca.ab.provincial_tax"))).toBe(taxtips);
    });
  }
});

describe("the 2025 restructuring", () => {
  it("taxes the first $60,000 at 8%, not the old flat 10%", () => {
    expect(cents({ ...AB, employmentIncome: 60000 }, "ca.ab.tax_on_taxable_income")).toBe(480000n);
  });

  it("credits the basic personal amount at 8% to match", () => {
    // $22,323 x 8% = $1,785.84 — the largest basic personal amount in Canada,
    // federal included.
    expect(cents({ ...AB, employmentIncome: 60000 }, "ca.ab.non_refundable_credits")).toBe(178584n);
  });

  it("gives no supplemental credit on an ordinary return", () => {
    // 8% of $22,323 is $1,785.84, well under the $4,800 base.
    expect(cents({ ...AB, employmentIncome: 300000 }, "ca.ab.supplemental_tax_credit")).toBe(0n);
  });

  it("restores the old 10% rate on credit amounts above $60,000", () => {
    // $4,800 is 8% of $60,000 and 25% of 8% is 2%, so the supplement is
    // exactly the 2% the rate cut removed. With $100,000 of medical expenses
    // the credit base is far past $60,000.
    // The credit AMOUNTS come to $22,323 + ($100,000 - $2,884) = $119,439,
    // so the 8% credit is $9,555.12 and the supplement is 25% of the
    // $4,755.12 above the base.
    const facts = { ...AB, employmentIncome: 300000, medicalExpenses: 100000 };
    expect(cents(facts, "ca.ab.supplemental_tax_credit")).toBe(118878n);
  });
});

describe("Alberta's 60% donation credit", () => {
  it("credits the first $200 at 60%, not at the 8% credit rate", () => {
    // No other province departs from crediting the first tier at its own
    // lowest rate. $200 x 60% = $120, against $16 at 8%.
    const none = cents({ ...AB, employmentIncome: 60000 }, "ca.ab.non_refundable_credits");
    const gave200 = cents({ ...AB, employmentIncome: 60000, charitableDonations: 200 }, "ca.ab.non_refundable_credits");
    expect(gave200 - none).toBe(12000n);
  });

  it("credits the excess over $200 at 21%", () => {
    const gave200 = cents({ ...AB, employmentIncome: 60000, charitableDonations: 200 }, "ca.ab.non_refundable_credits");
    const gave1200 = cents({ ...AB, employmentIncome: 60000, charitableDonations: 1200 }, "ca.ab.non_refundable_credits");
    expect(gave1200 - gave200).toBe(21000n); // $1,000 x 21%
  });
});
