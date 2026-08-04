/**
 * Charitable donations credit — ITA s. 118.1(3), T1 line 34900 via Schedule 9.
 *
 * Three tiers, and the middle one is the subtle part:
 *   appropriate percentage (14.5% for 2025) on the first $200 of gifts
 *   33%  on the portion of gifts that corresponds to income taxed in the top
 *        bracket — specifically the LESSER of (gifts over $200) and (income
 *        over the top-bracket threshold, $253,414 for 2025)
 *   29%  on whatever remains
 *
 * The 33% tier is capped by income, not just by donation size: a taxpayer
 * earning $150,000 who gives $100,000 gets no 33% tier at all, because none
 * of their income sits in the top bracket. Treating the 33% rate as applying
 * to all gifts above $200 would over-state the credit substantially, so the
 * income cap is modelled explicitly.
 *
 * The credit is computed on TOTAL GIFTS, which s. 118.1(1) caps at the lesser
 * of income and 0.75A + 0.25(B + C + D - E). The Act never says "75%"; CRA's
 * Schedule 9 line 6 does. See ca.federal.donations_annual_limit below.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });
const c = (dollars: number): string => String(BigInt(dollars) * 100n);

const FIRST_TIER = c(200);
const TOP_BRACKET = c(253414); // first dollar amount, para. 117(2)(e), TY2025

export const donationRules: Rule[] = [
  {
    id: "ca.federal.donations_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Charitable donations and gifts credit (line 34900)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.1(3)",
      section: "s. 118.1(3)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.1.html",
      excerpt:
        "For the purpose of computing the tax payable under this Part by an individual for a taxation year, there may be deducted such amount as the individual claims not exceeding the amount determined by the formula A × B + C × D + E × F where A is the appropriate percentage for the year; B is the lesser of $200 and the individual's total gifts for the year; C is the highest individual percentage for the year; D is … (b) in any other case, the lesser of (i) the amount, if any, by which the individual's total gifts for the year exceeds $200, and (ii) the amount, if any, by which the individual's amount taxable for the year for the purposes of subsection 117(2) exceeds the first dollar amount for the year referred to in paragraph 117(2)(e); E is 29%; and F is the amount, if any, by which the individual's total gifts for the year exceeds the total of $200 and the amount determined for D.",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      firstTier: { value: FIRST_TIER, type: "money" },
      topBracket: { value: TOP_BRACKET, type: "money" }, // CRA 5000-S9 line 18
    },
    formula: {
      kind: "add",
      args: [
        // A x B — appropriate percentage on the first $200
        {
          kind: "mulRate",
          base: {
            kind: "min",
            args: [{ kind: "param", name: "firstTier" }, rule("ca.federal.total_gifts")],
          },
          rate: { num: "145", den: "1000" },
          round: "half-up",
        },
        // C x D — 33% on gifts over $200, capped by income in the top bracket
        {
          kind: "mulRate",
          base: {
            kind: "min",
            args: [
              {
                kind: "max0",
                arg: {
                  kind: "sub",
                  left: rule("ca.federal.total_gifts"),
                  right: { kind: "param", name: "firstTier" },
                },
              },
              {
                kind: "max0",
                arg: {
                  kind: "sub",
                  left: rule("ca.federal.taxable_income"),
                  right: { kind: "param", name: "topBracket" },
                },
              },
            ],
          },
          rate: { num: "33", den: "100" },
          round: "half-up",
        },
        // E x F — 29% on the remainder
        {
          kind: "mulRate",
          base: {
            kind: "max0",
            arg: {
              kind: "sub",
              left: {
                kind: "max0",
                arg: {
                  kind: "sub",
                  left: rule("ca.federal.total_gifts"),
                  right: { kind: "param", name: "firstTier" },
                },
              },
              right: {
                kind: "min",
                args: [
                  {
                    kind: "max0",
                    arg: {
                      kind: "sub",
                      left: rule("ca.federal.total_gifts"),
                      right: { kind: "param", name: "firstTier" },
                    },
                  },
                  {
                    kind: "max0",
                    arg: {
                      kind: "sub",
                      left: rule("ca.federal.taxable_income"),
                      right: { kind: "param", name: "topBracket" },
                    },
                  },
                ],
              },
            },
          },
          rate: { num: "29", den: "100" },
          round: "half-up",
        },
      ],
    },
  },
  {
    id: "ca.federal.donations_annual_limit",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Annual limit on total gifts (s. 118.1(1); Schedule 9 line 8)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.1(1) 'total gifts'",
      section: "s. 118.1(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.1.html",
      excerpt:
        "total gifts of an individual for a taxation year means the total of (a) the least of (i) the individual's total charitable gifts for the year, (ii) the individual's income for the year where the individual dies in the year or in the following taxation year, and (iii) in any other case, the lesser of the individual's income for the year and the amount determined by the formula 0.75A + 0.25 (B + C + D − E) where A is the individual's income for the year, B is the total of all amounts, each of which is that proportion of the individual's taxable capital gain for the taxation year in respect of a gift made by the individual in the taxation year … C is the total of all amounts each of which is a taxable capital gain of the individual for the year, because of subsection 40(1.01) … D is the total of all amounts each of which is determined in respect of the individual's depreciable property of a prescribed class…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The famous "75% of net income" limit is nowhere stated as 75% in the
    // Act — s. 118.1(1) expresses it as 0.75A + 0.25(B + C + D − E), and a
    // search of the whole ITA for "75%" finds twenty-three occurrences, none
    // about gifts. CRA's Schedule 9 is the readable form of the same rule:
    // line 6 is "net income x 75%", line 7 is 25% of gifts of capital
    // property, and line 8 adds them.
    //
    // B, C, D and E all concern GIFTS OF CAPITAL PROPERTY — donated
    // securities, donated depreciable property and s. 40(1.01) reserves. No
    // fact expresses a gift in kind, so all four are nil and the limit reduces
    // to the lesser of income and 75% of income. A filer who donated
    // appreciated property in kind would be entitled to a HIGHER limit than
    // this computes, so the effect of the gap is to understate the allowable
    // claim, never to overstate it.
    //
    // Element (a)(ii), the full-income limit in the year of death, has no fact
    // and does not apply. The five-year carryforward of an excess is likewise
    // unmodelled — the corpus sees only current-year donations.
    formula: {
      kind: "min",
      args: [
        { kind: "max0", arg: rule("ca.federal.net_income") },
        {
          kind: "mulRate",
          base: { kind: "max0", arg: rule("ca.federal.net_income") },
          rate: { num: "75", den: "100" },
          round: "half-up",
        },
      ],
    },
  },
  {
    id: "ca.federal.total_gifts",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Total gifts, after the annual limit (Schedule 9 line 13)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.1(1) 'total gifts'",
      section: "s. 118.1(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.1.html",
      excerpt:
        "total gifts of an individual for a taxation year means the total of (a) the least of (i) the individual's total charitable gifts for the year … and (iii) in any other case, the lesser of the individual's income for the year and the amount determined by the formula 0.75A + 0.25 (B + C + D − E)…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // This is what the s. 118.1(3) credit is computed on. Until 2026-08-01 the
    // corpus REFUSED whenever donations exceeded the limit; the limit is
    // ordinary arithmetic once read out of s. 118.1(1), so it now binds
    // instead. The excess is simply not creditable this year — it carries
    // forward five years, which remains unmodelled and is recorded as such.
    formula: {
      kind: "min",
      args: [fact("charitableDonations"), rule("ca.federal.donations_annual_limit")],
    },
  },
];
