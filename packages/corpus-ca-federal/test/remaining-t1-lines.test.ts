/**
 * The rest of T1 Steps 2, 3 and 4 — the lines with no computation of their own.
 *
 * Found by a line-by-line sweep of the return against the corpus, the same way
 * TOSI and the line 14700 payments were. Each is an attested NET figure the T1
 * asks the filer for, computed on a form this corpus does not model: rental
 * income is net of T776 expenses and capital cost allowance, the scholarship
 * line is net of the s. 56(3) exemption, and support payments received are the
 * TAXABLE portion only.
 *
 * The distinction that matters here is WHERE each lands. Lines 25100, 25395,
 * 25500 and 25600 reduce TAXABLE income (Division C), so they never touch net
 * income and therefore never touch a benefit. Everything else in Step 3
 * reduces net income and so reduces benefits too.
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

const INCOME_LINES = [
  "netRentalIncome", "limitedPartnershipIncome", "supportPaymentsReceived",
  "fhsaIncome", "otherIncome", "taxableScholarshipIncome",
];
const NET_INCOME_DEDUCTIONS = [
  "registeredPensionPlanDeduction", "fhsaDeduction", "prppEmployerContributions",
  "disabilitySupportsDeduction", "carryingChargesAndInterest",
  "explorationAndDevelopmentExpenses", "otherEmploymentExpenses",
  "clergyResidenceDeduction", "armedForcesAndPoliceDeduction", "securityOptionsDeductions",
];
const DIVISION_C = [
  "limitedPartnershipLossesOtherYears", "northernResidentsDeduction",
  "additionalDeductions", "capitalGainsDeductionQualifyingTransfers",
];

describe("the Step 2 income lines", () => {
  it.each(INCOME_LINES)("%s raises total income, net income and tax", (factId) => {
    const f = { ...BASE, [factId]: 10000 };
    expect(cents(f, "ca.federal.total_income") - cents(BASE, "ca.federal.total_income")).toBe(1000000n);
    expect(cents(f, "ca.federal.net_income") - cents(BASE, "ca.federal.net_income")).toBe(1000000n);
    expect(cents(f, "ca.federal.net_tax")).toBeGreaterThan(cents(BASE, "ca.federal.net_tax"));
  });

  it("reduces the benefits too, because they measure on net income", () => {
    const rental = { ...BASE, employmentIncome: 40000, netRentalIncome: 15000 };
    const without = { ...BASE, employmentIncome: 40000 };
    expect(cents(rental, "ca.federal.gst_credit")).toBeLessThan(cents(without, "ca.federal.gst_credit"));
  });
});

describe("the Step 3 deduction lines", () => {
  it.each(NET_INCOME_DEDUCTIONS)("%s reduces NET income and therefore tax", (factId) => {
    const f = { ...BASE, [factId]: 5000 };
    expect(cents(BASE, "ca.federal.net_income") - cents(f, "ca.federal.net_income")).toBe(500000n);
    expect(cents(f, "ca.federal.net_tax")).toBeLessThan(cents(BASE, "ca.federal.net_tax"));
  });

  it("leaves total income alone — a deduction is not negative income", () => {
    const f = { ...BASE, carryingChargesAndInterest: 5000 };
    expect(cents(f, "ca.federal.total_income")).toBe(cents(BASE, "ca.federal.total_income"));
  });
});

describe("the Division C lines reduce TAXABLE income only", () => {
  it.each(DIVISION_C)("%s leaves net income untouched", (factId) => {
    const f = { ...BASE, [factId]: 5000 };
    expect(cents(f, "ca.federal.net_income")).toBe(cents(BASE, "ca.federal.net_income"));
    expect(cents(BASE, "ca.federal.taxable_income") - cents(f, "ca.federal.taxable_income")).toBe(500000n);
  });

  it("so they cut tax without cutting a benefit", () => {
    const north = { ...BASE, employmentIncome: 40000, northernResidentsDeduction: 12000 };
    const without = { ...BASE, employmentIncome: 40000 };
    expect(cents(north, "ca.federal.net_tax")).toBeLessThan(cents(without, "ca.federal.net_tax"));
    expect(cents(north, "ca.federal.gst_credit")).toBe(cents(without, "ca.federal.gst_credit"));
  });
});

describe("an ordinary return is untouched by any of them", () => {
  it("still gives the oracle-validated Ontario figures", () => {
    const at85 = { ...BASE, employmentIncome: 85000 };
    expect(cents(at85, "ca.federal.net_tax")).toBe(1143050n);
    expect(cents(at85, "ca.on.provincial_tax")).toBe(571545n);
  });
});

describe("the last two federal non-refundable credits (line 41600)", () => {
  it.each(["investmentTaxCreditNonRefundable", "labourSponsoredFundsTaxCredit"])(
    "%s reduces net federal tax at face value",
    (factId) => {
      const f = { ...BASE, [factId]: 750 };
      expect(cents(BASE, "ca.federal.net_tax") - cents(f, "ca.federal.net_tax")).toBe(75000n);
    },
  );

  it("cannot drive net federal tax below nil", () => {
    expect(cents({ ...BASE, labourSponsoredFundsTaxCredit: 999999 }, "ca.federal.net_tax")).toBe(0n);
  });

  it("is separate from the REFUNDABLE investment tax credit at line 45400", () => {
    // Line 41200 reduces tax; line 45400 is paid out. Conflating them would
    // turn a non-refundable credit into a refund.
    const nonRef = { ...BASE, investmentTaxCreditNonRefundable: 1000 };
    const refundable = { ...BASE, investmentTaxCreditRefund: 1000 };
    expect(cents(nonRef, "ca.federal.net_tax")).toBeLessThan(cents(BASE, "ca.federal.net_tax"));
    expect(cents(refundable, "ca.federal.net_tax")).toBe(cents(BASE, "ca.federal.net_tax"));
    expect(cents(refundable, "ca.federal.total_refundable_credits")).toBeGreaterThan(
      cents(BASE, "ca.federal.total_refundable_credits"),
    );
  });
});
