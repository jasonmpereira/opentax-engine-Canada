/**
 * Saskatchewan tax — Form SK428 (5008-C), T1 line 42800.
 *
 * No surtax, no health premium, no tax reduction. What Saskatchewan has
 * instead is two extra credit AMOUNTS that no other jurisdiction carries in
 * the same form:
 *
 *   - a SENIOR SUPPLEMENTARY AMOUNT of $2,028, claimed flat by anyone born in
 *     1960 or earlier, on top of the ordinary age amount and NOT phased out;
 *   - a PER-CHILD amount of $7,704 for each dependent child born in 2007 or
 *     later, which for TY2025 is exactly "under 19 at the end of the year".
 *
 * Both enter the pre-rate ladder and are credited at 10.5% like everything
 * else. The per-child amount is large enough to matter: three children add
 * $23,112 of amounts, worth $2,426.76 of Saskatchewan tax.
 *
 * The spouse base of $21,440 against a $19,491 maximum is the usual shape —
 * the $1,949 difference is the income the spouse may earn before the claim
 * starts to fall, and $19,491 is the basic personal amount itself.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";
import { c, excess, partB, partCCredits, taxOnSplitIncome } from "./part-b.js";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });

const SK428 = {
  source: "Income Tax Act, 2000, S.S. 2000, c. I-2.01; CRA form SK428 (5008-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/saskatchewan.html",
};

export const saskatchewanRules: Rule[] = [
  {
    id: "ca.sk.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.sk",
    title: "Saskatchewan tax on taxable income (SK428 Part A)",
    citation: { ...SK428, section: "Income Tax Act, 2000 s. 8", excerpt: "Saskatchewan tax on taxable income [SK428 Part A — 10.5%, 12.5% and 14.5%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "105", den: "1000" } },
        { threshold: c(53463), rate: { num: "125", den: "1000" } },
        { threshold: c(152750), rate: { num: "145", den: "1000" } },
      ],
    },
  },
  {
    id: "ca.sk.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.sk",
    title: "Saskatchewan non-refundable tax credits (SK428 Part B, line 61500)",
    citation: { ...SK428, section: "Income Tax Act, 2000 ss. 9-24", excerpt: "Saskatchewan non-refundable tax credits [SK428 Part B — Senior supplementary amount Claim $2,028; Amount for dependent children born in 2007 or later, Number of children x $7,704; total multiplied by the 10.5% rate at line 52]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: partB({
      basicPersonal: 19491,
      ageMax: 5785,
      ageThreshold: 43066,
      spouseBase: 21440,
      spouseMax: 19491,
      pensionMax: 1000,
      disability: 13986,
      disabilitySupplement: 13986,
      disabilityCareThreshold: 3277,
      medicalCeiling: 2681,
      creditRate: { num: "105", den: "1000" },
      donationTopRate: { num: "145", den: "1000" },
      // Saskatchewan's Form 428 carries no tuition transfer from a child.
      hasTuitionTransferFromChild: false,
      extraAmounts: [
        // Line 19. A flat claim, unlike the age amount above it, which
        // phases out. A senior therefore gets both.
        { kind: "if", cond: fact("isAge65OrOlder"), then: money(c(2028)), else: money("0") },
        // Line 18. "Born in 2007 or later" is exactly "under 19 at the end
        // of 2025", which is why the fact is expressed that way rather than
        // reusing the CCB counts, whose 6-to-17 band would drop an
        // 18-year-old.
        { kind: "mulInt", base: money(c(7704)), count: fact("numDependentChildrenUnder19") },
      ],
    }),
  },
  {
    id: "ca.sk.provincial_tax",
    version: 1,
    jurisdiction: "ca.sk",
    title: "Saskatchewan tax (SK428 line 78, T1 line 42800)",
    citation: { ...SK428, section: "Income Tax Act, 2000 s. 8", excerpt: "Saskatchewan tax. Enter this amount on line 42800 of your return. [SK428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Saskatchewan dividend tax credit, Worksheet SK428 line 61520: 11% of
    // the grossed-up eligible dividend and 2.519% of the non-eligible.
    //
    // The political contribution, labour-sponsored venture capital and
    // provincial foreign tax credits are ATTESTED through partCCredits; the
    // minimum tax carryover is COMPUTED at 50%.
    //
    // Still not modelled: the farm and small business capital gains credit
    // (Form T1237).
    formula: excess({
        kind: "add",
        // Line 61510 joins tax on taxable income BEFORE the credits come off,
        // which is how eleven of the twelve forms order it.
        args: [rule("ca.sk.tax_on_taxable_income"), taxOnSplitIncome({ num: "29", den: "200" })],
      }, {
      kind: "add",
      args: [
        rule("ca.sk.non_refundable_credits"),
        { kind: "mulRate", base: rule("ca.federal.taxable_eligible_dividends"), rate: { num: "11", den: "100" }, round: "half-up" },
        { kind: "mulRate", base: rule("ca.federal.taxable_non_eligible_dividends"), rate: { num: "2519", den: "100000" }, round: "half-up" },
        // Part C: the minimum tax carryover at this jurisdiction's own
        // percentage of federal line 40427, plus the attested political,
        // labour-sponsored and provincial foreign tax credits.
        partCCredits({ num: "50", den: "100" }),
      ],
    }),
  },
];
