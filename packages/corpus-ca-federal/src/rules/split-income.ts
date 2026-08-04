/**
 * Tax on split income — ITA s. 120.4, T1 line 40424 (Form T1206).
 *
 * THIS WAS THE LAST GAP THAT MADE TAX COME OUT TOO LOW, and it slipped past
 * the very guard built to catch its kind. `ca.federal.net_tax_completeness`
 * exists because an ADDITIVE component of line 42000 that is simply absent
 * cannot fail loud — an absent addend is just a smaller total. TOSI is exactly
 * that: line 40424 is added at line 40400, flows into line 42900 and then into
 * line 42000, and none of it was modelled. Found by sweeping every numbered
 * line of the T1 against the corpus rather than by a test.
 *
 * s. 120.4(2) is short: "There shall be added to a specified individual's tax
 * payable under this Part for a taxation year the highest individual
 * percentage for the year multiplied by the individual's split income for the
 * year." The highest individual percentage is 33% — the top rate in the
 * s. 117(2) table, which this corpus already pins.
 *
 * WHAT COUNTS AS SPLIT INCOME IS NOT DERIVABLE and never will be. It turns on
 * "specified individual", "related business", "excluded business", "excluded
 * shares", "safe harbour capital return" and "reasonable return" — relational
 * and factual tests about a private corporation and the taxpayer's
 * contributions to it. So the amount is attested, and only the amount.
 *
 * s. 120.4(3) IS A FLOOR, NOT AN ADDITION, and it is the part that stops
 * ordinary credits from swallowing the tax s. 120.4(2) just added. Tax payable
 * "shall not be less than (A + B) − (C + D)", where A is the s. 120.4(2)
 * amount, B is a Canada Workers Benefit limb from s. 117(2.1), C is the
 * s. 118.3 disability credit and D is the s. 121 and s. 126 credits
 * attributable to the split income.
 *
 * STATED APPROXIMATION: element B is taken as nil. It is the lesser of the
 * amounts in paras. 117(2.1)(a) and (b) — CWB amounts deemed paid — so it is
 * nil for anyone not claiming the Canada Workers Benefit. The intersection is
 * genuinely narrow (the CWB is a low-income benefit for working income; split
 * income comes from a related private corporation) but it is not empty, and
 * omitting B LOWERS the floor, which is the understating direction. Recorded
 * rather than hidden.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });

const CITE = {
  source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 120.4; CRA form T1206, T1 line 40424",
  url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-120.4.html",
};

export const splitIncomeRules: Rule[] = [
  {
    id: "ca.federal.tax_on_split_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Federal tax on split income (line 40424)",
    citation: {
      ...CITE,
      section: "s. 120.4(2)",
      excerpt:
        "(2) There shall be added to a specified individual's tax payable under this Part for a taxation year the highest individual percentage for the year multiplied by the individual's split income for the year.",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // 33% is the "highest individual percentage" — the top rate of the
    // s. 117(2) table, which rules/tax-brackets.ts pins from the same source.
    // Stated as a literal here because a rate cannot be a RuleParameter, and
    // year-versioned because the top rate is a year's fact.
    formula: {
      kind: "mulRate",
      base: fact("splitIncome"),
      rate: { num: "33", den: "100" },
      round: "half-up",
    },
  },
  {
    id: "ca.federal.split_income_minimum_tax",
    version: 1,
    jurisdiction: "ca.federal",
    title: "The s. 120.4(3) floor on tax payable",
    citation: {
      ...CITE,
      section: "s. 120.4(3)",
      excerpt:
        "(3) Notwithstanding any other provision of this Act, if an individual is a specified individual for a taxation year, the individual's tax payable under this Part for the year shall not be less than the amount, if any, determined by the formula (A + B) − (C + D) where A is the amount added under subsection (2) … B is the amount that is the lesser of the amounts determined under paragraphs 117(2.1)(a) and (b) … C is the amount deducted under section 118.3 … and D is the total of all amounts each of which is the amount that (a) may be deducted under section 121 or 126 … and (b) can reasonably be considered to be in respect of an amount included in computing the [split income]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // ONLY THREE CREDITS SURVIVE against the split-income tax: the disability
    // amount (C) and the dividend and foreign tax credits attributable to the
    // split income itself (D). Every other credit — basic personal, spousal,
    // medical, donations, tuition — is barred from reducing it, which is what
    // "notwithstanding any other provision of this Act" is doing.
    //
    // Element B is nil here; see the file header for why and in which
    // direction that errs.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule("ca.federal.tax_on_split_income"),
        right: {
          kind: "add",
          args: [
            // C — s. 118.3 is an AMOUNT in the Part B ladder, so the credit it
            // yields is the amount at the appropriate percentage.
            {
              kind: "mulRate",
              base: rule("ca.federal.disability_amount"),
              rate: { num: "145", den: "1000" },
              round: "half-up",
            },
            fact("creditsAttributableToSplitIncome"),
          ],
        },
      },
    },
  },
];
