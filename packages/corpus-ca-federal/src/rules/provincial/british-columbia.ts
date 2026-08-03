/**
 * British Columbia tax — Form BC428 (5010-C), T1 line 42800.
 *
 * Simpler than Ontario in the ways that matter: NO surtax and NO health
 * premium (BC's Medical Services Plan premiums were eliminated in 2020, and
 * nothing replaced them on the return). What BC does have is a tax reduction
 * of a different shape from Ontario's — a flat amount phased out against net
 * income, rather than Ontario's twice-the-amount-less-the-tax construction.
 *
 * THE TAX REDUCTION SELF-VALIDATES. The form says to enter nil if net income
 * is $40,807 or more, and separately gives the base amount, rate and basic
 * reduction. Those are redundant: 3.56% x ($40,807 − $25,020) = $562.02, which
 * is the $562 basic reduction. The stated cut-off therefore confirms the other
 * three parameters, the same species of check as the bracket cumulative column.
 *
 * Seven bands — more than any other jurisdiction except Newfoundland — and
 * like every provincial table it needs accumulate "exact".
 */

import type { Expr, Rule } from "@invaro/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });
const c = (dollars: number): string => String(BigInt(dollars) * 100n);

const BC428 = {
  source: "Income Tax Act, R.S.B.C. 1996, c. 215; CRA form BC428 (5010-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/british-columbia.html",
};

const excess = (left: Expr, right: Expr): Expr => ({ kind: "max0", arg: { kind: "sub", left, right } });
const hasSpouse: Expr = {
  kind: "or",
  args: [
    { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "married" } },
    { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "common-law" } },
  ],
};

export const britishColumbiaRules: Rule[] = [
  {
    id: "ca.bc.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.bc",
    title: "British Columbia tax on taxable income (BC428 Part A)",
    citation: { ...BC428, section: "ITA (BC) s. 4.1", excerpt: "British Columbia tax on taxable income [BC428 Part A, seven bands from 5.06% to 20.5%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "506", den: "10000" } },
        { threshold: c(49279), rate: { num: "77", den: "1000" } },
        { threshold: c(98560), rate: { num: "105", den: "1000" } },
        { threshold: c(113158), rate: { num: "1229", den: "10000" } },
        { threshold: c(137407), rate: { num: "147", den: "1000" } },
        { threshold: c(186306), rate: { num: "168", den: "1000" } },
        { threshold: c(259829), rate: { num: "205", den: "1000" } },
      ],
    },
  },
  {
    id: "ca.bc.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.bc",
    title: "British Columbia non-refundable tax credits (BC428 Part B, line 61500)",
    citation: { ...BC428, section: "ITA (BC) ss. 4.3-4.8", excerpt: "British Columbia non-refundable tax credits [BC428 Part B — amounts totalled at line 54 and multiplied by the 5.06% British Columbia rate at line 55]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      basicPersonal: { value: c(12932), type: "money" },
      ageMax: { value: c(5799), type: "money" },
      spouseBase: { value: c(12181), type: "money" },
      spouseMax: { value: c(11073), type: "money" },
      pensionMax: { value: c(1000), type: "money" },
      disability: { value: c(9699), type: "money" },
      medicalCeiling: { value: c(2689), type: "money" },
      donationFirstTier: { value: c(200), type: "money" },
    },
    // Same Part B shape as Ontario but every amount differs, including the
    // medical ceiling ($2,689 against Ontario's $2,885) and the pension
    // maximum ($1,000 against $1,762). Nothing carries over between provinces.
    //
    // The spouse amount is GATED on actually having a spouse — the defect the
    // TaxTips comparison caught in Ontario, avoided here by construction.
    formula: {
      kind: "add",
      args: [
        {
          kind: "mulRate",
          base: {
            kind: "add",
            args: [
              { kind: "param", name: "basicPersonal" },
              { kind: "if", cond: fact("isAge65OrOlder"), then: { kind: "param", name: "ageMax" }, else: money("0") },
              {
                kind: "if",
                cond: hasSpouse,
                then: { kind: "min", args: [{ kind: "param", name: "spouseMax" }, excess({ kind: "param", name: "spouseBase" }, fact("spouseNetIncome"))] },
                else: money("0"),
              },
              {
                kind: "if",
                cond: fact("hasEligibleDependant"),
                then: { kind: "min", args: [{ kind: "param", name: "spouseMax" }, excess({ kind: "param", name: "spouseBase" }, fact("eligibleDependantNetIncome"))] },
                else: money("0"),
              },
              { kind: "if", cond: fact("isAge65OrOlder"), then: { kind: "min", args: [{ kind: "param", name: "pensionMax" }, fact("taxablePensionIncome")] }, else: money("0") },
              { kind: "if", cond: fact("hasDisabilityTaxCert"), then: { kind: "param", name: "disability" }, else: money("0") },
              fact("cppContributionsPaid"),
              fact("eiPremiumsPaid"),
              fact("studentLoanInterest"),
              fact("tuitionFees"),
              excess(fact("medicalExpenses"), {
                kind: "min",
                args: [
                  { kind: "param", name: "medicalCeiling" },
                  { kind: "mulRate", base: rule("ca.federal.net_income"), rate: { num: "3", den: "100" }, round: "half-up" },
                ],
              }),
            ],
          },
          rate: { num: "506", den: "10000" },
          round: "half-up",
        },
        // Donations at BC's own two rates: 5.06% on the first $200, then the
        // top marginal rate of 20.5%.
        {
          kind: "mulRate",
          base: { kind: "min", args: [{ kind: "param", name: "donationFirstTier" }, rule("ca.federal.total_gifts")] },
          rate: { num: "506", den: "10000" },
          round: "half-up",
        },
        {
          kind: "mulRate",
          base: excess(rule("ca.federal.total_gifts"), { kind: "param", name: "donationFirstTier" }),
          rate: { num: "205", den: "1000" },
          round: "half-up",
        },
      ],
    },
  },
  {
    id: "ca.bc.tax_reduction",
    version: 1,
    jurisdiction: "ca.bc",
    title: "British Columbia tax reduction (BC428 lines 73-79)",
    citation: { ...BC428, section: "ITA (BC) s. 4.3", excerpt: "If your net income from line 23600 of your return is $40,807 or more, enter \"0\" on line 79 … Basic reduction Claim $562 … Base amount [$25,020] … Applicable rate [3.56%] … Line 73 minus line 78 (if negative, enter \"0\") [BC428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      basicReduction: { value: c(562), type: "money" },
      baseAmount: { value: c(25020), type: "money" },
    },
    // A DIFFERENT SHAPE FROM ONTARIO'S. BC phases a flat $562 out against net
    // income at 3.56%; Ontario computes twice its reduction amount and
    // subtracts the tax. Neither generalises to the other, which is why each
    // province gets its own rule rather than a shared "tax reduction" with
    // swapped parameters.
    //
    // The form's stated $40,807 cut-off is redundant with these three
    // parameters and confirms them: 3.56% x (40,807 − 25,020) = $562.02.
    formula: {
      kind: "min",
      args: [
        rule("ca.bc.tax_before_reduction"),
        excess(
          { kind: "param", name: "basicReduction" },
          {
            kind: "mulRate",
            base: excess(rule("ca.federal.net_income"), { kind: "param", name: "baseAmount" }),
            rate: { num: "356", den: "10000" },
            round: "half-up",
          },
        ),
      ],
    },
  },
  {
    id: "ca.bc.tax_before_reduction",
    version: 1,
    jurisdiction: "ca.bc",
    title: "British Columbia tax before the tax reduction (BC428 line 72)",
    citation: { ...BC428, section: "ITA (BC) s. 4.1", excerpt: "Line 63 minus line 67 (if negative, enter \"0\") [BC428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // BC's dividend tax credit: 12% of the grossed-up eligible dividend and
    // 1.96% of the non-eligible.
    formula: excess(rule("ca.bc.tax_on_taxable_income"), {
      kind: "add",
      args: [
        rule("ca.bc.non_refundable_credits"),
        { kind: "mulRate", base: rule("ca.federal.taxable_eligible_dividends"), rate: { num: "12", den: "100" }, round: "half-up" },
        { kind: "mulRate", base: rule("ca.federal.taxable_non_eligible_dividends"), rate: { num: "196", den: "10000" }, round: "half-up" },
      ],
    }),
  },
  {
    id: "ca.bc.provincial_tax",
    version: 1,
    jurisdiction: "ca.bc",
    title: "British Columbia tax (BC428 line 90, T1 line 42800)",
    citation: { ...BC428, section: "ITA (BC)", excerpt: "British Columbia tax. Enter this amount on line 42800 of your return. [BC428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // No surtax and no health premium — BC's MSP premiums ended in 2020 and
    // nothing replaced them on the return, so unlike Ontario there is nothing
    // added after the floor.
    //
    // Not modelled: the logging tax credit, political contribution credit,
    // employee share ownership and venture capital credits, the farmers' food
    // donation credit, the provincial foreign tax credit, and the BC minimum
    // tax carryover.
    formula: excess(rule("ca.bc.tax_before_reduction"), rule("ca.bc.tax_reduction")),
  },
];
