/**
 * GST/HST credit — ITA s. 122.5(3.005).
 *
 * The first milestone-2 benefit, and buildable before the others for a
 * specific reason: s. 117.1(2)(m.1) indexes the s. 122.5(3.005) amounts only
 * "for a taxation year that begins after 2026", so every figure is LITERAL in
 * the committed consolidation for base years 2025 and 2026. No CRA parameter
 * document is needed, and none exists.
 *
 * Every expected value below is derived from the statute in the comment above
 * it, not read off an implementation.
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

describe("the single-filer supplement — para. (f)", () => {
  it("phases IN at 2% of income over $11,564, capped at $234", () => {
    // $12,000: 2% x (12,000 − 11,564) = 2% x 436 = $8.72, below the $234 cap.
    // A = 445 + 8.72 = 453.72; B is nil well under $46,432.
    const low = { ...WHO, employmentIncome: 12000 };
    expect(cents(low, "ca.federal.gst_credit_annual")).toBe(45372n);

    // $30,000: 2% x 18,436 = $368.72, so the $234 cap binds. A = 445 + 234.
    const mid = { ...WHO, employmentIncome: 30000 };
    expect(cents(mid, "ca.federal.gst_credit_annual")).toBe(67900n);
  });

  it("reads INCOME, not adjusted income — the statute distinguishes them", () => {
    // Para. (f) says "the individual's income"; B says "adjusted income".
    // For a single filer with no qualified relation the two coincide, which is
    // why this is easy to get away with getting wrong. Pinned so a future
    // change that swaps one for the other is caught.
    const f = { ...WHO, employmentIncome: 30000 };
    expect(cents(f, "ca.federal.gstc_adjusted_income")).toBe(cents(f, "ca.federal.net_income"));
  });
});

describe("the qualified relation — para. (b)", () => {
  it("adds a second $445 and brings the spouse's income into B", () => {
    // A = 445 + 445 = 890.
    // adjusted income = 40,000 + 10,000 = 50,000
    // B = 5% x (50,000 − 46,432) = 5% x 3,568 = $178.40
    // annual = 890 − 178.40 = $711.60
    const couple = {
      ...WHO,
      maritalStatus: "married",
      hasGstcQualifiedRelation: true,
      employmentIncome: 40000,
      spouseNetIncome: 10000,
    };
    expect(cents(couple, "ca.federal.gstc_adjusted_income")).toBe(5000000n);
    expect(cents(couple, "ca.federal.gst_credit_annual")).toBe(71160n);
  });

  it("is measured at the BENEFIT month, not December 31", () => {
    // s. 122.5(1) tests the qualified relation "at the beginning of the
    // specified month". A TY2025 return drives payments from July 2026 to
    // April 2027, so a couple that separates after year end has a spouse on
    // the return and NO qualified relation for the payments. Marital status
    // alone must not drive this.
    const married = { ...WHO, maritalStatus: "married", employmentIncome: 40000, spouseNetIncome: 10000 };
    // No qualified relation asserted -> spouse income stays out of B.
    expect(cents(married, "ca.federal.gstc_adjusted_income")).toBe(4000000n);
    expect(cents({ ...married, hasGstcQualifiedRelation: true }, "ca.federal.gstc_adjusted_income")).toBe(
      5000000n,
    );
  });
});

describe("qualified dependants — paras. (c), (d), (e)", () => {
  it("gives a single parent a THIRD $445 for the first child, then $234 each", () => {
    // No relation, 2 dependants:
    //   (a) 445  (c) 445 for the first child  (d) 234 x 1 for the second
    //   (e) 234 because there is no relation and at least one dependant
    //   A = 445 + 445 + 234 + 234 = 1,358; B nil at 30,000.
    const singleParent = { ...WHO, employmentIncome: 30000, numGstcQualifiedDependants: 2 };
    expect(cents(singleParent, "ca.federal.gst_credit_annual")).toBe(135800n);
  });

  it("gives a COUPLE $234 per child with no (c) or (e) uplift", () => {
    // With a qualified relation, paras. (c) and (e) do not apply at all.
    //   A = 445 + 445 + 234 x 2 = 1,358 — the same total by a different route.
    const couple = {
      ...WHO,
      maritalStatus: "married",
      hasGstcQualifiedRelation: true,
      employmentIncome: 30000,
      spouseNetIncome: 0,
      numGstcQualifiedDependants: 2,
    };
    expect(cents(couple, "ca.federal.gst_credit_annual")).toBe(135800n);
  });
});

describe("the quarterly payment and shared custody", () => {
  const singleParent = { ...WHO, employmentIncome: 30000, numGstcQualifiedDependants: 2 };

  it("pays one quarter of the annual entitlement", () => {
    // s. 122.5(3.005) deems "1/4 of the amount". A TY2025 return drives four
    // such payments — July 2026, October 2026, January 2027, April 2027
    // (s. 122.5(4.5)) — all equal, which is why no benefit-month fact exists.
    expect(cents(singleParent, "ca.federal.gst_credit")).toBe(33950n); // 1,358 / 4
  });

  it("halves it for a shared-custody parent — s. 122.5(3.06)", () => {
    expect(cents({ ...singleParent, isSharedCustodyParent: true }, "ca.federal.gst_credit")).toBe(
      16975n,
    );
  });
});

describe("the phase-out", () => {
  it("reaches nil and stays there", () => {
    // Single filer: A = 679 (445 + the capped 234). B = 5% x (income − 46,432),
    // so A is exhausted at 46,432 + 679/0.05 = 46,432 + 13,580 = 60,012.
    const at = { ...WHO, employmentIncome: 60012 };
    expect(cents(at, "ca.federal.gst_credit_annual")).toBe(0n);

    const just = { ...WHO, employmentIncome: 60000 }; // B = 678.40, A − B = 0.60
    expect(cents(just, "ca.federal.gst_credit_annual")).toBeGreaterThan(0n);

    const well = { ...WHO, employmentIncome: 200000 };
    expect(cents(well, "ca.federal.gst_credit_annual")).toBe(0n);
    expect(cents(well, "ca.federal.gst_credit")).toBe(0n);
  });
});

describe("refundable medical expense supplement — s. 122.51", () => {
  it("is nil below the minimum earnings threshold, not merely reduced", () => {
    // s. 122.51(1)(c) makes employment and business income of at least $4,390
    // a condition of BEING an eligible individual — a cliff, not a taper.
    const below = { ...WHO, employmentIncome: 3000, medicalExpenses: 10000 };
    expect(cents(below, "ca.federal.refundable_medical_expense_supplement")).toBe(0n);

    const above = { ...WHO, employmentIncome: 5000, medicalExpenses: 10000 };
    expect(cents(above, "ca.federal.refundable_medical_expense_supplement")).toBeGreaterThan(0n);
  });

  it("caps at the indexed maximum of $1,504", () => {
    // net income 30,000 -> the s. 118.2 floor is min(2,834, 3% x 30,000 = 900)
    // = 900, so the claim is 9,100 and 25% of it is 2,275 — above the cap.
    // B is nil below the $33,294 threshold.
    const f = { ...WHO, employmentIncome: 30000, medicalExpenses: 10000 };
    expect(cents(f, "ca.federal.medical_expense_amount")).toBe(910000n);
    expect(cents(f, "ca.federal.refundable_medical_expense_supplement")).toBe(150400n);
  });

  it("takes 25% of the claim where that is the lesser, then reduces by 5%", () => {
    // net income 40,000 -> floor min(2,834, 1,200) = 1,200, claim = 3,800
    // A = min(1,504, 25% x 3,800 = 950) = 950
    // B = 5% x (40,000 - 33,294) = 5% x 6,706 = 335.30
    const f = { ...WHO, employmentIncome: 40000, medicalExpenses: 5000 };
    expect(cents(f, "ca.federal.medical_expense_amount")).toBe(380000n);
    expect(cents(f, "ca.federal.refundable_medical_expense_supplement")).toBe(95000n - 33530n);
  });

  it("phases out to nil and floors there", () => {
    const rich = { ...WHO, employmentIncome: 200000, medicalExpenses: 10000 };
    expect(cents(rich, "ca.federal.refundable_medical_expense_supplement")).toBe(0n);
  });

  it("uses the s. 122.6 adjusted income — so a spouse's income counts", () => {
    // s. 122.51(1) assigns "adjusted income" the s. 122.6 meaning, which
    // includes the cohabiting spouse at year end. Same base as the CCB.
    const single = { ...WHO, employmentIncome: 36000, medicalExpenses: 8000 };
    const married = {
      ...single,
      maritalStatus: "married",
      spouseNetIncome: 20000,
    };
    expect(cents(married, "ca.federal.refundable_medical_expense_supplement")).toBeLessThan(
      cents(single, "ca.federal.refundable_medical_expense_supplement"),
    );
  });
});

describe("the remaining Step 6 refundable credits", () => {
  it("educator school supply: 25% of the LEAST of $1,000 and the expense", () => {
    // s. 122.9(2). Spending beyond $1,000 buys nothing.
    const under = { ...WHO, employmentIncome: 60000, eligibleEducatorSupplies: 600 };
    expect(cents(under, "ca.federal.educator_school_supply_credit")).toBe(15000n); // 25% x 600

    const over = { ...WHO, employmentIncome: 60000, eligibleEducatorSupplies: 3000 };
    expect(cents(over, "ca.federal.educator_school_supply_credit")).toBe(25000n); // 25% x 1,000
  });

  it("MHRTC inherits the BLENDED 14.5% appropriate percentage, not 15%", () => {
    // s. 122.92's A is "the appropriate percentage for the taxation year", so
    // this refundable credit carries the same Bill C-4 blend as the s. 118
    // family. Reading the pre-C-4 statute would give 15% and be wrong.
    const f = { ...WHO, employmentIncome: 60000, mhrtcQualifyingExpenditure: 20000 };
    expect(cents(f, "ca.federal.mhrtc")).toBe(290000n); // 14.5% x 20,000

    // Capped at $50,000 of expenditure.
    const capped = { ...WHO, employmentIncome: 60000, mhrtcQualifyingExpenditure: 80000 };
    expect(cents(capped, "ca.federal.mhrtc")).toBe(725000n); // 14.5% x 50,000
  });

  it("Canada training credit is capped at 50% of tuition", () => {
    // s. 122.91(1): the lesser of the accumulated limit and half the tuition.
    const limited = { ...WHO, employmentIncome: 60000, tuitionFees: 1000, trainingAmountLimit: 750 };
    expect(cents(limited, "ca.federal.canada_training_credit")).toBe(50000n); // 50% x 1,000

    const byLimit = { ...WHO, employmentIncome: 60000, tuitionFees: 4000, trainingAmountLimit: 750 };
    expect(cents(byLimit, "ca.federal.canada_training_credit")).toBe(75000n); // the limit
  });

  it("CPP and EI overpayments arise only above the annual maxima", () => {
    // Over-withholding happens with more than one employer: each applies the
    // exemption and ceiling independently.
    const none = { ...WHO, employmentIncome: 60000, cppContributionsPaid: 3000, eiPremiumsPaid: 900 };
    expect(cents(none, "ca.federal.cpp_overpayment")).toBe(0n);
    expect(cents(none, "ca.federal.ei_overpayment")).toBe(0n);

    // 2025 maxima: CPP $4,034.10 (T4127 Table 8.24), EI $1,077.48 (Table 8.28).
    const over = { ...WHO, employmentIncome: 90000, cppContributionsPaid: 4500, eiPremiumsPaid: 1200 };
    expect(cents(over, "ca.federal.cpp_overpayment")).toBe(450000n - 403410n);
    expect(cents(over, "ca.federal.ei_overpayment")).toBe(120000n - 107748n);
  });

  it("the total sums the credits, and does NOT include withholding", () => {
    // Line 48200 also carries line 43700 income tax deducted. That is not a
    // credit, and per Jason the refund is computed only when asked for with
    // withholding supplied — so this rule stays answerable without it.
    const f = {
      ...WHO,
      employmentIncome: 60000,
      eligibleEducatorSupplies: 1000,
      taxPaidByInstalments: 2000,
      incomeTaxDeducted: 9999,
    };
    const total = cents(f, "ca.federal.total_refundable_credits");
    expect(total).toBe(
      cents(f, "ca.federal.quebec_abatement") +
        cents(f, "ca.federal.cpp_overpayment") +
        cents(f, "ca.federal.ei_overpayment") +
        cents(f, "ca.federal.refundable_medical_expense_supplement") +
        cents(f, "ca.federal.cwb") +
        cents(f, "ca.federal.canada_training_credit") +
        cents(f, "ca.federal.mhrtc") +
        cents(f, "ca.federal.educator_school_supply_credit") +
        200000n, // instalments
    );
    // Withholding is absent, however large.
    const more = { ...f, incomeTaxDeducted: 50000 };
    expect(cents(more, "ca.federal.total_refundable_credits")).toBe(total);
  });

  it("the Carbon Rebate is nil for TY2025 and no longer refuses", () => {
    // It refused until 2026-08-03, and for the right reason — s. 122.8 carries
    // no amounts, so neither nil nor a figure was supportable. What changed is
    // the EVIDENCE, not the figure: the fuel charge was removed on 1 April
    // 2025 and CRA's final payment, from 22 April 2025, drew on the 2024 base
    // taxation year. No specified month draws on 2025, so a TY2025 return
    // generates no entitlement.
    const f = { ...WHO, employmentIncome: 60000 };
    expect(() => cents(f, "ca.federal.total_refundable_credits")).not.toThrow();
    expect(cents(f, "ca.federal.canada_carbon_rebate")).toBe(0n);
  });
});

describe("advanced CWB reconciliation — s. 122.72, line 41500", () => {
  it("ADDS the advance to net federal tax, not subtracts it", () => {
    // The reconciliation reads backwards until you see both halves: CRA pays
    // up to half the prior year's CWB in advance, so the return adds the
    // advance back to tax (41500) and claims the FULL entitlement at 45300.
    // Net of the two, the filer keeps exactly the year's benefit.
    const base = { ...WHO, employmentIncome: 25000 };
    const withAdvance = { ...base, advancedCwbReceived: 500 };

    expect(cents(withAdvance, "ca.federal.advanced_cwb_repayment")).toBe(50000n);
    expect(cents(withAdvance, "ca.federal.net_tax")).toBe(cents(base, "ca.federal.net_tax") + 50000n);

    // The full year's CWB is unaffected — it is claimed in full at 45300.
    expect(cents(withAdvance, "ca.federal.cwb")).toBe(cents(base, "ca.federal.cwb"));
  });

  it("is nil for a filer who received no advances", () => {
    const f = { ...WHO, employmentIncome: 85000 };
    expect(cents(f, "ca.federal.advanced_cwb_repayment")).toBe(0n);
    expect(cents(f, "ca.federal.net_tax")).toBe(1143050n); // unchanged headline figure
  });
});
