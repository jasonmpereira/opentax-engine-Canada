/**
 * ITA para. 3(d) — the loss chain.
 *
 * s. 3 is deliberately one-directional. Para. (a) totals only the sources that
 * PRODUCED income; para. (d) then subtracts "the total of all amounts each of
 * which is the taxpayer's loss for the year from an office, employment,
 * business or property or the taxpayer's allowable business investment loss
 * for the year". A loss is not negative income — it is a separate subtraction
 * one step later, which is why every income fact in this catalogue carries
 * min 0.
 *
 * Until 2026-08-03 para. (d) was absent, so a filer whose business lost money
 * in the year could not be modelled at all: the loss had nowhere to go and the
 * income facts refused to hold it.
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

const FILER = {
  province: "ON",
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
  employmentIncome: 70000,
} as const;

describe("a current-year loss reduces income", () => {
  it("comes off after the Subdivision E deductions, not out of income", () => {
    const loss = { ...FILER, currentYearLossesFromOfficeEmploymentBusinessOrProperty: 20000 };
    // Total income is untouched — para. (a) never saw the loss.
    expect(cents(loss, "ca.federal.total_income")).toBe(cents(FILER, "ca.federal.total_income"));
    // Net income is $20,000 lower.
    expect(cents(FILER, "ca.federal.net_income") - cents(loss, "ca.federal.net_income")).toBe(2000000n);
  });

  it("cuts the tax it should", () => {
    const loss = { ...FILER, currentYearLossesFromOfficeEmploymentBusinessOrProperty: 20000 };
    expect(cents(loss, "ca.federal.net_tax")).toBeLessThan(cents(FILER, "ca.federal.net_tax"));
  });

  it("floors at nil — paras. (e) and (f) deem income nil, never negative", () => {
    const wipeout = { ...FILER, currentYearLossesFromOfficeEmploymentBusinessOrProperty: 200000 };
    expect(cents(wipeout, "ca.federal.net_income")).toBe(0n);
    expect(cents(wipeout, "ca.federal.taxable_income")).toBe(0n);
    expect(cents(wipeout, "ca.federal.net_tax")).toBe(0n);
  });

  it("flows through to the income-tested benefits", () => {
    // Adjusted income is built on net income, so a loss year raises a benefit
    // that is PHASING OUT. The direction is not universal: a single filer at
    // $30,000 is still phasing IN the GST credit's single supplement, so a
    // loss there LOWERS the credit — which is why this uses the CCB well
    // above its threshold instead.
    const plain = { ...FILER, employmentIncome: 90000, numCcbChildren6to17: 1 };
    const loss = { ...plain, currentYearLossesFromOfficeEmploymentBusinessOrProperty: 25000 };
    expect(cents(loss, "ca.federal.adjusted_income")).toBe(6500000n);
    expect(cents(loss, "ca.federal.ccb")).toBeGreaterThan(cents(plain, "ca.federal.ccb"));
  });
});

describe("the ABIL limb is NOT double-counted here", () => {
  it("is deducted once, at line 21700", () => {
    // Para. (d) names the ABIL alongside the other losses, but CRA gives it
    // effect as a Step 3 deduction inside total_deductions. Adding it again
    // in para. (d) would deduct it twice.
    const abil = { ...FILER, businessInvestmentLosses: 10000 };
    expect(cents(FILER, "ca.federal.net_income") - cents(abil, "ca.federal.net_income")).toBe(500000n);
  });

  it("stacks correctly with an ordinary loss", () => {
    const both = {
      ...FILER,
      businessInvestmentLosses: 10000,
      currentYearLossesFromOfficeEmploymentBusinessOrProperty: 8000,
    };
    // $5,000 of ABIL plus $8,000 of loss.
    expect(cents(FILER, "ca.federal.net_income") - cents(both, "ca.federal.net_income")).toBe(1300000n);
  });
});
