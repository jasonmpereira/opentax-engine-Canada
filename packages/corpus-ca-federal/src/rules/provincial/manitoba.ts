/**
 * Manitoba tax — Form MB428 (5007-C), T1 line 42800.
 *
 * MANITOBA'S BASIC PERSONAL AMOUNT IS INCOME-TESTED, and it is the only
 * province where that is true. Worksheet MB428 states it as three cases:
 * $15,780 below $200,000 of net income, nil at $400,000 or more, and a
 * straight-line reduction between. Every other jurisdiction, federal
 * included, gives its basic amount to everyone (the federal s. 118(1.1)
 * phase-out only trims the top-up, never the base).
 *
 * The AGE AMOUNT SELF-VALIDATES the same way BC's tax reduction does. The
 * worksheet gives a $3,728 maximum, a $27,749 threshold and a 15% rate, and
 * separately says to enter nil at $52,602 or more. Those are redundant:
 * $3,728 / 15% = $24,853, and $27,749 + $24,853 = $52,602 exactly.
 *
 * THE FAMILY TAX BENEFIT (Schedule MB428-A) is an unusual construction — a
 * pile of flat amounts, one per family circumstance, reduced by 9% of net
 * income and floored at nil. At 9% it is exhausted quickly: a single filer
 * with only the $2,065 basic amount loses it entirely at $22,945 of net
 * income. It survives to higher incomes only for a family claiming several
 * of the $2,752 disability and per-child amounts.
 *
 * No surtax, no health premium, no tax reduction.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";
import { c, excess, hasSpouse, partB, partCCredits, taxOnSplitIncome } from "./part-b.js";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });
const claim = (cond: Expr, dollars: number): Expr => ({ kind: "if", cond, then: money(c(dollars)), else: money("0") });

const MB428 = {
  source: "The Income Tax Act, C.C.S.M. c. I10; CRA form MB428 (5007-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/manitoba.html",
};

export const manitobaRules: Rule[] = [
  {
    id: "ca.mb.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.mb",
    title: "Manitoba tax on taxable income (MB428 Part A)",
    citation: { ...MB428, section: "The Income Tax Act (MB) s. 4", excerpt: "Manitoba tax on taxable income [MB428 Part A — 10.8%, 12.75% and 17.4%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "108", den: "1000" } },
        { threshold: c(47000), rate: { num: "1275", den: "10000" } },
        { threshold: c(100000), rate: { num: "174", den: "1000" } },
      ],
    },
  },
  {
    id: "ca.mb.basic_personal_amount",
    version: 1,
    jurisdiction: "ca.mb",
    title: "Manitoba basic personal amount (MB428 line 58040)",
    citation: {
      source: "The Income Tax Act, C.C.S.M. c. I10, s. 4.6(3)(c) and s. 4.6(3.0.1); CRA Worksheet MB428 (5007-D, 2025)",
      section: "s. 4.6(3.0.1)",
      url: "https://web2.gov.mb.ca/laws/statutes/ccsm/i010.php",
      excerpt:
        "Reduced amount if income exceeds $200,000 … B is the lesser of (a) $200,000; and (b) the amount by which the individual's income for the year exceeds $200,000. [the reduction being A x (B / $200,000), where A is the basic personal amount of $15,780 under para. 4.6(3)(c)]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      baseAmount: { value: c(15780), type: "money" },
      threshold: { value: c(200000), type: "money" },
    },
    // WRITTEN TO MIRROR s. 4.6(3.0.1) LITERALLY. The reduction is
    // A x (B / $200,000), and B is itself CAPPED at $200,000 — which is what
    // makes the amount reach nil at exactly $400,000 and go no further. The
    // cap is the statute's own device, so it is reproduced rather than
    // replaced by flooring the subtraction; both give identical answers at
    // every income, but only one of them reads like the provision.
    //
    // mulDiv keeps it exact: base x excess / 200,000, with no intermediate
    // rate to round.
    //
    // CRA's Worksheet MB428 states the same thing three ways — $15,780 below
    // $200,000, nil at $400,000 or more, and the calculation in between — and
    // its read-only fields carry base $15,780 with the $200,000 threshold at
    // BOTH line 3 and line 5. Statute and form agree.
    //
    // TaxTips.ca's CALCULATOR disagrees inside the range (about $10 of tax at
    // $300,000), implying a reduction of 8% per dollar rather than the
    // statute's 7.89%. It is not a close question and it is not our error:
    // TaxTips' own Manitoba rates page states the $15,780 amount reaching
    // zero at $400,000, and EY and Sun Life both put the effect at "0.85% on
    // ordinary income" over the range with "$1,704" of credit eliminated —
    // $15,780 x 10.8% is $1,704.24, and $1,704.24 / $200,000 is 0.852%. An
    // 8% reduction would eliminate $1,728 of credit at 0.864% and reach nil
    // at $397,250. Their calculator disagrees with their own rates page.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: { kind: "param", name: "baseAmount" },
        right: {
          kind: "mulDiv",
          a: { kind: "param", name: "baseAmount" },
          b: {
            kind: "min",
            args: [
              { kind: "param", name: "threshold" },
              excess(rule("ca.federal.net_income"), { kind: "param", name: "threshold" }),
            ],
          },
          c: { kind: "param", name: "threshold" },
          round: "half-up",
        },
      },
    },
  },
  {
    id: "ca.mb.family_tax_benefit",
    version: 1,
    jurisdiction: "ca.mb",
    title: "Manitoba family tax benefit (Schedule MB428-A, line 61470)",
    citation: { ...MB428, section: "The Income Tax Act (MB) s. 4.6(10.1)", excerpt: "Basic amount [$2,065] … Amount for dependent spouse or common-law partner … Claim $2,065 … Age amount for self … Claim $2,065 … Disability amount for spouse or common-law partner Claim $2,752 … Number of dependent children x $2,752 … Net income from line 23600 of your return x 9% … Line 10 minus line 11 (if negative, enter \"0\") [Schedule MB428-A]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // An AMOUNT, not a credit: it enters Part B at line 41 and is credited at
    // 10.8% with everything else.
    //
    // Line 2 is claimed only where the spouse amount itself was, and line 3
    // only where the eligible dependant amount was — hence the same gates as
    // the Part B ladder uses.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "add",
          args: [
            money(c(2065)), //                                        line 1 basic
            claim(hasSpouse, 2065), //                                line 2
            claim(fact("hasEligibleDependant"), 2065), //             line 3
            claim(fact("isAge65OrOlder"), 2065), //                   line 4
            claim({ kind: "and", args: [hasSpouse, fact("spouseIsAge65OrOlder")] }, 2065), // line 5
            claim({ kind: "and", args: [hasSpouse, fact("spouseHasDisabilityTaxCert")] }, 2752), // line 6
            claim(fact("hasDisabilityTaxCert"), 2752), //             line 7, self
            { kind: "mulInt", base: money(c(2752)), count: fact("numDisabledDependantsOver18") }, // line 8
            { kind: "mulInt", base: money(c(2752)), count: fact("numDependentChildrenUnder19") }, // line 9
          ],
        },
        right: { kind: "mulRate", base: rule("ca.federal.net_income"), rate: { num: "9", den: "100" }, round: "half-up" },
      },
    },
  },
  {
    id: "ca.mb.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.mb",
    title: "Manitoba non-refundable tax credits (MB428 Part B, line 61500)",
    citation: { ...MB428, section: "The Income Tax Act (MB) s. 4.6", excerpt: "Manitoba non-refundable tax credits [MB428 Part B — amounts totalled at line 51 and multiplied by the 10.8% Manitoba rate at line 52; donations at 10.8% and 17.4%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // basicPersonal is passed as 0 and the real, income-tested amount is
    // added through extraAmounts — the shared builder takes a flat dollar
    // figure, and Manitoba's is the one that is not flat.
    formula: partB({
      basicPersonal: 0,
      ageMax: 3728,
      ageThreshold: 27749,
      spouseBase: 9134,
      pensionMax: 1000,
      disability: 6180,
      disabilitySupplement: 3605,
      disabilityCareThreshold: 2112,
      medicalCeiling: 1728,
      creditRate: { num: "108", den: "1000" },
      donationTopRate: { num: "174", den: "1000" },
      extraAmounts: [rule("ca.mb.basic_personal_amount"), rule("ca.mb.family_tax_benefit")],
    }),
  },
  {
    id: "ca.mb.provincial_tax",
    version: 1,
    jurisdiction: "ca.mb",
    title: "Manitoba tax (MB428 line 74, T1 line 42800)",
    citation: { ...MB428, section: "The Income Tax Act (MB) s. 4", excerpt: "Manitoba tax. Enter this amount on line 42800 of your return. [MB428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Manitoba dividend tax credit, Worksheet MB428 line 61520: 8% of the
    // grossed-up eligible dividend and 0.7835% of the non-eligible.
    //
    // All four are now handled: the political contribution, labour-sponsored
    // (Form T1256-1) and provincial foreign tax credits are ATTESTED through
    // partCCredits, and the minimum tax carryover is COMPUTED at 50%.
    formula: excess({
        kind: "add",
        // Line 61510 joins tax on taxable income BEFORE the credits come off,
        // which is how eleven of the twelve forms order it.
        args: [rule("ca.mb.tax_on_taxable_income"), taxOnSplitIncome({ num: "87", den: "500" })],
      }, {
      kind: "add",
      args: [
        rule("ca.mb.non_refundable_credits"),
        { kind: "mulRate", base: rule("ca.federal.taxable_eligible_dividends"), rate: { num: "8", den: "100" }, round: "half-up" },
        { kind: "mulRate", base: rule("ca.federal.taxable_non_eligible_dividends"), rate: { num: "7835", den: "1000000" }, round: "half-up" },
        // Part C: the minimum tax carryover at this jurisdiction's own
        // percentage of federal line 40427, plus the attested political,
        // labour-sponsored and provincial foreign tax credits.
        partCCredits({ num: "50", den: "100" }),
      ],
    }),
  },
];
