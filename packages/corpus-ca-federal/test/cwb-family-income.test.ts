/**
 * Adjusted family net income for the CWB — Schedule 6 lines 13 to 15.
 *
 * TWO CORRECTIONS THAT PULL IN OPPOSITE DIRECTIONS, landed together on
 * 2026-08-03 because modelling either alone would have made the answer worse.
 *
 *  1. THE PHASE-OUT MEASURED ON THE TAXPAYER'S OWN NET INCOME. Schedule 6 line
 *     13 adds line 12 from BOTH columns, so for a filer with an eligible
 *     spouse the base was too low and the benefit OVERSTATED — the dangerous
 *     direction for a refundable credit, and the one the corpus is meant never
 *     to err in.
 *  2. THE SECONDARY EARNER EXEMPTION (line 14) was absent. It takes the
 *     LOWER-EARNING spouse, chosen by comparing WORKING incomes, and exempts
 *     the lesser of that person's working income and their own net income,
 *     capped at $16,386. Omitting it understates.
 *
 * They offset for a two-earner couple and do NOT offset for a one-earner
 * couple, where the exemption is nil — the lower earner has no working income
 * — but the spouse's net income still enters the base. That case was
 * overstated by $654 at $20,000 of employment income.
 *
 * VALIDATED AGAINST TAXTIPS on exactly that case: a filer at $20,000 of
 * employment income whose eligible spouse has $15,000 of non-working income
 * gets $2,159 there, against this engine's $2,158.85. Before the fix this
 * engine said $2,813.
 *
 * SOURCE: TaxTips.ca Canadian Income Tax Calculator, https://www.taxtips.ca.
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

const COUPLE = {
  province: "ON",
  birthYear: 1985,
  maritalStatus: "married",
  spouseIsEligibleIndividualForCwb: true,
  hasEligibleDependant: false,
  eligibleDependantNetIncome: 0,
  employmentIncome: 20000,
} as const;

describe("the spouse's income enters the phase-out base", () => {
  it("agrees with TaxTips where the spouse's income is NOT working income", () => {
    // The case the old model got wrong: no exemption is due, so the spouse's
    // $15,000 lands in the base undiminished.
    const facts = { ...COUPLE, spouseNetIncome: 15000, spouseWorkingIncome: 0 };
    expect(cents(facts, "ca.federal.cwb_secondary_earner_exemption")).toBe(0n);
    expect(cents(facts, "ca.federal.cwb_adjusted_family_net_income")).toBe(3500000n);
    expect(toDollar(cents(facts, "ca.federal.cwb"))).toBe(215900n);
  });

  it("costs $654 against the old taxpayer-only base", () => {
    const oneEarner = cents({ ...COUPLE, spouseNetIncome: 15000, spouseWorkingIncome: 0 }, "ca.federal.cwb");
    const nilSpouse = cents({ ...COUPLE, spouseNetIncome: 0, spouseWorkingIncome: 0 }, "ca.federal.cwb");
    expect(nilSpouse - oneEarner).toBe(65415n);
  });

  it("leaves a nil-income spouse exactly where they were", () => {
    // Which is why the 25 printed nil-entitlement chart checks still pass:
    // their fixtures put all the income on the taxpayer.
    const facts = { ...COUPLE, spouseNetIncome: 0, spouseWorkingIncome: 0 };
    expect(cents(facts, "ca.federal.cwb_adjusted_family_net_income")).toBe(2000000n);
  });
});

describe("the secondary earner exemption picks the LOWER earner", () => {
  it("exempts the spouse when the taxpayer earns more", () => {
    // Taxpayer $20,000 of working income against the spouse's $15,000, so
    // column 2 applies: the lesser of the spouse's working and net income.
    const facts = { ...COUPLE, spouseNetIncome: 15000, spouseWorkingIncome: 15000 };
    expect(cents(facts, "ca.federal.cwb_secondary_earner_exemption")).toBe(1500000n);
    expect(cents(facts, "ca.federal.cwb_adjusted_family_net_income")).toBe(2000000n);
  });

  it("exempts the TAXPAYER when the spouse earns more", () => {
    const facts = { ...COUPLE, spouseNetIncome: 25000, spouseWorkingIncome: 25000 };
    // Column 1, capped: min($20,000, $20,000) is $20,000, cut to $16,386.
    expect(cents(facts, "ca.federal.cwb_secondary_earner_exemption")).toBe(1638600n);
    expect(cents(facts, "ca.federal.cwb_adjusted_family_net_income")).toBe(2861400n);
  });

  it("takes the lesser of working and NET income, not working income alone", () => {
    // A spouse with $18,000 of working income but only $9,000 of net income
    // after deductions exempts $9,000. Reading line 14 as "working income"
    // would exempt twice as much and overstate the benefit.
    const facts = { ...COUPLE, spouseNetIncome: 9000, spouseWorkingIncome: 18000 };
    expect(cents(facts, "ca.federal.cwb_secondary_earner_exemption")).toBe(900000n);
  });

  it("is capped at $16,386 in every jurisdiction, including AB, NU and QC", () => {
    for (const province of ["ON", "AB", "NU", "QC"]) {
      const facts = { ...COUPLE, province, spouseNetIncome: 40000, spouseWorkingIncome: 40000 };
      expect(cents(facts, "ca.federal.cwb_secondary_earner_exemption")).toBe(1638600n);
    }
  });

  it("is nil without an eligible spouse — the form says so", () => {
    // "If you had an eligible spouse, continue at line 14; if not, continue at
    // line 15." A filer married to someone who is not an eligible individual
    // gets no exemption AND no spousal income in the base.
    const single = { ...COUPLE, maritalStatus: "single", spouseNetIncome: 30000, spouseWorkingIncome: 30000 };
    expect(cents(single, "ca.federal.cwb_secondary_earner_exemption")).toBe(0n);
    expect(cents(single, "ca.federal.cwb_adjusted_family_net_income")).toBe(2000000n);

    const ineligible = { ...COUPLE, spouseIsEligibleIndividualForCwb: false, spouseNetIncome: 30000, spouseWorkingIncome: 30000 };
    expect(cents(ineligible, "ca.federal.cwb_adjusted_family_net_income")).toBe(2000000n);
  });
});
