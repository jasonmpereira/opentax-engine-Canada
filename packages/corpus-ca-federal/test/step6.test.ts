/**
 * T1 Step 6 — total payable, total credits, refund or balance owing.
 *
 * THE WHOLE STEP WAS MISSING. The corpus computed net federal tax and
 * provincial tax and then stopped, so it could never answer the question a
 * filer actually asks. The tell was `incomeTaxDeducted`: a fact sitting in the
 * catalogue with NOTHING consuming it.
 *
 * The arithmetic is addition; what it needed was the two totals in the right
 * shape, and line 42800 dispatching on the province so a Quebec return refuses
 * here rather than quietly omitting provincial tax.
 */

import { coerceFacts, evaluate, NotModeledError } from "@opencantax/opentax-core";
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
  employmentIncome: 85000,
} as const;

describe("total payable (line 43500)", () => {
  it("is net federal tax plus provincial tax on an ordinary return", () => {
    // Both components are separately validated against TaxTips — $11,431
    // federal and $5,715 Ontario at $85,000 — so this checks the assembly.
    expect(cents(FILER, "ca.federal.total_payable")).toBe(
      cents(FILER, "ca.federal.net_tax") + cents(FILER, "ca.on.provincial_tax"),
    );
    expect(cents(FILER, "ca.federal.total_payable")).toBe(1714595n);
  });

  it("adds the social benefits repayment, which line 42000 does NOT contain", () => {
    // The repayment is a Part I.2 tax reported at line 42200, a SIBLING of
    // line 42000. It also reduces net income under para. 60(w) — a deduction
    // against income and a tax are different things, and the return does both.
    const clawback = { ...FILER, employmentIncome: 30000, oasBenefits: 9000, cppQppBenefits: 80000 };
    expect(cents(clawback, "ca.federal.social_benefits_repayment")).toBeGreaterThan(0n);
    const payable = cents(clawback, "ca.federal.total_payable");
    const withoutRepayment =
      cents(clawback, "ca.federal.net_tax") + cents(clawback, "ca.on.provincial_tax");
    expect(payable - withoutRepayment).toBe(cents(clawback, "ca.federal.social_benefits_repayment"));
  });

  it("refuses for Quebec rather than omitting provincial tax", () => {
    // Line 42800 dispatches on the province, so the refusal propagates. That
    // is the right answer: a Quebec filer's provincial tax is on a TP-1.
    expect(() => cents({ ...FILER, province: "QC" }, "ca.federal.total_payable")).toThrow(NotModeledError);
  });
});

describe("total credits (line 48200)", () => {
  it("carries tax withheld at source — the largest number on most returns", () => {
    expect(cents({ ...FILER, incomeTaxDeducted: 20000 }, "ca.federal.total_credits")).toBe(2000000n);
  });

  it("carries the refundable credits alongside it", () => {
    const withCwb = { ...FILER, employmentIncome: 25000, incomeTaxDeducted: 1000 };
    expect(cents(withCwb, "ca.federal.total_credits")).toBe(
      100000n + cents(withCwb, "ca.federal.total_refundable_credits"),
    );
  });

  it("carries the Form 479 provincial credits, which are REFUNDABLE", () => {
    const f479 = { ...FILER, incomeTaxDeducted: 0, provincialForm479Credits: 450 };
    expect(cents(f479, "ca.federal.total_credits")).toBe(45000n);
  });
});

describe("refund or balance owing", () => {
  it("owes where withholding falls short", () => {
    const short = { ...FILER, incomeTaxDeducted: 12000 };
    expect(cents(short, "ca.federal.balance_owing")).toBe(514595n);
    expect(cents(short, "ca.federal.refund")).toBe(0n);
  });

  it("refunds where withholding overshoots", () => {
    const over = { ...FILER, incomeTaxDeducted: 20000 };
    expect(cents(over, "ca.federal.refund")).toBe(285405n);
    expect(cents(over, "ca.federal.balance_owing")).toBe(0n);
  });

  it("is SIGNED on the combined line, positive owing and negative refunding", () => {
    // The one rule in this corpus where a negative money value is the answer
    // rather than an error. It is the return's own convention.
    expect(cents({ ...FILER, incomeTaxDeducted: 12000 }, "ca.federal.refund_or_balance_owing")).toBe(514595n);
    expect(cents({ ...FILER, incomeTaxDeducted: 20000 }, "ca.federal.refund_or_balance_owing")).toBe(-285405n);
  });

  it("nets exactly — the two unsigned lines never both bite", () => {
    for (const withheld of [0, 5000, 17145, 17146, 30000]) {
      const f = { ...FILER, incomeTaxDeducted: withheld };
      const refund = cents(f, "ca.federal.refund");
      const owing = cents(f, "ca.federal.balance_owing");
      expect(refund === 0n || owing === 0n).toBe(true);
      expect(owing - refund).toBe(cents(f, "ca.federal.refund_or_balance_owing"));
    }
  });
});

describe("CPP payable on self-employment (line 42100)", () => {
  it("is the FULL contribution, both halves", () => {
    // A self-employed person pays the employee and employer shares, which is
    // why the return gives half the base back as a credit and the enhanced
    // portion plus the other half as a deduction.
    const se = { ...FILER, employmentIncome: 0, selfEmploymentIncome: 60000 };
    expect(cents(se, "ca.federal.cpp_payable_on_self_employment")).toBe(
      cents(se, "ca.federal.cpp_base_self_employment") + cents(se, "ca.federal.cpp_enhanced_self_employment"),
    );
    expect(cents(se, "ca.federal.cpp_payable_on_self_employment")).toBeGreaterThan(0n);
  });

  it("enters total payable", () => {
    const se = { ...FILER, employmentIncome: 0, selfEmploymentIncome: 60000 };
    const employed = { ...FILER, employmentIncome: 60000 };
    expect(cents(se, "ca.federal.total_payable")).toBeGreaterThan(
      cents(se, "ca.federal.net_tax") + cents(se, "ca.on.provincial_tax"),
    );
    expect(cents(employed, "ca.federal.cpp_payable_on_self_employment")).toBe(0n);
  });
});
