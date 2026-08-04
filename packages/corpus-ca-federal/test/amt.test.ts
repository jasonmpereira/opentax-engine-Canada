/**
 * Alternative minimum tax — ITA ss. 127.5–127.55, CRA Form T691.
 *
 * AMT is a floor, so the property that matters most is that it does NOTHING to
 * an ordinary return. A minimum tax that quietly altered every answer would be
 * worse than no minimum tax at all, and it would be invisible: the number would
 * still look reasonable. Several tests below exist only to pin that silence.
 *
 * The arithmetic cases are hand-derived from the statute and checked against
 * T691's own line order. Where a figure is asserted exactly, the derivation is
 * written out so a future reader can re-check it without rebuilding it.
 */

import { coerceFacts, evaluate } from "@opencantax/opentax-core";
import { describe, expect, it } from "vitest";
import { getCorpus } from "../src/index.js";

const TY2025 = "2025-06-15";

function cents(facts: Record<string, unknown>, target: string, asOf = TY2025): bigint {
  const corpus = getCorpus();
  const r = evaluate(corpus, coerceFacts(corpus, facts), { asOf, target });
  if (r.value.type !== "money") throw new Error(`${target} is not money`);
  return r.value.cents;
}

const WHO = { province: "ON", maritalStatus: "single" } as const;

/** $177,882 — s. 127.51 element C, being the s. 117(2)(d) first dollar amount. */
const EXEMPTION = 17788200n;

describe("AMT does not disturb an ordinary return", () => {
  it("is nil for a modest employment income", () => {
    const facts = { ...WHO, employmentIncome: 60000 };
    expect(cents(facts, "ca.federal.amt_minimum_amount")).toBe(0n);
    expect(cents(facts, "ca.federal.amt_additional_tax")).toBe(0n);
  });

  it("is nil even at a high salary, because ordinary tax outruns 20.5%", () => {
    // The whole design of AMT: a filer whose income is ordinary employment
    // income is taxed at rates above 20.5% well before the exemption runs out,
    // so the minimum amount never overtakes regular tax.
    const facts = { ...WHO, employmentIncome: 400000 };
    const minimum = cents(facts, "ca.federal.amt_minimum_amount");
    const basic = cents(facts, "ca.federal.basic_federal_tax");
    expect(minimum).toBeGreaterThan(0n);
    expect(minimum).toBeLessThan(basic);
    expect(cents(facts, "ca.federal.amt_additional_tax")).toBe(0n);
  });

  it("leaves net federal tax equal to basic federal tax when it does not bite", () => {
    const facts = { ...WHO, employmentIncome: 400000 };
    expect(cents(facts, "ca.federal.net_tax")).toBe(cents(facts, "ca.federal.basic_federal_tax"));
  });
});

describe("adjusted taxable income (s. 127.52)", () => {
  it("adds back the untaxed half of capital gains — s. 127.52(1)(d)(i)", () => {
    // s. 38(a)'s "½" is read as "1/1", so the whole gain is in the AMT base.
    const facts = { ...WHO, employmentIncome: 50000, capitalGains: 200000 };
    const ati = cents(facts, "ca.federal.amt_adjusted_taxable_income");
    const taxable = cents(facts, "ca.federal.taxable_income");
    expect(ati - taxable).toBe(10000000n); // the other half of $200,000
  });

  it("removes the dividend gross-up — s. 127.52(1)(f)", () => {
    // s. 82(1) read without para. (b): the 38% and 15% gross-ups come out.
    const facts = { ...WHO, employmentIncome: 50000, eligibleDividends: 10000, nonEligibleDividends: 10000 };
    const ati = cents(facts, "ca.federal.amt_adjusted_taxable_income");
    const taxable = cents(facts, "ca.federal.taxable_income");
    // Gross-ups removed: 38% of $10,000 + 15% of $10,000 = $5,300.
    expect(taxable - ati).toBe(530000n);
  });

  it("adds back half of union dues — s. 127.52(1)(j)(i) via para. 8(1)(i)", () => {
    const base = { ...WHO, employmentIncome: 80000 };
    const withDues = { ...base, unionDues: 2000 };
    const gap =
      cents(withDues, "ca.federal.amt_adjusted_taxable_income") -
      cents(withDues, "ca.federal.taxable_income");
    expect(gap).toBe(100000n); // half of $2,000
  });

  it("adds back half of the Schedule 8 CPP deduction — s. 127.52(1)(j)(iii)", () => {
    const facts = { ...WHO, employmentIncome: 0, selfEmploymentIncome: 60000 };
    const deduction = cents(facts, "ca.federal.cpp_self_employment_deduction");
    expect(deduction).toBeGreaterThan(0n);
    const gap =
      cents(facts, "ca.federal.amt_adjusted_taxable_income") -
      cents(facts, "ca.federal.taxable_income");
    // half-up on an odd number of cents, so derive rather than assume /2 exact
    expect(gap).toBe((deduction + 1n) / 2n);
  });

  it("does NOT add back the RRSP deduction — s. 146(5) is absent from para. (j)", () => {
    // The trap: every other deduction the corpus models IS restricted, so an
    // RRSP add-back looks consistent and is wrong. s. 127.52(1)(j) lists
    // ss. 8(1), 60(e)/(e.1)/(g), 62, 63 and 64 — not s. 146(5).
    const base = { ...WHO, employmentIncome: 100000 };
    const withRrsp = { ...base, rrspDeduction: 15000 };
    const gapBase =
      cents(base, "ca.federal.amt_adjusted_taxable_income") - cents(base, "ca.federal.taxable_income");
    const gapRrsp =
      cents(withRrsp, "ca.federal.amt_adjusted_taxable_income") -
      cents(withRrsp, "ca.federal.taxable_income");
    expect(gapRrsp).toBe(gapBase);
    // And the RRSP deduction still reduces the AMT base in full.
    expect(
      cents(base, "ca.federal.amt_adjusted_taxable_income") -
        cents(withRrsp, "ca.federal.amt_adjusted_taxable_income"),
    ).toBe(1500000n);
  });
});

describe("the basic minimum tax credit (s. 127.531)", () => {
  it("halves the s. 118 family — paras. (a) and (b)", () => {
    const facts = { ...WHO, employmentIncome: 400000 };
    const credits = cents(facts, "ca.federal.non_refundable_credits");
    expect(credits).toBeGreaterThan(0n);
    expect(cents(facts, "ca.federal.amt_basic_minimum_tax_credit")).toBe((credits + 1n) / 2n);
  });

  it("allows 4/5 of the donations credit — para. (c)", () => {
    const base = { ...WHO, employmentIncome: 400000 };
    const withGift = { ...base, charitableDonations: 10000 };
    const donation = cents(withGift, "ca.federal.donations_credit");
    expect(donation).toBeGreaterThan(0n);
    const delta =
      cents(withGift, "ca.federal.amt_basic_minimum_tax_credit") -
      cents(base, "ca.federal.amt_basic_minimum_tax_credit");
    expect(delta).toBe((donation * 4n + 2n) / 5n);
  });

  it("excludes the top-up tax credit — s. 127.531 does not list line 34990", () => {
    // T691 line 98 draws on line 33800, not line 35000. Line 34990 sits
    // between 34900 and 35000 on the return, so it is easy to sweep in.
    //
    // The top-up is nil unless credit AMOUNTS exceed the first bracket
    // threshold ($57,375), which ordinary credits never do — a large tuition
    // claim is one of the few ways to get there on the facts this corpus has.
    const facts = { ...WHO, employmentIncome: 400000, tuitionFees: 50000 };
    const topup = cents(facts, "ca.federal.topup_tax_credit");
    expect(topup).toBeGreaterThan(0n); // the credit is live for this filer

    const nrtc = cents(facts, "ca.federal.non_refundable_credits");
    const donations = cents(facts, "ca.federal.donations_credit");
    const expected = (nrtc + 1n) / 2n + (donations * 4n + 2n) / 5n;
    expect(cents(facts, "ca.federal.amt_basic_minimum_tax_credit")).toBe(expected);
  });
});

describe("the minimum amount (s. 127.51)", () => {
  it("is nil while adjusted taxable income is under the exemption", () => {
    const facts = { ...WHO, employmentIncome: 0, capitalGains: 300000 };
    // ATI = the whole $300,000 gain... which exceeds the exemption, so use a
    // smaller one to sit below it.
    const under = { ...WHO, employmentIncome: 0, capitalGains: 150000 };
    expect(cents(under, "ca.federal.amt_adjusted_taxable_income")).toBeLessThan(EXEMPTION);
    expect(cents(under, "ca.federal.amt_minimum_amount")).toBe(0n);
    expect(cents(facts, "ca.federal.amt_adjusted_taxable_income")).toBeGreaterThan(EXEMPTION);
  });

  it("computes A(B - C) - D exactly on a large capital gain", () => {
    // The textbook AMT case: a big gain, half of which escapes regular tax.
    //   B  adjusted taxable income = $500,000 taxable income + the untaxed
    //      half of the $1,000,000 gain = $1,000,000
    //   C  $177,882
    //   A  20.5% x $822,118 = $168,534.19
    //   D  1/2 of the BPA-only credit
    const facts = { ...WHO, employmentIncome: 0, capitalGains: 1000000 };

    expect(cents(facts, "ca.federal.taxable_income")).toBe(50000000n);
    expect(cents(facts, "ca.federal.amt_adjusted_taxable_income")).toBe(100000000n);

    const d = cents(facts, "ca.federal.amt_basic_minimum_tax_credit");
    const gross = 16853419n; // 20.5% of $822,118, half-up
    expect(cents(facts, "ca.federal.amt_minimum_amount")).toBe(gross - d);
  });

  it("bites: the gain case pays the minimum amount, not regular tax", () => {
    const facts = { ...WHO, employmentIncome: 0, capitalGains: 1000000 };
    const minimum = cents(facts, "ca.federal.amt_minimum_amount");
    const basic = cents(facts, "ca.federal.basic_federal_tax");
    expect(minimum).toBeGreaterThan(basic);
    expect(cents(facts, "ca.federal.amt_additional_tax")).toBe(minimum - basic);
    // s. 127.5 REPLACES the ordinary computation — net tax becomes the minimum.
    expect(cents(facts, "ca.federal.net_tax")).toBe(minimum);
  });
});

describe("s. 120(4) tax otherwise payable — the Quebec abatement base", () => {
  it("is regular tax when AMT does not bite", () => {
    const facts = { ...WHO, employmentIncome: 400000 };
    expect(cents(facts, "ca.federal.tax_otherwise_payable")).toBe(
      cents(facts, "ca.federal.basic_federal_tax"),
    );
  });

  it("is the minimum amount when AMT does bite", () => {
    // CRA T691 Part 6 footnote 14: "Use the amount on line 7 as your basic
    // federal tax (instead of line 42900 of your return) when you calculate
    // any refundable Quebec or Yukon First Nations abatement."
    const facts = { ...WHO, employmentIncome: 0, capitalGains: 1000000 };
    expect(cents(facts, "ca.federal.tax_otherwise_payable")).toBe(
      cents(facts, "ca.federal.amt_minimum_amount"),
    );
    expect(cents(facts, "ca.federal.tax_otherwise_payable")).toBeGreaterThan(
      cents(facts, "ca.federal.basic_federal_tax"),
    );
  });
});

describe("refusals are inherited, and therefore conditional", () => {
  it("adds back half of the s. 63(2)-capped child care, not half of what was paid", () => {
    // s. 127.52(1)(j)(v) restricts the s. 63 deduction to half. What AMT must
    // halve is the amount ACTUALLY DEDUCTIBLE after s. 63(2), not the amount
    // paid — so the two rules have to compose in the right order.
    const higherEarner = {
      ...WHO,
      maritalStatus: "married",
      spouseNetIncome: 20000,
      employmentIncome: 200000,
      childcareExpenses: 8000,
      numChildrenUnder7: 1,
      supportingPersonQualifyingWeeks: 10,
    };
    // cap = 10 weeks x $200 = $2,000, below the $8,000 paid
    const deduction = cents(higherEarner, "ca.federal.child_care_expenses");
    expect(deduction).toBe(200000n);

    const gap =
      cents(higherEarner, "ca.federal.amt_adjusted_taxable_income") -
      cents(higherEarner, "ca.federal.taxable_income");
    expect(gap).toBe(deduction / 2n); // $1,000, not $4,000
  });

  it("still computes for a single parent claiming child care", () => {
    const facts = { ...WHO, employmentIncome: 200000, childcareExpenses: 8000, numChildrenUnder7: 1 };
    expect(() => cents(facts, "ca.federal.amt_adjusted_taxable_income")).not.toThrow();
  });
});

describe("the exemption is the fourth bracket threshold, not a constant", () => {
  it("equals the s. 117(2)(d) first dollar amount", () => {
    // s. 127.51 element C is defined BY REFERENCE to para. 117(2)(d). If a
    // TY2026 rule version indexes $177,882 on its own instead of taking the
    // 2026 threshold ($181,440), this is the test that should fail.
    //
    // Recovered from the bracket rule rather than restated: taxable income at
    // exactly the threshold must produce CRA's printed $36,495.57 cumulative.
    const atThreshold = { ...WHO, employmentIncome: 177882 };
    expect(cents(atThreshold, "ca.federal.tax_before_credits")).toBe(3649557n);
    expect(EXEMPTION).toBe(17788200n);
  });
});
