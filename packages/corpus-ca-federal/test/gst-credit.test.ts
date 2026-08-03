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
