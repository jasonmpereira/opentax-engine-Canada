/**
 * Old Age Security recovery tax — ITA Part I.2, s. 180.2. T1 line 23500
 * (deduction in computing net income) and line 42200 (the tax itself).
 *
 * Commonly called the "OAS clawback". s. 180.2(2) levies it as A(1 − B) where
 * A is the LESSER of:
 *   (a) the OAS pension, supplement and allowance included in income, and
 *   (b) 15% of the amount by which adjusted income exceeds the base amount
 *       — $50,000 on the face of the section, indexed under s. 117.1 to
 *       $93,454 for 2025 (CRA Federal Worksheet 5000-D1, line 23500, step 16).
 *
 * B is a proration for part-year residents and non-residents. This corpus
 * models resident, full-year filers only, so B is nil; the guard below refuses
 * rather than silently assuming full-year residence for anyone the corpus
 * cannot confirm — except that no fact currently expresses part-year
 * residence, so every return here is treated as full-year. That assumption is
 * recorded rather than hidden.
 *
 * ── s. 60(w) IS NOW MODELLED (2026-08-01) ──
 * The deduction for "the amount of the taxpayer's tax payable under Part I.2
 * for the year" was missing entirely, so net income was OVERSTATED for every
 * filer whose OAS was clawed back. It now lives at
 * `ca.federal.social_benefits_repayment` (line 23500) below.
 *
 * Two independent authorities put the clawback's own base at line 23400, one
 * step EARLIER than net income, which is what makes this non-circular:
 *   s. 180.2(1)  "adjusted income" is income computed with no amount
 *                "deductible under paragraph 20(1)(ww) or 60(w), (y) or (z)"
 *   5006-R p. 4  the line 23500 chart applies when "the amount on line 23400
 *                is more than $93,454"
 * So this rule reads `net_income_before_adjustments`, and the dependency runs
 * one way: 23400 -> 23500 -> 23600.
 *
 * s. 180.2(1) also excludes paras. 60(y), 60(z) and 20(1)(ww) — the UCCB and
 * RDSP repayments — from adjusted income. None is modelled and no fact
 * expresses any of them, so line 23400 is an exact proxy for adjusted income
 * on every return this corpus can express.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });

const c = (dollars: number): string => String(BigInt(dollars) * 100n);

export const socialBenefitsRepaymentRules: Rule[] = [
  {
    id: "ca.federal.oas_recovery_tax",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Old Age Security recovery tax (line 42200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 180.2(2)",
      section: "s. 180.2(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-180.2.html",
      excerpt:
        "Every individual shall pay a tax under this Part for each taxation year equal to the amount determined by the formula A(1 − B) where A is the lesser of (a) the amount, if any, by which (i) the total of all amounts each of which is the amount of any pension, supplement or spouse's or common-law partner's allowance under the Old Age Security Act included in computing the individual's income under Part I for the year exceeds (ii) the amount of any deduction allowed under subparagraph 60(n)(i)…, and (b) 15% of the amount, if any, by which the individual's adjusted income for the year exceeds $50,000; and B is the rate of tax payable…",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // The $50,000 on the face of s. 180.2(2)(b), indexed to TY2025.
      baseAmount: { value: c(93454), type: "money" },
    },
    // A = lesser of (OAS received) and (15% of income over the base amount).
    // B = 0: full-year resident filers only, per the file header.
    formula: {
      kind: "min",
      args: [
        fact("oasBenefits"),
        {
          kind: "mulRate",
          base: {
            kind: "max0",
            arg: {
              kind: "sub",
              // Line 23400, NOT line 23600. Reading net income would be
              // circular once para. 60(w) is modelled — net income is reduced
              // by this very tax. The Act breaks its own cycle: s. 180.2(1)
              // defines "adjusted income" as income computed with no amount
              // "deductible under paragraph 20(1)(ww) or 60(w), (y) or (z)".
              // CRA's return says the same thing operationally — the line
              // 23500 chart is triggered when "the amount on line 23400 is
              // more than $93,454".
              left: rule("ca.federal.net_income_before_adjustments"),
              right: { kind: "param", name: "baseAmount" },
            },
          },
          rate: { num: "15", den: "100" },
          round: "half-up",
        },
      ],
    },
  },
  {
    id: "ca.federal.ei_benefit_repayment",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Employment Insurance benefit repayment (EI Act s. 145)",
    citation: {
      source:
        "Employment Insurance Act, S.C. 1996, c. 23, s. 145; deductible under Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 60(v.1)",
      section: "EI Act s. 145(1), (2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/E-5.6/section-145.html",
      excerpt:
        "If a claimant's income for a taxation year exceeds 1.25 times the maximum yearly insurable earnings, the claimant shall repay to the Receiver General 30% of the lesser of (a) the total benefits, other than special benefits and benefits under Part VII.1, paid to the claimant in the taxation year, and (b) the amount by which the claimant's income for the taxation year exceeds 1.25 times the maximum yearly insurable earnings. … (2) Subsection (1) does not apply in respect of a claimant who was paid regular benefits for less than one week in the ten years before the taxation year referred to in that subsection.",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // 1.25 x the maximum yearly insurable earnings. NOT an independent
      // constant: the MIE is $65,700 for 2025 (T4127 Table 8.28, pinned in
      // docs/parameters/cpp-ei-t4127.json), and 1.25 x 65,700 = 82,125 —
      // exactly the figure CRA prints on 5006-R p. 4. A TY2026 version must
      // recompute from the 2026 MIE ($68,900 -> $86,125), never index this.
      threshold: { value: c(82125), type: "money" },
    },
    // This REFUSED until 2026-08-01, for want of two facts rather than for any
    // uncertainty about the law. Both are now asked.
    //
    // SPECIAL BENEFITS ARE EXCLUDED. s. 145(1)(a) takes "the total benefits,
    // other than special benefits and benefits under Part VII.1" — so
    // sickness, maternity, parental and compassionate-care benefits are not in
    // the base at all. A claimant whose EI was entirely parental benefits
    // repays NOTHING however high their income, which is the opposite of what
    // a naive reading of the threshold would produce.
    //
    // s. 145(2) EXEMPTS A FIRST-TIME CLAIMANT outright: someone paid regular
    // benefits for less than one week in the prior ten years repays nothing.
    // That is a complete carve-out, not a reduction.
    //
    // Income is measured on line 23400, consistent with the OAS limb and with
    // CRA's own trigger on 5006-R p. 4.
    formula: {
      kind: "if",
      cond: {
        kind: "or",
        args: [
          { kind: "cmp", op: "le", left: fact("eiBenefits"), right: { kind: "money", cents: "0" } },
          { kind: "not", arg: fact("paidRegularEiBenefitsInPriorTenYears") },
        ],
      },
      then: { kind: "money", cents: "0" },
      else: {
        kind: "mulRate",
        base: {
          kind: "min",
          args: [
            // (a) benefits paid, LESS special benefits
            {
              kind: "max0",
              arg: {
                kind: "sub",
                left: fact("eiBenefits"),
                right: fact("eiSpecialBenefits"),
              },
            },
            // (b) income over 1.25 x the maximum insurable earnings
            {
              kind: "max0",
              arg: {
                kind: "sub",
                left: rule("ca.federal.net_income_before_adjustments"),
                right: { kind: "param", name: "threshold" },
              },
            },
          ],
        },
        rate: { num: "30", den: "100" },
        round: "half-up",
      },
    },
  },
  {
    id: "ca.federal.social_benefits_repayment",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Social benefits repayment (line 23500, and line 42200)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), paras. 60(v.1), 60(w); CRA form 5006-R (2025) Step 3, line 23500",
      section: "paras. 60(v.1), 60(w)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-60.html",
      excerpt:
        "There may be deducted in computing a taxpayer's income for a taxation year such of the following amounts as are applicable … (v.1) any benefit repayment payable by the taxpayer under Part VII of the Employment Insurance Act … (w) the amount of the taxpayer's tax payable under Part I.2 for the year",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // LINE 23500 IS A SUM OF TWO LIMBS, and CRA's own chart says so: it is
    // completed if EITHER "you entered an amount for EI and other benefits on
    // line 11900 and the amount on line 23400 is more than $82,125" OR "you
    // entered an amount for OAS pension on line 11300 … and the amount on line
    // 23400 is more than $93,454" (5006-R p. 4). The same total is carried to
    // line 42200 in Step 6.
    //
    // The EI limb REFUSED until 2026-08-01 and now computes. Both limbs are
    // guarded so that a filer with neither benefit resolves neither rule —
    // which also keeps `net_income` free of their year bounds. Same lazy
    // dispatch idiom as `byProvince` in rules/cwb.ts.
    formula: {
      kind: "add",
      args: [
        {
          kind: "if",
          cond: {
            kind: "cmp",
            op: "le",
            left: fact("oasBenefits"),
            right: { kind: "money", cents: "0" },
          },
          then: { kind: "money", cents: "0" },
          else: rule("ca.federal.oas_recovery_tax"),
        },
        {
          kind: "if",
          cond: {
            kind: "cmp",
            op: "le",
            left: fact("eiBenefits"),
            right: { kind: "money", cents: "0" },
          },
          then: { kind: "money", cents: "0" },
          else: rule("ca.federal.ei_benefit_repayment"),
        },
      ],
    },
  },
];
