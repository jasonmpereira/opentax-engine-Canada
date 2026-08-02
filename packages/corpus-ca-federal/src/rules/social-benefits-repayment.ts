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

import type { Expr, Rule } from "@invaro/opentax-core";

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
    id: "ca.federal.social_benefits_repayment",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Social benefits repayment (line 23500)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 60(w); CRA form 5006-R (2025) Step 3, line 23500",
      section: "para. 60(w)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-60.html",
      excerpt:
        "There may be deducted in computing a taxpayer's income for a taxation year such of the following amounts as are applicable … (w) the amount of the taxpayer's tax payable under Part I.2 for the year",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The deduction that takes line 23400 down to line 23600.
    //
    // THE GUARD IS LOAD-BEARING, NOT DEFENSIVE. `if` evaluates only the taken
    // branch, so a filer with no Old Age Security never resolves
    // `oas_recovery_tax`. Without it, `net_income` would inherit that rule's
    // `effectiveTo: "2026-01-01"` and begin refusing for TY2026 for EVERYONE,
    // including filers with no OAS at all — an over-refusal that would look
    // exactly like the deliberate TY2026 refusal and be very hard to spot.
    // Same lazy-dispatch idiom as `byProvince` in rules/cwb.ts.
    //
    // KNOWN GAP: line 23500 is a SUM. Its other limb is the Employment
    // Insurance benefit repayment (para. 60(v.1)), triggered when line 23400
    // exceeds $82,125. The `eiBenefits` fact exists but no rule models the
    // repayment, so for an affected filer this deduction is understated and
    // net income correspondingly overstated — the same class of defect this
    // rule fixes for OAS. It is left as a silent gap rather than a refusal
    // because converting currently-answerable EI returns into refusals is a
    // policy call for Jason, not a drive-by. Recorded in index.ts.
    formula: {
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
  },
];
