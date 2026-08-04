/**
 * T1 Step 6 — Refund or balance owing, lines 43500 to 48500.
 *
 * THE WHOLE STEP WAS MISSING. The corpus computed net federal tax (line 42000)
 * and provincial tax (line 42800) and then stopped, so it could never answer
 * the question a filer actually asks. `incomeTaxDeducted` had been in the fact
 * catalogue with NOTHING consuming it, which is the tell: a fact nobody reads
 * is either wrong or waiting for the rule that reads it.
 *
 * The arithmetic is short but the ORDER of the two totals is the substance:
 *
 *   43500 Total payable  = net federal tax
 *                        + CPP payable on self-employment (42100)
 *                        + EI payable on self-employment  (42120)
 *                        + social benefits repayment      (42200)
 *                        + provincial or territorial tax  (42800)
 *
 *   48200 Total credits  = tax deducted at source         (43700)
 *                        + every refundable credit        (44000-47600)
 *                        + provincial credits, Form 479   (47900)
 *
 *   48400/48500          = 43500 − 48200, signed.
 *
 * WHY THE SOCIAL BENEFITS REPAYMENT APPEARS TWICE AND IS NOT DOUBLE-COUNTED.
 * Line 42200 adds it to tax payable here, while para. 60(w) already deducted
 * it in computing net income at line 23600. Those are different things — a
 * deduction against income and a Part I.2 tax — and CRA's return does both.
 * The corpus got this wrong once before in the other direction, by folding
 * line 42200 INTO line 42000; see the comment in rules/net-tax.ts.
 *
 * THE RESULT IS SIGNED, and that is the one place this corpus deliberately
 * allows a negative money value to be meaningful rather than flooring it. A
 * refund is a negative balance. `refund` and `balance_owing` split it into the
 * two non-negative lines the return actually has, so a caller can ask for
 * either without interpreting a sign.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });

const T1 = {
  source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 2, 156.1, 161; CRA form 5006-R (2025) Step 6",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package.html",
};

export const step6Rules: Rule[] = [
  {
    id: "ca.federal.cpp_payable_on_self_employment",
    version: 1,
    jurisdiction: "ca.federal",
    title: "CPP contributions payable on self-employment income (line 42100)",
    citation: {
      ...T1,
      section: "Canada Pension Plan, s. 10",
      excerpt:
        "CPP contributions payable on self-employment income and other earnings (complete Schedule 8 or Form RC381, whichever applies) [T1 line 42100]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // THE FULL CONTRIBUTION, both halves. A self-employed person pays the
    // employee and employer shares, which is why the return then gives half
    // the base back as a credit (line 31000) and the enhanced portion plus the
    // other half of the base as a deduction (line 22200). Those two already
    // exist; this is the payable side they were computed from.
    formula: {
      kind: "add",
      args: [rule("ca.federal.cpp_base_self_employment"), rule("ca.federal.cpp_enhanced_self_employment")],
    },
  },
  {
    id: "ca.federal.total_payable",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Total payable (line 43500)",
    citation: {
      ...T1,
      section: "s. 2(1); Step 6",
      excerpt: "Total payable. Add lines 143 to 147. [T1 line 43500 — net federal tax, CPP and EI payable on self-employment, the social benefits repayment, and provincial or territorial tax]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Line 42200 belongs HERE and not inside line 42000 — it is a Part I.2
    // tax reported as a sibling of net federal tax, not a component of it.
    // Its appearance here alongside the para. 60(w) deduction at line 23600 is
    // not double-counting: one is a deduction against income, the other is the
    // tax itself.
    //
    // Line 42800 dispatches on the province fact, so a Quebec return refuses
    // here rather than silently omitting provincial tax — which is the right
    // answer, since a Quebec filer's provincial tax is on a TP-1 this corpus
    // does not model.
    formula: {
      kind: "add",
      args: [
        rule("ca.federal.net_tax"), //                                   42000
        rule("ca.federal.cpp_payable_on_self_employment"), //            42100
        fact("eiPremiumsPayableOnSelfEmployment"), //                    42120
        rule("ca.federal.social_benefits_repayment"), //                 42200
        rule("ca.provincial_tax"), //                                    42800
      ],
    },
  },
  {
    id: "ca.federal.total_credits",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Total credits (line 48200)",
    citation: {
      ...T1,
      section: "Step 6",
      excerpt: "Total credits. Add lines 150 to 165. [T1 line 48200 — total income tax deducted, the refundable Quebec abatement, CPP and EI overpayments, and every refundable credit]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // `total_refundable_credits` already carries lines 44000 to 47600. What it
    // does NOT carry, and what this rule adds, is tax withheld at source
    // (43700) — the largest number on most returns and the reason a refund
    // exists at all — and the Form 479 provincial credits.
    formula: {
      kind: "add",
      args: [
        fact("incomeTaxDeducted"), //                                    43700
        rule("ca.federal.total_refundable_credits"), //            44000-47600
        fact("provincialForm479Credits"), //                             47900
      ],
    },
  },
  {
    id: "ca.federal.refund_or_balance_owing",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Refund or balance owing (line 48400 or 48500)",
    citation: {
      ...T1,
      section: "Step 6",
      excerpt:
        "Refund or balance owing. Line 149 minus line 166. If the amount is negative, enter it on line 48400 below. If the amount is positive, enter it on line 48500 below. [T1 lines 48400, 48500]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // SIGNED, deliberately, and the only rule in this corpus where a negative
    // money value is the answer rather than an error. Positive is owing,
    // negative is a refund — the return's own convention. Callers wanting an
    // unsigned figure use `refund` or `balance_owing` below.
    formula: {
      kind: "sub",
      left: rule("ca.federal.total_payable"),
      right: rule("ca.federal.total_credits"),
    },
  },
  {
    id: "ca.federal.refund",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Refund (line 48400)",
    citation: { ...T1, section: "Step 6", excerpt: "Refund [T1 line 48400]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Nil where tax is owing, which is what line 48400 holds on such a return.
    formula: { kind: "max0", arg: { kind: "sub", left: rule("ca.federal.total_credits"), right: rule("ca.federal.total_payable") } },
  },
  {
    id: "ca.federal.balance_owing",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Balance owing (line 48500)",
    citation: { ...T1, section: "Step 6", excerpt: "Balance owing. Your balance owing is due no later than April 30, 2026. [T1 line 48500]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: { kind: "max0", arg: rule("ca.federal.refund_or_balance_owing") },
  },
];
