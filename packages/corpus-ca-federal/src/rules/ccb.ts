/**
 * Canada Child Benefit — ITA ss. 122.6, 122.61. Paid monthly, outside the
 * return. Includes the Child Disability Benefit, which s. 122.61(1) folds into
 * the same formula rather than treating as a separate programme.
 *
 * ── THE BENEFIT YEAR IS NOT THE TAX YEAR, AND THIS IS THE EASY ERROR ──
 * CCB amounts are indexed each 1 July, so CRA's indexation page keys them by
 * BENEFIT year. Its column "2026" is the benefit year July 2026 to June 2027,
 * whose base taxation year is 2025. A TY2025 return therefore drives the 2026
 * COLUMN, not the 2025 one. Reading the column that matches the tax year would
 * apply amounts one indexation step stale, against the taxpayer.
 *
 * `asOf` stays the tax year, per Jason's design decision — the benefit year is
 * a consequence of it, not a second input.
 *
 * ── WHY THE DOLLAR AMOUNTS ARE NOT FROM THE STATUTE ──
 * s. 122.61(1) writes $6,400, $5,400, $30,000, $65,000 and $2,730. Those are
 * 2016-BASE figures. s. 122.61(5) indexes every dollar amount in the
 * subsection for base taxation years after 2016, using its own CPI formula
 * over the 12 months ended 30 September of the base year — deliberately NOT
 * s. 117.1, and offset a year from it. Encoding the statutory figures as
 * current would understate the benefit by roughly a quarter.
 *
 * So: the PERCENTAGES below come from the pinned consolidation, and the DOLLAR
 * amounts from CRA's indexation page, pinned in
 * docs/parameters/ccb-gstc-benefit-years.json. That split is stated on each
 * parameter.
 *
 * ── THE PARAMETERS SELF-VALIDATE ──
 * CRA prints a "base phase out amount" per child count — the fixed dollar
 * component applying above the second threshold. It is redundant: it must
 * equal the first-tier rate times the gap between the thresholds. All four
 * reconcile for the 2026 benefit year (7% / 13.5% / 19% / 23% of $44,610 give
 * $3,122.70, $6,022.35, $8,475.90 and $10,260.30 against printed $3,123,
 * $6,022, $8,476 and $10,260). test/ccb.test.ts enforces it.
 *
 * ── SCOPE ──
 * s. 122.63 lets the Minister replace element E by agreement with a province,
 * subject to an 85% floor per dependant. Same shape as the s. 122.71 CWB power
 * and the same conclusion: an agreement is not a statutory instrument, so no
 * consolidation will ever carry substituted amounts. No province currently has
 * one in force for the CCB, and this rule uses the federal amounts.
 *
 * The s. 122.6 "eligible individual" test — residency, immigration status, and
 * being the parent who primarily fulfils the responsibility for care and
 * upbringing, with the ITR 6301/6302 presumption and factors — is ATTESTED.
 * None of it is testable from a fact catalogue.
 */

import type { Expr, RateLit, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });
const c = (dollars: number): string => String(BigInt(dollars) * 100n);

const CITE = {
  source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 122.6, 122.61",
  section: "s. 122.61(1)",
  url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.61.html",
};

/** Total qualified dependants across both age bands. */
const TOTAL_CHILDREN: Expr = {
  kind: "add",
  args: [fact("numCcbChildrenUnder6"), fact("numCcbChildren6to17")],
};

const countIs = (n: number): Expr => ({
  kind: "cmp",
  op: "eq",
  left: TOTAL_CHILDREN,
  right: { kind: "int", value: String(n) },
});

const at = (base: Expr, rate: RateLit): Expr => ({
  kind: "mulRate",
  base,
  rate,
  round: "half-up",
});

/** Select by child count: 1, 2, 3, or 4-or-more. */
function byCount(one: Expr, two: Expr, three: Expr, four: Expr): Expr {
  return {
    kind: "if",
    cond: countIs(1),
    then: one,
    else: {
      kind: "if",
      cond: countIs(2),
      then: two,
      else: { kind: "if", cond: countIs(3), then: three, else: four },
    },
  };
}

export const ccbRules: Rule[] = [
  {
    id: "ca.federal.ccb_adjusted_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Adjusted income for the CCB (s. 122.6)",
    citation: {
      ...CITE,
      section: "s. 122.6",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.6.html",
      excerpt:
        "adjusted income, of an individual for a taxation year, means the total of all amounts each of which would be the income for the year of the individual or of the person who was the individual's cohabiting spouse or common-law partner at the end of the year if in computing that income no amount were (a) included (i) under paragraph 56(1)(q.1) or subsection 56(6), (ii) in respect of any gain from a disposition of property to which section 79 applies, or (iii) in respect of a gain described in subsection 40(3.21), or (b) deductible under paragraph 20(1)(ww) or 60(y) or (z).",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // NOT the same as the GST credit's adjusted income, though the adjustment
    // list is identical. s. 122.6 takes the cohabiting spouse AT THE END OF THE
    // TAXATION YEAR; s. 122.5(1) takes the qualified relation at the beginning
    // of the specified month, up to sixteen months later. A couple that
    // separates in between gets different bases for the two benefits from the
    // same return, which is why these are two rules and not one.
    //
    // Same stated approximation as rules/cwb.ts: none of the four excluded
    // items is modelled or expressible, so net income is an exact proxy.
    formula: {
      kind: "add",
      args: [
        rule("ca.federal.adjusted_income_for_benefits"),
        {
          kind: "if",
          cond: {
            kind: "or",
            args: [
              { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "married" } },
              { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "common-law" } },
            ],
          },
          then: fact("spouseNetIncome"),
          else: money("0"),
        },
      ],
    },
  },
  {
    id: "ca.federal.ccb_base_benefit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada Child Benefit, element E (s. 122.61(1))",
    citation: {
      ...CITE,
      excerpt:
        "…E is the total of (a) the product obtained by multiplying $6,400 by the number of qualified dependants in respect of whom the person was an eligible individual at the beginning of the month and who have not attained the age of six years at the beginning of the month, and (b) the product obtained by multiplying $5,400 by the number of qualified dependants … other than those described in paragraph (a) … [2016-base amounts; s. 122.61(5) indexes them, and the benefit-year 2026 figures are $8,157 and $6,883]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // INDEXED amounts for benefit year July 2026 - June 2027, whose base
      // taxation year is 2025. From CRA's indexation page, pinned in
      // docs/parameters/ccb-gstc-benefit-years.json. The statute's own $6,400
      // and $5,400 are 2016-base and must never be used as current.
      maxUnder6: { value: c(8157), type: "money" },
      max6to17: { value: c(6883), type: "money" },
    },
    formula: {
      kind: "add",
      args: [
        { kind: "mulInt", base: { kind: "param", name: "maxUnder6" }, count: fact("numCcbChildrenUnder6") },
        { kind: "mulInt", base: { kind: "param", name: "max6to17" }, count: fact("numCcbChildren6to17") },
      ],
    },
  },
  {
    id: "ca.federal.ccb_reduction",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada Child Benefit reduction, element Q (s. 122.61(1))",
    citation: {
      ...CITE,
      excerpt:
        "…Q is (a) where the person's adjusted income for the year does not exceed $30,000, nil, (b) where the person's adjusted income for the year exceeds $30,000 but does not exceed $65,000, the amount determined by multiplying the amount by which the adjusted income exceeds $30,000 by (i) 7% where there is one qualified dependant, (ii) 13.5% where there are two, (iii) 19% where there are three, and (iv) 23% where there are four or more, and (c) where the adjusted income exceeds $65,000, the total of [the fixed amount] and the amount determined by multiplying the amount by which the adjusted income exceeds $65,000 by (i) 3.2% … (ii) 5.7% … (iii) 8% … (iv) 9.5% … [2016-base thresholds; the benefit-year 2026 figures are $38,237 and $82,847]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      phaseOutStart: { value: c(38237), type: "money" },
      secondThreshold: { value: c(82847), type: "money" },
      // The fixed component above the second threshold. REDUNDANT with the
      // first-tier rates and the two thresholds, which is what lets it be
      // checked — see the file header and test/ccb.test.ts.
      fixed1: { value: c(3123), type: "money" },
      fixed2: { value: c(6022), type: "money" },
      fixed3: { value: c(8476), type: "money" },
      fixed4: { value: c(10260), type: "money" },
    },
    // Two tiers. Below the first threshold: nil. Between them: a percentage of
    // the excess. Above the second: a fixed amount plus a lower percentage.
    formula: {
      kind: "if",
      // No children, no reduction — and no division by an empty count.
      cond: { kind: "cmp", op: "eq", left: TOTAL_CHILDREN, right: { kind: "int", value: "0" } },
      then: money("0"),
      else: {
        kind: "if",
        cond: {
          kind: "cmp",
          op: "le",
          left: rule("ca.federal.ccb_adjusted_income"),
          right: { kind: "param", name: "secondThreshold" },
        },
        // Tier 1: a percentage of income over the first threshold.
        then: (() => {
          const excess: Expr = {
            kind: "max0",
            arg: {
              kind: "sub",
              left: rule("ca.federal.ccb_adjusted_income"),
              right: { kind: "param", name: "phaseOutStart" },
            },
          };
          return byCount(
            at(excess, { num: "7", den: "100" }),
            at(excess, { num: "135", den: "1000" }),
            at(excess, { num: "19", den: "100" }),
            at(excess, { num: "23", den: "100" }),
          );
        })(),
        // Tier 2: the fixed amount plus a lower percentage of income over the
        // second threshold.
        else: (() => {
          const excess: Expr = {
            kind: "max0",
            arg: {
              kind: "sub",
              left: rule("ca.federal.ccb_adjusted_income"),
              right: { kind: "param", name: "secondThreshold" },
            },
          };
          const tier = (fixed: string, rate: RateLit): Expr => ({
            kind: "add",
            args: [{ kind: "param", name: fixed }, at(excess, rate)],
          });
          return byCount(
            tier("fixed1", { num: "32", den: "1000" }),
            tier("fixed2", { num: "57", den: "1000" }),
            tier("fixed3", { num: "8", den: "100" }),
            tier("fixed4", { num: "95", den: "1000" }),
          );
        })(),
      },
    },
  },
  {
    id: "ca.federal.child_disability_benefit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Child Disability Benefit, elements N and O (s. 122.61(1))",
    citation: {
      ...CITE,
      excerpt:
        "…N is the amount determined by the formula $2,730 times the number of qualified dependants in respect of whom an amount may be deducted under section 118.3 … and O is [the reduction] … [2016-base amount; the benefit-year 2026 figure is $3,480]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      maxPerChild: { value: c(3480), type: "money" },
      threshold: { value: c(82847), type: "money" },
    },
    // The CDB is not a separate programme — s. 122.61(1) computes it as M
    // inside the same annual formula. It phases out from the SAME second
    // threshold as the base benefit, at 3.2% for one child and 5.7% for two
    // or more.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "mulInt",
          base: { kind: "param", name: "maxPerChild" },
          count: fact("numCcbChildrenWithDisabilityCert"),
        },
        right: {
          kind: "if",
          cond: {
            kind: "cmp",
            op: "eq",
            left: fact("numCcbChildrenWithDisabilityCert"),
            right: { kind: "int", value: "0" },
          },
          then: money("0"),
          else: (() => {
            const excess: Expr = {
              kind: "max0",
              arg: {
                kind: "sub",
                left: rule("ca.federal.ccb_adjusted_income"),
                right: { kind: "param", name: "threshold" },
              },
            };
            return {
              kind: "if",
              cond: {
                kind: "cmp",
                op: "eq",
                left: fact("numCcbChildrenWithDisabilityCert"),
                right: { kind: "int", value: "1" },
              },
              then: at(excess, { num: "32", den: "1000" }),
              else: at(excess, { num: "57", den: "1000" }),
            };
          })(),
        },
      },
    },
  },
  {
    id: "ca.federal.ccb_annual",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada Child Benefit, annual entitlement (s. 122.61(1) A + M)",
    citation: {
      ...CITE,
      excerpt:
        "…the overpayment … is deemed to be the amount determined by the formula (A + M)/12 where A is the amount determined by the formula E − Q … and M is the amount determined by the formula N − O…",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [
        {
          kind: "max0",
          arg: {
            kind: "sub",
            left: rule("ca.federal.ccb_base_benefit"),
            right: rule("ca.federal.ccb_reduction"),
          },
        },
        rule("ca.federal.child_disability_benefit"),
      ],
    },
  },
  {
    id: "ca.federal.ccb",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada Child Benefit, monthly payment (s. 122.61(1), (1.1))",
    citation: {
      ...CITE,
      excerpt:
        "…is deemed to be an overpayment … arising during the particular month … equal to the amount determined by the formula (A + M)/12 … (1.1) Notwithstanding subsection (1), if an eligible individual is a shared-custody parent in respect of one or more qualified dependants at the beginning of a month, the overpayment … is deemed to be equal to the amount determined by the formula 1/2 x (A + B)…",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // ONE monthly payment. s. 122.61(1.1) halves it for a shared-custody
    // parent, on the same reading as the GST credit's s. 122.5(3.06).
    //
    // s. 122.61(2)'s $20 de-minimis rule — where the annual amount is under
    // $240 CRA may pay it as a single lump sum rather than monthly — changes
    // the PAYMENT SCHEDULE, not the entitlement, so it is not modelled here.
    formula: {
      kind: "if",
      cond: fact("isSharedCustodyParent"),
      then: { kind: "mulRate", base: rule("ca.federal.ccb_annual"), rate: { num: "1", den: "24" }, round: "half-up" },
      else: { kind: "mulRate", base: rule("ca.federal.ccb_annual"), rate: { num: "1", den: "12" }, round: "half-up" },
    },
  },
];
