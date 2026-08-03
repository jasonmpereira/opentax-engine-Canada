/**
 * Net income (T1 line 23600) and taxable income (line 26000) — ITA ss. 3(c),
 * 3(d) and Division C.
 *
 * s. 3 is an ordering provision. Net income is the paragraph (c) figure: the
 * total of the (a) sources plus the (b) taxable-capital-gains amount, less the
 * Subdivision E deductions. Taxable income is then net income less the
 * Division C deductions (s. 2(2)).
 *
 * Both subtractions floor at zero. That is not a convenience: s. 3(c) and (d)
 * are each written as "the amount, if any, by which X exceeds Y", which yields
 * nil rather than a negative when Y is the larger. Losses are carried under
 * their own provisions (s. 111), which this corpus does not model.
 *
 * DIVISION C is empty in v1. Nothing in the current fact catalogue feeds it,
 * so taxable income equals net income for every return this corpus can
 * currently answer. The deferred Division C amounts — the s. 110.6 capital
 * gains exemption, s. 110(1)(d) stock option deduction, s. 111 loss
 * carryovers, s. 110(1)(f) exempt income — are recorded as a refusing rule so
 * the omission is visible rather than implied by silence.
 */

import type { Expr, Rule } from "@invaro/opentax-core";

const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });

export const taxableIncomeRules: Rule[] = [
  {
    id: "ca.federal.net_income_before_adjustments",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Net income before adjustments (line 23400)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 3(c); CRA form 5006-R (2025) Step 3",
      section: "s. 3(c)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-3.html",
      excerpt:
        "…(c) determine the amount, if any, by which the total determined under paragraph (a) plus the amount determined under paragraph (b) exceeds the total of the deductions permitted by Subdivision E in computing the taxpayer's income for the year (except to the extent that those deductions, if any, have been taken into account in determining the total referred to in paragraph (a)…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Total income (line 15000) less total deductions (line 23300). This was
    // `net_income` itself until 2026-08-01; net income is now the two-step
    // figure CRA's return actually computes, and this is its first step.
    //
    // It exists as a NAMED line because two provisions measure on it rather
    // than on line 23600: s. 180.2 (via the "adjusted income" definition) and
    // s. 63(2). CRA's own form confirms the first — the line 23500 chart is
    // triggered when "the amount on line 23400 is more than $93,454", not
    // line 23600.
    //
    // "the amount, if any, by which … exceeds …" — nil, never negative.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule("ca.federal.total_income"),
        right: rule("ca.federal.total_deductions"),
      },
    },
  },
  {
    id: "ca.federal.net_income",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Net income (line 23600)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 3(c), 60(w); CRA form 5006-R (2025) Step 3",
      section: "s. 3(c); para. 60(w)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-60.html",
      excerpt:
        "There may be deducted in computing a taxpayer's income for a taxation year such of the following amounts as are applicable … (w) the amount of the taxpayer's tax payable under Part I.2 for the year",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Line 23600 = line 23400 − line 23500. The para. 60(w) deduction for the
    // Part I.2 tax was MISSING entirely until 2026-08-01, so net income — and
    // therefore taxable income, the medical floor, the BPA and age phase-outs,
    // the donations limit and the CWB — were all overstated for any filer
    // whose Old Age Security was clawed back.
    //
    // 5006-R (2025) page 4 is explicit: line 53 is "Add lines 35 to 52" giving
    // 23300, line 54 is 23400 "Net income before adjustments", line 55 is
    // 23500 "Social benefits repayment", and line 56 is 23600 "Line 54 minus
    // line 55". The repayment sits OUTSIDE line 23300, which is why it is
    // subtracted here rather than folded into `total_deductions`.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule("ca.federal.net_income_before_adjustments"),
        right: rule("ca.federal.social_benefits_repayment"),
      },
    },
  },
  {
    id: "ca.federal.division_c_deductions",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Division C deductions — none modelled in v1",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), Division C, ss. 110–114.2",
      section: "Division C",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-110.html",
      excerpt:
        "For the purpose of computing the taxable income of a taxpayer for a taxation year, there may be deducted such of the following amounts as are applicable…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // No longer zero. Net capital losses of other years (s. 111(1)(b)) landed
    // 2026-08-01 and are a Division C deduction — they reduce TAXABLE income,
    // not net income, which is why they belong here and not in
    // `total_deductions`.
    //
    // Now carries the s. 111(1)(b) net capital loss carryforward, the
    // s. 111(1)(a) non-capital loss carryforward and the s. 110.6 capital
    // gains deduction. Still absent: the s. 110(1)(d) security options
    // deduction and the s. 110.7 northern residents deduction.
    formula: {
      kind: "add",
      args: [
        rule("ca.federal.net_capital_losses"),
        rule("ca.federal.non_capital_losses_other_years"),
        rule("ca.federal.capital_gains_deduction"),
      ],
    },
  },
  {
    id: "ca.federal.taxable_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Taxable income (line 26000)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 2(2)",
      section: "s. 2(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-2.html",
      excerpt:
        "The taxable income of a taxpayer for a taxation year is the taxpayer's income for the year plus the additions and minus the deductions permitted by Division C.",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule("ca.federal.net_income"),
        right: rule("ca.federal.division_c_deductions"),
      },
    },
  },
];
