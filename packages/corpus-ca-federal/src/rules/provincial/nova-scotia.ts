/**
 * Nova Scotia tax — Form NS428 (5003-C), T1 line 42800.
 *
 * The same Atlantic low-income reduction shape as New Brunswick, with much
 * smaller amounts and a much steeper taper: $300 each rather than $802,
 * capped at $600, plus $165 per dependent child, then reduced by 5% of
 * adjusted family income above $15,000. The reduction is gone by $27,000 for
 * a childless single filer.
 *
 * Nova Scotia's spouse amount is written as "whichever is MORE: $874 or your
 * spouse's net income", which is a different way of writing the same
 * arithmetic every other province uses — $12,618 base less a $11,744 cap is
 * exactly the $874 floor, so min(cap, base − income) gives identical answers
 * at every income and no special case is needed.
 *
 * Five bands, the second of which starts at only $30,507 — the lowest
 * second-bracket threshold in the country.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";
import { c, excess, hasSpouse, lowIncomeReduction, partB, partCCredits, taxOnSplitIncome } from "./part-b.js";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });
const claim = (cond: Expr, dollars: number): Expr => ({ kind: "if", cond, then: money(c(dollars)), else: money("0") });

const NS428 = {
  source: "Income Tax Act, R.S.N.S. 1989, c. 217; CRA form NS428 (5003-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/nova-scotia.html",
};

export const novaScotiaRules: Rule[] = [
  {
    id: "ca.ns.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.ns",
    title: "Nova Scotia tax on taxable income (NS428 Part A)",
    citation: { ...NS428, section: "NS Income Tax Act s. 10", excerpt: "Nova Scotia tax on taxable income [NS428 Part A — 8.79%, 14.95%, 16.67%, 17.5% and 21%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "879", den: "10000" } },
        { threshold: c(30507), rate: { num: "1495", den: "10000" } },
        { threshold: c(61015), rate: { num: "1667", den: "10000" } },
        { threshold: c(95883), rate: { num: "175", den: "1000" } },
        { threshold: c(154650), rate: { num: "21", den: "100" } },
      ],
    },
  },
  {
    id: "ca.ns.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.ns",
    title: "Nova Scotia non-refundable tax credits (NS428 Part B, line 61500)",
    citation: { ...NS428, section: "NS Income Tax Act ss. 11-25", excerpt: "Nova Scotia non-refundable tax credits [NS428 Part B — amounts multiplied by the 8.79% Nova Scotia rate at line 47; donations at 8.79% and 21%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: partB({
      basicPersonal: 11744,
      ageMax: 5734,
      ageThreshold: 30828,
      spouseBase: 12618,
      spouseMax: 11744,
      pensionMax: 1173,
      disability: 7341,
      disabilitySupplement: 3449,
      disabilityCareThreshold: 2346,
      medicalCeiling: 1637,
      creditRate: { num: "879", den: "10000" },
      donationTopRate: { num: "21", den: "100" },
    }),
  },
  {
    id: "ca.ns.tax_before_reduction",
    version: 1,
    jurisdiction: "ca.ns",
    title: "Nova Scotia tax before the low-income reduction (NS428 line 64)",
    citation: { ...NS428, section: "NS Income Tax Act s. 10", excerpt: "Line 56 minus line 60 (if negative, enter \"0\") [NS428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Nova Scotia dividend tax credit, Worksheet NS428: 8.85% of the
    // grossed-up eligible dividend and 1.5% of the non-eligible.
    formula: excess({
        kind: "add",
        // Line 61510 joins tax on taxable income BEFORE the credits come off,
        // which is how eleven of the twelve forms order it.
        args: [rule("ca.ns.tax_on_taxable_income"), taxOnSplitIncome({ num: "21", den: "100" })],
      }, {
      kind: "add",
      args: [
        rule("ca.ns.non_refundable_credits"),
        { kind: "mulRate", base: rule("ca.federal.taxable_eligible_dividends"), rate: { num: "885", den: "10000" }, round: "half-up" },
        { kind: "mulRate", base: rule("ca.federal.taxable_non_eligible_dividends"), rate: { num: "15", den: "1000" }, round: "half-up" },
      ],
    }),
  },
  {
    id: "ca.ns.low_income_tax_reduction",
    version: 1,
    jurisdiction: "ca.ns",
    title: "Nova Scotia low-income tax reduction (NS428 line 84)",
    citation: { ...NS428, section: "NS Income Tax Act s. 37", excerpt: "Basic reduction Claim $300 … Reduction for spouse or common-law partner Claim $300 … Reduction for an eligible dependant claimed on line 58160 Claim $300 … Add lines 71 to 73. (maximum $600) … Number of dependent children (do not include a child claimed on line 73) x $165 … Adjusted family income … Base amount [$15,000] … Applicable rate [5%] [NS428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // THE $600 CAP APPLIES ONLY TO THE FIRST THREE AMOUNTS. The per-child
    // $165 is added at line 75, AFTER the line 74 cap, so a family with
    // children can exceed $600 — a distinction the form's layout makes easy
    // to miss and which `amountsCap` therefore has to respect by excluding
    // the child amount from the capped total.
    formula: {
      kind: "add",
      args: [
        lowIncomeReduction({
          amounts: [money(c(300)), claim(hasSpouse, 300), claim(fact("hasEligibleDependant"), 300)],
          amountsCap: 600,
          base: 15000,
          rate: { num: "5", den: "100" },
          taxRuleId: "ca.ns.tax_before_reduction",
        }),
      ],
    },
  },
  {
    id: "ca.ns.provincial_tax",
    version: 1,
    jurisdiction: "ca.ns",
    title: "Nova Scotia tax (NS428 line 91, T1 line 42800)",
    citation: { ...NS428, section: "NS Income Tax Act s. 10", excerpt: "Nova Scotia tax. Enter this amount on line 42800 of your return. [NS428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // The political contribution, labour-sponsored venture capital and
    // provincial foreign tax credits are ATTESTED through partCCredits; the
    // minimum tax carryover is COMPUTED at 57.5%.
    //
    // Still not modelled: the food bank tax credit for farmers.
    formula: excess(
      excess(rule("ca.ns.tax_before_reduction"), rule("ca.ns.low_income_tax_reduction")),
      // Part C credits, subtracted after the reduction as the form does.
      partCCredits({ num: "575", den: "1000" }),
    ),
  },
];
