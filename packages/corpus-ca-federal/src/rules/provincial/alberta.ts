/**
 * Alberta tax — Form AB428 (5009-C), T1 line 42800.
 *
 * ALBERTA CHANGED SHAPE FOR 2025. A new bottom bracket of 8% on the first
 * $60,000 replaces what had been a single flat 10% up to $151,234, and the
 * non-refundable credit rate follows it down from 10% to 8%.
 *
 * That rate cut would have quietly devalued every credit, so Alberta added the
 * SUPPLEMENTAL TAX CREDIT (line 61545) to undo it above the first bracket: 25%
 * of the excess of 8%-of-credit-amounts over $4,800. Since $4,800 is 8% of
 * $60,000, and 25% of 8% is 2%, the effect is to restore the old 10% rate on
 * credit amounts above $60,000. It is nil for an ordinary filer — the basic
 * personal amount alone is $22,323 — and only bites where medical expenses or
 * transfers are very large.
 *
 * ALBERTA'S DONATION CREDIT IS 60% ON THE FIRST $200, the only province that
 * departs from crediting the first tier at its own lowest rate. Above $200 it
 * is 21%.
 *
 * No surtax, no health premium, no tax reduction — the shortest Part C of any
 * jurisdiction. The six bands' printed cumulative column reconciles exactly:
 * 8% x 60,000 = $4,800, then +10% x 91,234 = $13,923.40, and so on to
 * $42,355.31 at $362,961.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";
import { c, excess, partB, partBAmountsTotal, partCCredits, taxOnSplitIncome } from "./part-b.js";

const AB_PART_B_AMOUNTS = {
  basicPersonal: 22323,
  ageMax: 6221,
  ageThreshold: 46308,
  spouseBase: 22323,
  pensionMax: 1719,
  disability: 17219,
  disabilitySupplement: 12922,
  disabilityCareThreshold: 3524,
  medicalCeiling: 2884,
  creditRate: { num: "8", den: "100" },
  donationFirstRate: { num: "60", den: "100" },
  donationTopRate: { num: "21", den: "100" },
  // Alberta's Form 428 carries no tuition transfer from a child (no 58600).
  hasTuitionTransferFromChild: false,
} as const;

const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });

const AB428 = {
  source: "Alberta Personal Income Tax Act, R.S.A. 2000, c. A-30; CRA form AB428 (5009-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/alberta.html",
};

export const albertaRules: Rule[] = [
  {
    id: "ca.ab.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.ab",
    title: "Alberta tax on taxable income (AB428 Part A)",
    citation: { ...AB428, section: "Alberta PITA s. 6", excerpt: "Alberta tax on taxable income [AB428 Part A — 8% to $60,000, then 10%, 12%, 13%, 14% and 15%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "8", den: "100" } },
        { threshold: c(60000), rate: { num: "10", den: "100" } },
        { threshold: c(151234), rate: { num: "12", den: "100" } },
        { threshold: c(181481), rate: { num: "13", den: "100" } },
        { threshold: c(241974), rate: { num: "14", den: "100" } },
        { threshold: c(362961), rate: { num: "15", den: "100" } },
      ],
    },
  },
  {
    id: "ca.ab.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.ab",
    title: "Alberta non-refundable tax credits (AB428 Part B, line 61500)",
    citation: { ...AB428, section: "Alberta PITA ss. 8-21", excerpt: "Alberta non-refundable tax credits [AB428 Part B — amounts totalled at line 52 and multiplied by the 8% Alberta non-refundable tax credit rate at line 53; donations at 60% and 21%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Alberta's basic personal amount is $22,323 — by a wide margin the
    // largest in the country, and larger than the federal one. It states NO
    // maximum on the spouse claim, unlike BC and Ontario, so `spouseMax` is
    // omitted rather than set equal to the base.
    formula: partB(AB_PART_B_AMOUNTS),
  },
  {
    id: "ca.ab.supplemental_tax_credit",
    version: 1,
    jurisdiction: "ca.ab",
    title: "Alberta supplemental tax credit (AB428 line 61545)",
    citation: { ...AB428, section: "Alberta PITA s. 8", excerpt: "Line 61545 – Alberta supplemental tax credit … Amount from line 58800 of your Form AB428 … minus … line 58560 … × [8%] … minus Base amount [$4,800] … × Applicable rate [25%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      baseAmount: { value: c(4800), type: "money" },
    },
    // Restores the pre-2025 10% credit rate on credit amounts above $60,000:
    // $4,800 is 8% of $60,000, and 25% of 8% is the missing 2%. Nil for an
    // ordinary return.
    //
    // MEASURES ON THE AMOUNTS, NOT THE CREDIT. Worksheet line 1 is "Amount
    // from line 58800", which is Part B's line 52 — the total BEFORE the 8%
    // rate. Reading `ca.ab.non_refundable_credits` here would apply the 8%
    // twice and the result would always be nil, because 8% of an 8% credit
    // never reaches the $4,800 base. That is why part-b.ts exports the
    // pre-rate total separately.
    //
    // The worksheet subtracts UNUSED TUITION (line 58560) before applying the
    // rate, so tuition carried forward does not attract the supplement.
    formula: {
      kind: "mulRate",
      base: excess(
        {
          kind: "mulRate",
          base: excess(partBAmountsTotal(AB_PART_B_AMOUNTS), { kind: "fact", factId: "tuitionFees" }),
          rate: { num: "8", den: "100" },
          round: "half-up",
        },
        { kind: "param", name: "baseAmount" },
      ),
      rate: { num: "25", den: "100" },
      round: "half-up",
    },
  },
  {
    id: "ca.ab.provincial_tax",
    version: 1,
    jurisdiction: "ca.ab",
    title: "Alberta tax (AB428 line 75, T1 line 42800)",
    citation: { ...AB428, section: "Alberta PITA s. 6", excerpt: "Alberta tax. Line 73 minus line 74 (if negative, enter \"0\"). Enter this amount on line 42800 of your return. [AB428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Alberta dividend tax credit, Worksheet AB428 line 61520: 8.12% of the
    // grossed-up eligible dividend and 2.18% of the non-eligible.
    //
    // The political contribution, labour-sponsored and provincial foreign tax
    // credits are ATTESTED through partCCredits; the minimum tax carryover is
    // COMPUTED at Alberta's 35%.
    //
    // Still not modelled: the Form T89 stock savings plan credit.
    formula: excess(
      excess({
        kind: "add",
        // Line 61510 joins tax on taxable income BEFORE the credits come off,
        // which is how eleven of the twelve forms order it.
        args: [rule("ca.ab.tax_on_taxable_income"), taxOnSplitIncome({ num: "3", den: "20" })],
      }, {
        kind: "add",
        args: [
          rule("ca.ab.non_refundable_credits"),
          { kind: "mulRate", base: rule("ca.federal.taxable_eligible_dividends"), rate: { num: "812", den: "10000" }, round: "half-up" },
          { kind: "mulRate", base: rule("ca.federal.taxable_non_eligible_dividends"), rate: { num: "218", den: "10000" }, round: "half-up" },
          // Part C: the minimum tax carryover at this jurisdiction's own
          // percentage of federal line 40427, plus the attested political,
          // labour-sponsored and provincial foreign tax credits.
          partCCredits({ num: "35", den: "100" }),
        ],
      }),
      rule("ca.ab.supplemental_tax_credit"),
    ),
  },
];
