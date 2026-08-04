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

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });

export const taxableIncomeRules: Rule[] = [
  {
    id: "ca.federal.net_income_before_adjustments",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Net income before adjustments (line 23400)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 3(c); CRA form 5006-R (2025) Step 3",
      section: "paras. 3(c), 3(d)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-3.html",
      excerpt:
        "…(c) determine the amount, if any, by which the total determined under paragraph (a) plus the amount determined under paragraph (b) exceeds the total of the deductions permitted by Subdivision E … (d) determine the amount, if any, by which the amount determined under paragraph (c) exceeds the total of all amounts each of which is the taxpayer's loss for the year from an office, employment, business or property or the taxpayer's allowable business investment loss for the year…",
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
    // PARAGRAPH (d) LANDED 2026-08-03, and with it the loss chain.
    //
    // s. 3 is deliberately one-directional: para. (a) totals only the sources
    // that PRODUCED income, and para. (d) then subtracts "the total of all
    // amounts each of which is the taxpayer's loss for the year from an
    // office, employment, business or property or the taxpayer's allowable
    // business investment loss for the year". That is why every income fact
    // in this catalogue carries min 0 — a loss is not negative income, it is
    // a separate subtraction one step later.
    //
    // Until this landed, a filer whose business lost money in the year could
    // not be modelled at all: the loss had nowhere to go and the income facts
    // refused to hold it.
    //
    // The ABIL limb of para. (d) is NOT added here. CRA gives it effect as a
    // Step 3 deduction at line 21700, inside total_deductions, so adding it
    // again would double-count it. The fact's own description says so.
    //
    // "the amount, if any, by which" — nil, never negative, which paras. (e)
    // and (f) then confirm: income is the para. (d) amount where one is
    // determined, and deemed nil otherwise.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "max0",
          arg: {
            kind: "sub",
            left: rule("ca.federal.total_income"),
            right: rule("ca.federal.total_deductions"),
          },
        },
        right: fact("currentYearLossesFromOfficeEmploymentBusinessOrProperty"),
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
        // Line 25000, the other side of line 14700. s. 110(1)(f) deducts
        // workers' compensation, social assistance and net federal
        // supplements in computing TAXABLE income, having included them in
        // total income — so they raise net income and nothing else.
        //
        // STATED EXCEPTION: where a filer reports net federal supplements AND
        // the Federal Worksheet's line 9 exceeds $93,454, CRA reduces this
        // deduction. That combination is close to impossible — the GIS is
        // itself income-tested far below that figure — and the corpus takes
        // the full deduction, which UNDERSTATES taxable income in that one
        // case.
        rule("ca.federal.other_payments"),
        // Division C lines with no computation of their own. Limited
        // partnership losses (25100), northern residents (25500), the
        // specify-your-own additional deductions (25600) and the s. 110.61
        // employee-ownership-trust capital gains deduction (25395) all reduce
        // TAXABLE income rather than net income, which is why they sit here
        // and not in total_deductions.
        { kind: "fact", factId: "limitedPartnershipLossesOtherYears" },
        { kind: "fact", factId: "northernResidentsDeduction" },
        { kind: "fact", factId: "additionalDeductions" },
        { kind: "fact", factId: "capitalGainsDeductionQualifyingTransfers" },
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

/**
 * "Adjusted income" as ITA s. 122.6 defines it — net income with the amounts
 * that definition strips out removed again.
 *
 * This is the base for EVERY income-tested benefit in the corpus: the Canada
 * Child Benefit (s. 122.6), the GST/HST credit (s. 122.5(1) adopts the same
 * definition), the Canada Workers Benefit (s. 122.7(1)'s "adjusted net
 * income") and the provincial low-income tax reductions, all of which used
 * line 23600 directly before 2026-08-03.
 *
 * Of the items s. 122.6 excludes, TWO are now modelled: the universal child
 * care benefit under s. 56(6) and RDSP income under para. 56(1)(q.1). Both are
 * taxable and enter total income, and both come back out here — so they raise
 * tax without reducing a benefit, which is exactly what the Act intends and
 * the opposite of what a single "net income" figure would do.
 *
 * STILL NOT MODELLED, and unchanged: the s. 79 surrender gains, the
 * ss. 40(3.21) gain, and the paras. 20(1)(ww) / 60(y) / 60(z) deductions.
 * None is expressible in this fact catalogue.
 */
export const adjustedIncomeRules: Rule[] = [
  {
    id: "ca.federal.adjusted_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Adjusted income (s. 122.6)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.6",
      section: "s. 122.6 “adjusted income”",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.6.html",
      excerpt:
        "adjusted income, of an individual for a taxation year, means the total of all amounts each of which would be the income for the year of the individual or of the person who was the individual's cohabiting spouse or common-law partner at the end of the year if in computing that income no amount were (a) included (i) under paragraph 56(1)(q.1) or subsection 56(6), (ii) in respect of any gain from a disposition of property to which section 79 applies, or (iii) in respect of a gain described in subsection 40(3.21), or (b) deductible under paragraph 20(1)(ww) or 60(y) or (z)",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The INDIVIDUAL's limb only. s. 122.6 totals the individual and their
    // cohabiting partner, but each benefit picks its own partner test — the
    // CCB at the beginning of the benefit month, the GST credit up to sixteen
    // months later, the CWB by "eligible spouse" — so the family aggregation
    // stays in each benefit's own rule and this supplies the per-person base.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule("ca.federal.net_income"),
        right: { kind: "add", args: [{ kind: "fact", factId: "uccbIncome" }, { kind: "fact", factId: "rdspIncome" }] },
      },
    },
  },
  {
    id: "ca.federal.adjusted_income_for_benefits",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Adjusted income including split income added back (s. 122.6)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.6, para. 20(1)(ww)",
      section: "s. 122.6 “adjusted income”, para. (b)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.6.html",
      excerpt:
        "adjusted income … means the total of all amounts each of which would be the income for the year of the individual … if in computing that income no amount were … (b) deductible under paragraph 20(1)(ww) or 60(y) or (z)",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // SPLIT INCOME IS ADDED BACK FOR BENEFIT PURPOSES. Para. 20(1)(ww) takes
    // it out of income — which is why it never reaches taxable income and is
    // taxed only by s. 120.4(2) — but s. 122.6 paragraph (b) says to compute
    // adjusted income as though that deduction had not been made. So a filer
    // with split income pays 33% on it AND has it counted against the CCB, the
    // GST/HST credit and the CWB.
    //
    // Without this, modelling TOSI would have OVERSTATED every income-tested
    // benefit for exactly the filers it applies to.
    //
    // Still absent from this definition: the s. 79 surrender gains, the
    // ss. 40(3.21) gain and the paras. 60(y) and 60(z) repayments.
    formula: {
      kind: "add",
      args: [rule("ca.federal.adjusted_income"), { kind: "fact", factId: "splitIncome" }],
    },
  },
];
