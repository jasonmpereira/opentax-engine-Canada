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

import type { Expr, Rule } from "@opencantax/opentax-core";
import { c, excess, partB, partCCredits, taxOnSplitIncome } from "./part-b.js";

const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });

const BC428 = {
  source: "Income Tax Act, R.S.B.C. 1996, c. 215; CRA form BC428 (5010-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/british-columbia.html",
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
    // Every amount differs from Ontario's, including the medical ceiling
    // ($2,689 against $2,885) and the pension maximum ($1,000 against $1,762).
    // Nothing carries over between provinces except the 3% medical rate and
    // the 15% age phase-out rate, both of which live in the shared builder.
    //
    // BC is one of the few provinces that CAPS the spouse claim below its own
    // base: $11,073 claimable against a $12,181 base.
    formula: partB({
      basicPersonal: 12932,
      ageMax: 5799,
      ageThreshold: 43169,
      spouseBase: 12181,
      spouseMax: 11073,
      pensionMax: 1000,
      disability: 9699,
      disabilitySupplement: 5659,
      disabilityCareThreshold: 3285,
      medicalCeiling: 2689,
      creditRate: { num: "506", den: "10000" },
      donationTopRate: { num: "205", den: "1000" },
      // BC folds the infirm-dependant amount into its single combined British
      // Columbia caregiver amount at line 58175; there is no line 58200.
      hasSeparateInfirmDependantLine: false,
    }),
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
    formula: excess({
        kind: "add",
        // Line 61510 joins tax on taxable income BEFORE the credits come off,
        // which is how eleven of the twelve forms order it.
        args: [rule("ca.bc.tax_on_taxable_income"), taxOnSplitIncome({ num: "41", den: "200" })],
      }, {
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
    // The political contribution credit, the employee share ownership and
    // venture capital credits and the provincial foreign tax credit are
    // ATTESTED through partCCredits; the minimum tax carryover is COMPUTED at
    // BC's 34.9%.
    //
    // Still not modelled: the logging tax credit and the farmers' food
    // donation credit.
    formula: excess(
      excess(rule("ca.bc.tax_before_reduction"), rule("ca.bc.tax_reduction")),
      // Part C credits, subtracted after the reduction as the form does.
      partCCredits({ num: "349", den: "1000" }),
    ),
  },
];
