/**
 * Prince Edward Island (PE428, 5002-C) and Newfoundland and Labrador
 * (NL428, 5001-C), both at T1 line 42800.
 *
 * The remaining two Atlantic low-income reductions, and each departs from the
 * NB/NS pattern in its own way:
 *
 * PRINCE EDWARD ISLAND has SIX separate reduction amounts, two of which are
 * age-based — $250 for the filer if 65 or older and another $250 for a spouse
 * who is — plus $300 per dependent child. There is no cap on the total, which
 * NB and NS both impose. A senior couple with children can therefore build a
 * substantially larger reduction than anywhere else.
 *
 * NEWFOUNDLAND AND LABRADOR moves the THRESHOLD rather than the amounts: the
 * base is $23,928 for a filer claiming neither a spouse nor an eligible
 * dependant, and $40,460 for one who does. That is a genuine cliff in the
 * parameter, not a taper — a filer who becomes eligible for the $557 spousal
 * reduction also gets $16,532 more room before the 16% taper starts. The 16%
 * rate is the steepest of the four.
 *
 * Newfoundland also has EIGHT brackets, more than any other jurisdiction in
 * Canada, running to a top rate of 21.8% above $1,128,858.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";
import { adjustedFamilyIncome, c, excess, hasSpouse, lowIncomeReduction, partB, partCCredits, taxOnSplitIncome } from "./part-b.js";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });
const claim = (cond: Expr, dollars: number): Expr => ({ kind: "if", cond, then: money(c(dollars)), else: money("0") });

const PE428 = {
  source: "Income Tax Act, R.S.P.E.I. 1988, c. I-1; CRA form PE428 (5002-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/prince-edward-island.html",
};
const NL428 = {
  source: "Income Tax Act, 2000, S.N.L. 2000, c. I-1.1; CRA form NL428 (5001-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/newfoundland-labrador.html",
};

export const atlanticRules: Rule[] = [
  // ── Prince Edward Island ─────────────────────────────────────────────────
  {
    id: "ca.pe.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.pe",
    title: "Prince Edward Island tax on taxable income (PE428 Part A)",
    citation: { ...PE428, section: "PEI Income Tax Act s. 8", excerpt: "Prince Edward Island tax on taxable income [PE428 Part A — 9.5%, 13.47%, 16.6%, 17.62% and 19%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "95", den: "1000" } },
        { threshold: c(33328), rate: { num: "1347", den: "10000" } },
        { threshold: c(64656), rate: { num: "166", den: "1000" } },
        { threshold: c(105000), rate: { num: "1762", den: "10000" } },
        { threshold: c(140000), rate: { num: "19", den: "100" } },
      ],
    },
  },
  {
    id: "ca.pe.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.pe",
    title: "Prince Edward Island non-refundable tax credits (PE428 Part B, line 61500)",
    citation: { ...PE428, section: "PEI Income Tax Act ss. 9-24", excerpt: "Prince Edward Island non-refundable tax credits [PE428 Part B — amounts multiplied by the 9.5% rate at line 49; donations at 9.5% and 19%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: partB({
      basicPersonal: 14650,
      ageMax: 6510,
      ageThreshold: 36600,
      spouseBase: 13687,
      pensionMax: 1000,
      disability: 6890,
      disabilitySupplement: 4019,
      disabilityCareThreshold: 2354,
      medicalCeiling: 1678,
      creditRate: { num: "95", den: "1000" },
      donationTopRate: { num: "19", den: "100" },
    }),
  },
  {
    id: "ca.pe.tax_before_reduction",
    version: 1,
    jurisdiction: "ca.pe",
    title: "Prince Edward Island tax before the low-income reduction (PE428)",
    citation: { ...PE428, section: "PEI Income Tax Act s. 8", excerpt: "Line 62 minus line 66 (if negative, enter \"0\") [PE428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // PEI dividend tax credit: 10.5% eligible, 1.3% non-eligible.
    formula: excess({
        kind: "add",
        // Line 61510 joins tax on taxable income BEFORE the credits come off,
        // which is how eleven of the twelve forms order it.
        args: [rule("ca.pe.tax_on_taxable_income"), taxOnSplitIncome({ num: "19", den: "100" })],
      }, {
      kind: "add",
      args: [
        rule("ca.pe.non_refundable_credits"),
        { kind: "mulRate", base: rule("ca.federal.taxable_eligible_dividends"), rate: { num: "105", den: "1000" }, round: "half-up" },
        { kind: "mulRate", base: rule("ca.federal.taxable_non_eligible_dividends"), rate: { num: "13", den: "1000" }, round: "half-up" },
      ],
    }),
  },
  {
    id: "ca.pe.low_income_tax_reduction",
    version: 1,
    jurisdiction: "ca.pe",
    title: "Prince Edward Island low-income tax reduction (PE428)",
    citation: { ...PE428, section: "PEI Income Tax Act s. 25", excerpt: "Basic reduction Claim $350 … Age reduction for self (if you were born in 1960 or earlier) Claim $250 … Reduction for spouse or common-law partner … Claim $350 … Age reduction for spouse or common-law partner … Claim $250 … Reduction for an eligible dependant claimed on line 58160 Claim $350 … Number of dependent children … x $300 … Base amount [$22,650] … Applicable rate [5%] [PE428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // NO CAP, unlike New Brunswick's $1,604 and Nova Scotia's $600, and two
    // of the six amounts are age-based — the only province that gives a
    // low-income reduction extra for being old rather than only for having
    // dependants.
    formula: lowIncomeReduction({
      amounts: [
        money(c(350)), //                                                     basic
        claim(fact("isAge65OrOlder"), 250), //                                age, self
        claim(hasSpouse, 350), //                                             spouse
        claim({ kind: "and", args: [hasSpouse, fact("spouseIsAge65OrOlder")] }, 250), // age, spouse
        claim(fact("hasEligibleDependant"), 350), //                          eligible dependant
        { kind: "mulInt", base: money(c(300)), count: fact("numDependentChildrenUnder19") },
      ],
      base: 22650,
      rate: { num: "5", den: "100" },
      taxRuleId: "ca.pe.tax_before_reduction",
    }),
  },
  {
    id: "ca.pe.provincial_tax",
    version: 1,
    jurisdiction: "ca.pe",
    title: "Prince Edward Island tax (PE428, T1 line 42800)",
    citation: { ...PE428, section: "PEI Income Tax Act s. 8", excerpt: "Prince Edward Island tax. Enter this amount on line 42800 of your return. [PE428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // All three are now handled: the political contribution and provincial
    // foreign tax credits are ATTESTED through partCCredits, and the minimum
    // tax carryover is COMPUTED at PEI's 57.5%.
    formula: excess(
      excess(rule("ca.pe.tax_before_reduction"), rule("ca.pe.low_income_tax_reduction")),
      // Part C credits, subtracted after the reduction as the form does.
      partCCredits({ num: "575", den: "1000" }),
    ),
  },

  // ── Newfoundland and Labrador ────────────────────────────────────────────
  {
    id: "ca.nl.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.nl",
    title: "Newfoundland and Labrador tax on taxable income (NL428 Part A)",
    citation: { ...NL428, section: "Income Tax Act, 2000 s. 6", excerpt: "Newfoundland and Labrador tax on taxable income [NL428 Part A — eight bands from 8.7% to 21.8%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // EIGHT BANDS, the most of any Canadian jurisdiction, with the top rate
    // reached only above $1,128,858.
    formula: {
      kind: "brackets",
      base: rule("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "87", den: "1000" } },
        { threshold: c(44192), rate: { num: "145", den: "1000" } },
        { threshold: c(88382), rate: { num: "158", den: "1000" } },
        { threshold: c(157792), rate: { num: "178", den: "1000" } },
        { threshold: c(220910), rate: { num: "198", den: "1000" } },
        { threshold: c(282214), rate: { num: "208", den: "1000" } },
        { threshold: c(564429), rate: { num: "213", den: "1000" } },
        { threshold: c(1128858), rate: { num: "218", den: "1000" } },
      ],
    },
  },
  {
    id: "ca.nl.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.nl",
    title: "Newfoundland and Labrador non-refundable tax credits (NL428 Part B, line 61500)",
    citation: { ...NL428, section: "Income Tax Act, 2000 ss. 7-20", excerpt: "Newfoundland and Labrador non-refundable tax credits [NL428 Part B — amounts multiplied by the 8.7% rate at line 57; donations at 8.7% and 21.8%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: partB({
      basicPersonal: 11067,
      ageMax: 7064,
      ageThreshold: 38712,
      spouseBase: 9948,
      pensionMax: 1000,
      disability: 7467,
      disabilitySupplement: 3514,
      disabilityCareThreshold: 2987,
      medicalCeiling: 2410,
      creditRate: { num: "87", den: "1000" },
      donationTopRate: { num: "218", den: "1000" },
    }),
  },
  {
    id: "ca.nl.tax_before_reduction",
    version: 1,
    jurisdiction: "ca.nl",
    title: "Newfoundland and Labrador tax before the low-income reduction (NL428)",
    citation: { ...NL428, section: "Income Tax Act, 2000 s. 6", excerpt: "Line 70 minus line 74 (if negative, enter \"0\") [NL428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // NL dividend tax credit: 6.3% eligible, 3.2% non-eligible. Note the
    // eligible rate is only twice the non-eligible one, where most
    // jurisdictions have a much wider spread.
    formula: excess({
        kind: "add",
        // Line 61510 joins tax on taxable income BEFORE the credits come off,
        // which is how eleven of the twelve forms order it.
        args: [rule("ca.nl.tax_on_taxable_income"), taxOnSplitIncome({ num: "109", den: "500" })],
      }, {
      kind: "add",
      args: [
        rule("ca.nl.non_refundable_credits"),
        { kind: "mulRate", base: rule("ca.federal.taxable_eligible_dividends"), rate: { num: "63", den: "1000" }, round: "half-up" },
        { kind: "mulRate", base: rule("ca.federal.taxable_non_eligible_dividends"), rate: { num: "32", den: "1000" }, round: "half-up" },
      ],
    }),
  },
  {
    id: "ca.nl.low_income_tax_reduction",
    version: 1,
    jurisdiction: "ca.nl",
    title: "Newfoundland and Labrador low-income tax reduction (NL428)",
    citation: { ...NL428, section: "Income Tax Act, 2000 s. 21", excerpt: "Basic reduction Claim $997 … Reduction for spouse or common-law partner Claim $557 … Reduction for an eligible dependant claimed on line 58160 Claim $557 … Add lines 95 to 97. (maximum $1,554) … If you claimed an amount on line 96 or line 97, enter $40,460; if not, enter $23,928. … Applicable rate [16%] [NL428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // THE THRESHOLD MOVES, NOT THE RATE. $23,928 for a filer claiming neither
    // a spouse nor an eligible dependant, $40,460 for one who claims either.
    // That is a step in the parameter itself, so the whole taper shifts right
    // by $16,532 — worth far more than the $557 amount that triggers it.
    //
    // Written with an explicit `if` rather than through lowIncomeReduction,
    // which takes a fixed base.
    formula: {
      kind: "min",
      args: [
        rule("ca.nl.tax_before_reduction"),
        excess(
          {
            kind: "min",
            args: [
              money(c(1554)),
              {
                kind: "add",
                args: [money(c(997)), claim(hasSpouse, 557), claim(fact("hasEligibleDependant"), 557)],
              },
            ],
          },
          {
            kind: "mulRate",
            base: excess(adjustedFamilyIncome, {
              kind: "if",
              cond: { kind: "or", args: [hasSpouse, fact("hasEligibleDependant")] },
              then: money(c(40460)),
              else: money(c(23928)),
            }),
            rate: { num: "16", den: "100" },
            round: "half-up",
          },
        ),
      ],
    },
  },
  {
    id: "ca.nl.provincial_tax",
    version: 1,
    jurisdiction: "ca.nl",
    title: "Newfoundland and Labrador tax (NL428, T1 line 42800)",
    citation: { ...NL428, section: "Income Tax Act, 2000 s. 6", excerpt: "Newfoundland and Labrador tax. Enter this amount on line 42800 of your return. [NL428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // The political contribution, venture capital and provincial foreign tax
    // credits are ATTESTED through partCCredits; the minimum tax carryover is
    // COMPUTED at Newfoundland's 60%.
    //
    // Still not modelled: the direct equity and resort property investment
    // credits.
    formula: excess(
      excess(rule("ca.nl.tax_before_reduction"), rule("ca.nl.low_income_tax_reduction")),
      // Part C credits, subtracted after the reduction as the form does.
      partCCredits({ num: "60", den: "100" }),
    ),
  },
];
