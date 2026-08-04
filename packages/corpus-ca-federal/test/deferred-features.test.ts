/**
 * The federal provisions deferred out of v1 and picked up on 2026-08-01.
 *
 * A theme runs through all six: each depends on something OUTSIDE the single
 * tax year this corpus holds — a joint election on another return, a
 * carryforward balance CRA maintains, a lifetime limit, or tax paid abroad.
 * So each rule attests the input and enforces the statutory CAP on it. These
 * tests check the caps, which are the part the corpus is actually responsible
 * for.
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

const WHO = { province: "ON", maritalStatus: "single" } as const;

describe("pension income splitting — s. 60.03", () => {
  const PENSIONER = {
    ...WHO,
    maritalStatus: "married",
    employmentIncome: 0,
    taxablePensionIncome: 60000,
    isAge65OrOlder: true,
    electedSplitPensionAmount: 20000,
  };

  it("the pensioner DEDUCTS it and the transferee INCLUDES it", () => {
    // The same figure moves in opposite directions on the two returns. Without
    // `isPensionSplitTransferee` the corpus could not tell which side it is on.
    expect(cents(PENSIONER, "ca.federal.split_pension_deduction")).toBe(2000000n);
    expect(cents(PENSIONER, "ca.federal.split_pension_inclusion")).toBe(0n);

    const transferee = { ...PENSIONER, isPensionSplitTransferee: true };
    expect(cents(transferee, "ca.federal.split_pension_deduction")).toBe(0n);
    expect(cents(transferee, "ca.federal.split_pension_inclusion")).toBe(2000000n);
  });

  it("caps the election at HALF the eligible pension income", () => {
    // s. 60.03's 0.5A limb. An over-election is trimmed rather than accepted.
    const over = { ...PENSIONER, electedSplitPensionAmount: 45000 };
    expect(cents(over, "ca.federal.split_pension_deduction")).toBe(3000000n); // 50% of 60,000
  });

  it("moves net income in opposite directions on the two returns", () => {
    const pensionerNet = cents(PENSIONER, "ca.federal.net_income");
    const noSplit = cents({ ...PENSIONER, electedSplitPensionAmount: 0 }, "ca.federal.net_income");
    expect(pensionerNet).toBe(noSplit - 2000000n);
  });
});

describe("moving expenses — s. 62", () => {
  it("caps at income earned at the NEW work location, not total income", () => {
    // s. 62(1)(c)(i). Someone who relocates in December earns little there and
    // deducts little, whatever their total income for the year.
    const lateMove = {
      ...WHO,
      employmentIncome: 90000,
      movingExpenses: 12000,
      incomeAtNewWorkLocation: 5000,
    };
    expect(cents(lateMove, "ca.federal.moving_expenses")).toBe(500000n);

    const earlyMove = { ...lateMove, incomeAtNewWorkLocation: 80000 };
    expect(cents(earlyMove, "ca.federal.moving_expenses")).toBe(1200000n);
  });
});

describe("the foreign tax credit — s. 126(1)", () => {
  it("is limited to the Canadian tax on the foreign income, not the foreign tax", () => {
    // The limb that stops a high foreign rate importing a Canadian refund.
    // Foreign income is a tenth of total income here, so the credit cannot
    // exceed a tenth of Canadian tax however much was paid abroad.
    const f = {
      ...WHO,
      employmentIncome: 90000,
      foreignNonBusinessIncome: 10000,
      foreignNonBusinessTaxPaid: 9000,
    };
    const canadianTax = cents(f, "ca.federal.basic_federal_tax");
    const totalIncome = cents(f, "ca.federal.total_income");
    const cap = (canadianTax * 1000000n) / totalIncome; // 10,000 / 100,000
    expect(cents(f, "ca.federal.foreign_tax_credit")).toBe(cap);
    expect(cents(f, "ca.federal.foreign_tax_credit")).toBeLessThan(900000n);
  });

  it("gives the foreign tax in full when it is the smaller", () => {
    const f = {
      ...WHO,
      employmentIncome: 90000,
      foreignNonBusinessIncome: 10000,
      foreignNonBusinessTaxPaid: 200,
    };
    expect(cents(f, "ca.federal.foreign_tax_credit")).toBe(20000n);
  });

  it("reduces net federal tax", () => {
    const base = { ...WHO, employmentIncome: 90000, foreignNonBusinessIncome: 10000 };
    const withFtc = { ...base, foreignNonBusinessTaxPaid: 200 };
    expect(cents(withFtc, "ca.federal.net_tax")).toBe(cents(base, "ca.federal.net_tax") - 20000n);
  });
});

describe("the minimum tax carryover — s. 120.2", () => {
  it("cannot be used below THIS year's minimum amount", () => {
    // s. 120.2(1)(b) is the limb that matters: without it a carryover would
    // undo the very floor AMT exists to impose.
    const f = {
      ...WHO,
      employmentIncome: 400000,
      minimumTaxCarryoverAvailable: 100000,
    };
    const before = cents(f, "ca.federal.basic_federal_tax_before_carryover");
    const minimum = cents(f, "ca.federal.amt_minimum_amount");
    expect(cents(f, "ca.federal.minimum_tax_carryover")).toBe(before - minimum);
    // Never more than the gap, however large the balance.
    expect(cents(f, "ca.federal.minimum_tax_carryover")).toBeLessThan(10000000n);
  });

  it("is nil for a filer who is in AMT this year", () => {
    // If the minimum amount already exceeds regular tax there is no gap to
    // fill, so no carryover can be used at all.
    const inAmt = {
      ...WHO,
      employmentIncome: 0,
      capitalGains: 1000000,
      minimumTaxCarryoverAvailable: 50000,
    };
    expect(cents(inAmt, "ca.federal.amt_minimum_amount")).toBeGreaterThan(
      cents(inAmt, "ca.federal.basic_federal_tax_before_carryover"),
    );
    expect(cents(inAmt, "ca.federal.minimum_tax_carryover")).toBe(0n);
  });

  it("is capped by the available balance when that is the smaller", () => {
    const small = { ...WHO, employmentIncome: 400000, minimumTaxCarryoverAvailable: 500 };
    expect(cents(small, "ca.federal.minimum_tax_carryover")).toBe(50000n);
  });
});

describe("the Division C carryforwards", () => {
  it("a non-capital loss reduces taxable income against ANY income", () => {
    // Unlike a net capital loss, it carries no cap tied to the year's gains.
    const f = { ...WHO, employmentIncome: 80000, nonCapitalLossesOtherYears: 20000 };
    expect(cents(f, "ca.federal.taxable_income")).toBe(6000000n);
  });

  it("the capital gains deduction cannot exceed the year's net taxable gains", () => {
    // s. 110.6's annual gains limit in substance — the deduction can never
    // create a loss.
    const f = {
      ...WHO,
      employmentIncome: 80000,
      capitalGains: 30000,
      capitalGainsDeduction: 100000,
    };
    expect(cents(f, "ca.federal.net_taxable_capital_gains")).toBe(1500000n);
    expect(cents(f, "ca.federal.capital_gains_deduction")).toBe(1500000n);
  });
});
