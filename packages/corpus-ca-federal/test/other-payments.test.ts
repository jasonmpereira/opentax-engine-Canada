/**
 * Workers' compensation, social assistance and net federal supplements —
 * T1 lines 14400, 14500 and 14600, in at line 14700 and out at line 25000.
 *
 * NONE OF THE THREE WAS REPRESENTABLE, and the effect was on BENEFITS rather
 * than tax. They are included in TOTAL income and deducted again in computing
 * TAXABLE income, so they change no tax directly — but they raise NET income
 * at line 23600, which is what the CCB, the GST/HST credit, the CWB, the OAS
 * recovery tax, the medical expense floor and the provincial low-income
 * reductions all measure on.
 *
 * So a GIS recipient or someone on workers' compensation had their net income
 * understated and every income-tested benefit OVERSTATED — the dangerous
 * direction for a refundable amount.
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
  employmentIncome: 25000,
} as const;

describe("they raise net income but not taxable income", () => {
  const WCB = { ...BASE, workersCompensationBenefits: 12000 };

  it("goes into total income at line 14700", () => {
    expect(cents(WCB, "ca.federal.total_income") - cents(BASE, "ca.federal.total_income")).toBe(1200000n);
  });

  it("comes out again at line 25000, leaving taxable income alone", () => {
    expect(cents(WCB, "ca.federal.taxable_income")).toBe(cents(BASE, "ca.federal.taxable_income"));
  });

  it("changes no tax", () => {
    expect(cents(WCB, "ca.federal.net_tax")).toBe(cents(BASE, "ca.federal.net_tax"));
    expect(cents(WCB, "ca.on.provincial_tax")).toBe(cents(BASE, "ca.on.provincial_tax"));
  });

  it("but DOES raise net income — the whole point", () => {
    expect(cents(WCB, "ca.federal.net_income") - cents(BASE, "ca.federal.net_income")).toBe(1200000n);
  });

  it("treats all three lines identically", () => {
    for (const factId of ["workersCompensationBenefits", "socialAssistancePayments", "netFederalSupplements"]) {
      const f = { ...BASE, [factId]: 12000 };
      expect(cents(f, "ca.federal.net_income") - cents(BASE, "ca.federal.net_income"), factId).toBe(1200000n);
      expect(cents(f, "ca.federal.taxable_income"), factId).toBe(cents(BASE, "ca.federal.taxable_income"));
    }
  });
});

describe("and so they reduce the income-tested benefits", () => {
  it("cuts the GST/HST credit once the phase-out is reached", () => {
    // The base has to sit ABOVE the phase-out threshold for this to bite: at
    // $25,000 a single filer is still below it, so $12,000 of GIS changes
    // nothing — which is correct, and was the first version of this test
    // being wrong rather than the rule.
    const near = { ...BASE, employmentIncome: 40000 };
    const gis = { ...near, netFederalSupplements: 12000 };
    expect(cents(gis, "ca.federal.gst_credit")).toBeLessThan(cents(near, "ca.federal.gst_credit"));
  });

  it("cuts the Canada Workers Benefit", () => {
    const wcb = { ...BASE, workersCompensationBenefits: 12000 };
    expect(cents(wcb, "ca.federal.cwb")).toBeLessThan(cents(BASE, "ca.federal.cwb"));
  });

  it("cuts the Canada Child Benefit", () => {
    const withKid = { ...BASE, employmentIncome: 60000, numCcbChildren6to17: 1 };
    const plus = { ...withKid, socialAssistancePayments: 15000 };
    expect(cents(plus, "ca.federal.ccb")).toBeLessThan(cents(withKid, "ca.federal.ccb"));
  });

  it("raises the OAS recovery tax, which also measures on net income", () => {
    const senior = { ...BASE, employmentIncome: 90000, oasBenefits: 8700, isAge65OrOlder: true, birthYear: 1955 };
    const plus = { ...senior, netFederalSupplements: 10000 };
    expect(cents(plus, "ca.federal.social_benefits_repayment")).toBeGreaterThan(
      cents(senior, "ca.federal.social_benefits_repayment"),
    );
  });

  it("leaves a filer with none of them exactly where they were", () => {
    expect(cents(BASE, "ca.federal.other_payments")).toBe(0n);
  });
});
