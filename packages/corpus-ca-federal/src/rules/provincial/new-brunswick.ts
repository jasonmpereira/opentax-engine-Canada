/**
 * New Brunswick tax — Form NB428 (5004-C), T1 line 42800.
 *
 * The first of the four Atlantic-style provinces, all of which replace a tax
 * reduction computed on the filer's own income with a LOW-INCOME TAX
 * REDUCTION measured on ADJUSTED FAMILY INCOME — the filer's net income plus
 * the spouse's. A single filer and a one-earner couple on identical income
 * therefore get different answers, which is not true of the Ontario, BC or
 * Manitoba constructions.
 *
 * The reduction is $802 each for the filer, a spouse and an eligible
 * dependant, capped at $1,604 — so the third $802 can never all be claimed —
 * then reduced by 3% of adjusted family income above $21,920.
 *
 * No surtax, no health premium.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";
import { c, excess, hasSpouse, lowIncomeReduction, partB, partCCredits, taxOnSplitIncome } from "./part-b.js";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });
const claim = (cond: Expr, dollars: number): Expr => ({ kind: "if", cond, then: money(c(dollars)), else: money("0") });

const NB428 = {
  source: "New Brunswick Income Tax Act, R.S.N.B. 1973, c. I-2; CRA form NB428 (5004-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/new-brunswick.html",
};

export const newBrunswickRules: Rule[] = [
  {
    id: "ca.nb.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.nb",
    title: "New Brunswick tax on taxable income (NB428 Part A)",
    citation: { ...NB428, section: "NB Income Tax Act s. 14", excerpt: "New Brunswick tax on taxable income [NB428 Part A — 9.4%, 14%, 16% and 19.5%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "94", den: "1000" } },
        { threshold: c(51306), rate: { num: "14", den: "100" } },
        { threshold: c(102614), rate: { num: "16", den: "100" } },
        { threshold: c(190060), rate: { num: "195", den: "1000" } },
      ],
    },
  },
  {
    id: "ca.nb.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.nb",
    title: "New Brunswick non-refundable tax credits (NB428 Part B, line 61500)",
    citation: { ...NB428, section: "NB Income Tax Act ss. 16-31", excerpt: "New Brunswick non-refundable tax credits [NB428 Part B — amounts multiplied by the 9.4% New Brunswick rate at line 48; donations at 9.4% and 17.95%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // The donation rate above $200 is 17.95%, which is NOT New Brunswick's
    // 19.5% top bracket rate — the only province in this corpus where the two
    // differ. Taken from the form, not inferred from the bracket table.
    formula: partB({
      basicPersonal: 13396,
      ageMax: 6037,
      ageThreshold: 44945,
      spouseBase: 11550,
      pensionMax: 1000,
      disability: 10010,
      disabilitySupplement: 5839,
      disabilityCareThreshold: 3420,
      medicalCeiling: 2798,
      creditRate: { num: "94", den: "1000" },
      donationTopRate: { num: "1795", den: "10000" },
    }),
  },
  {
    id: "ca.nb.tax_before_reduction",
    version: 1,
    jurisdiction: "ca.nb",
    title: "New Brunswick tax before the low-income reduction (NB428 line 76)",
    citation: { ...NB428, section: "NB Income Tax Act s. 14", excerpt: "Line 62 minus line 66 (if negative, enter \"0\") [NB428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // New Brunswick dividend tax credit, Worksheet NB428: 14% of the
    // grossed-up eligible dividend and 2.75% of the non-eligible.
    formula: excess({
        kind: "add",
        // Line 61510 joins tax on taxable income BEFORE the credits come off,
        // which is how eleven of the twelve forms order it.
        args: [rule("ca.nb.tax_on_taxable_income"), taxOnSplitIncome({ num: "39", den: "200" })],
      }, {
      kind: "add",
      args: [
        rule("ca.nb.non_refundable_credits"),
        { kind: "mulRate", base: rule("ca.federal.taxable_eligible_dividends"), rate: { num: "14", den: "100" }, round: "half-up" },
        { kind: "mulRate", base: rule("ca.federal.taxable_non_eligible_dividends"), rate: { num: "275", den: "10000" }, round: "half-up" },
      ],
    }),
  },
  {
    id: "ca.nb.low_income_tax_reduction",
    version: 1,
    jurisdiction: "ca.nb",
    title: "New Brunswick low-income tax reduction (NB428 line 86)",
    citation: { ...NB428, section: "NB Income Tax Act s. 22", excerpt: "Basic reduction Claim $802 … Reduction for spouse or common-law partner Claim $802 … Reduction for an eligible dependant claimed on line 30400 of your return Claim $802 … Add lines 77 to 79. (maximum $1,604) … Adjusted family income … Base amount [$21,920] … Applicable rate [3%] … Line 80 minus line 85 (if negative, enter \"0\") [NB428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // THE $1,604 CAP IS NOT REDUNDANT. Three $802 claims total $2,406, so a
    // filer with both a spouse and an eligible dependant is cut back — though
    // in practice the two claims are close to mutually exclusive, since the
    // eligible dependant amount at line 30400 requires no cohabiting spouse.
    //
    // Measured on ADJUSTED FAMILY INCOME, so a one-earner couple loses the
    // reduction at the same income a single filer does, despite claiming
    // twice as much of it.
    formula: lowIncomeReduction({
      amounts: [money(c(802)), claim(hasSpouse, 802), claim(fact("hasEligibleDependant"), 802)],
      amountsCap: 1604,
      base: 21920,
      rate: { num: "3", den: "100" },
      taxRuleId: "ca.nb.tax_before_reduction",
    }),
  },
  {
    id: "ca.nb.provincial_tax",
    version: 1,
    jurisdiction: "ca.nb",
    title: "New Brunswick tax (NB428 line 87, T1 line 42800)",
    citation: { ...NB428, section: "NB Income Tax Act s. 14", excerpt: "New Brunswick tax. Enter this amount on line 42800 of your return. [NB428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // All four are now handled: the political contribution, labour-sponsored
    // venture capital and small business investor, and provincial foreign tax
    // credits are ATTESTED through partCCredits, and the minimum tax carryover
    // is COMPUTED at 57%.
    formula: excess(
      excess(rule("ca.nb.tax_before_reduction"), rule("ca.nb.low_income_tax_reduction")),
      // Part C credits, subtracted after the reduction as the form does.
      partCCredits({ num: "57", den: "100" }),
    ),
  },
];
