/**
 * Deductions in computing income — the Subdivision E amounts that take total
 * income (line 15000) down to net income (line 23600).
 *
 * Modelled here:
 *   RRSP premiums          s. 146(5)          line 20800
 *   union / professional   para. 8(1)(i)      line 21200
 *   CPP on self-employment paras. 60(e),(e.1) line 22200
 *   child care expenses    s. 63              line 21400
 *
 * s. 63 landed 2026-08-01 and refused before that. The deduction is the least
 * of the amount paid, two thirds of "earned income" (s. 63(1)(e)(i)) and the
 * total of the per-child annual amounts — $11,000 for a child eligible for the
 * disability credit, $8,000 under 7, $5,000 otherwise (s. 63(3)). Those three
 * are alternatives, not cumulative: para. (b) opens "if the child is not a
 * person referred to in paragraph (a)".
 *
 * What still refuses is s. 63(2), and the refusal is CONDITIONAL on the only
 * situation where it bites. Where a supporting person exists and the TAXPAYER
 * has the higher income, s. 63(2) caps the deduction by a weekly formula built
 * from the number of weeks the supporting person was at school, infirm or
 * confined — none of which any fact expresses. In the ordinary two-parent case
 * that rule is precisely what requires the LOWER earner to make the claim, so
 * computing s. 63(1) alone there would move real money. A single parent, or
 * the lower-earning spouse, computes normally.
 *
 * Also unmodelled: the periodic weekly limits for boarding schools and
 * overnight camps, which no fact distinguishes from ordinary child care.
 */

import type { Expr, Rule } from "@invaro/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });
const c = (dollars: number): string => String(BigInt(dollars) * 100n);

export const deductionRules: Rule[] = [
  {
    id: "ca.federal.rrsp_deduction",
    version: 1,
    jurisdiction: "ca.federal",
    title: "RRSP premium deduction (line 20800)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 146(5)",
      section: "s. 146(5)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-146.html",
      excerpt:
        "There may be deducted in computing a taxpayer's income for a taxation year such amount as the taxpayer claims not exceeding the lesser of (a) the amount, if any, by which the total of all amounts each of which is a premium paid by the taxpayer after 1990 and on or before the day that is 60 days after the end of the year under a registered retirement savings plan under which the taxpayer was the annuitant at the time the premium was paid…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The s. 146(1) "RRSP deduction limit" (contribution room) is ATTESTED by
    // the fact, not validated here: room depends on prior-year earned income,
    // pension adjustments and unused room carried forward, none of which the
    // corpus holds. The claimed amount is taken as given.
    formula: fact("rrspDeduction"),
  },
  {
    id: "ca.federal.union_and_professional_dues",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Annual union, professional and like dues (line 21200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 8(1)(i)",
      section: "para. 8(1)(i)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-8.html",
      excerpt:
        "…(iv) annual dues to maintain membership in a trade union as defined (A) by section 3 of the Canada Labour Code, or (B) in any provincial statute providing for the investigation, conciliation or settlement of industrial disputes, or to maintain membership in an association of public servants the primary object of which is to promote the improvement of the members' conditions of employment or work…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Para. 8(1)(i) allows the deduction only "to the extent that the taxpayer
    // has not been reimbursed, and is not entitled to be reimbursed in respect
    // thereof". Both limbs are ATTESTED by the fact — the corpus has no way to
    // observe a reimbursement or an entitlement to one.
    formula: fact("unionDues"),
  },
  {
    id: "ca.federal.income_without_child_care",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Income computed without reference to s. 63 (for the s. 63(2) test)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 63(2)",
      section: "s. 63(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-63.html",
      excerpt:
        "Where the income for a taxation year of a taxpayer who has an eligible child for the year exceeds the income for that year of a supporting person of that child (on the assumption that both incomes are computed without reference to this section and paragraphs 60(v.1) and 60(w)…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // s. 63(2)'s income comparison is expressly made "without reference to
    // this section", which is not merely a refinement — it is what makes the
    // test computable at all. Comparing net income would be circular: net
    // income is reduced by the child care deduction, which is what s. 63(2)
    // determines. The Act breaks its own cycle, and this rule follows it.
    //
    // s. 63(2) also excludes paragraphs 60(v.1) (EI benefit repayment) and
    // 60(w) (the Part I.2 tax). This rule is built UP from total income minus
    // a hand-listed subset of deductions, rather than down from net income, so
    // it never picks either up — which is why it stayed correct when 60(w)
    // was modelled on 2026-08-01. That is a property of the construction, not
    // a coincidence: do not "simplify" it to read net_income.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule("ca.federal.total_income"),
        right: {
          kind: "add",
          args: [
            rule("ca.federal.rrsp_deduction"),
            rule("ca.federal.union_and_professional_dues"),
            rule("ca.federal.cpp_self_employment_deduction"),
            rule("ca.federal.cpp_both_employment_and_self_employment"),
          ],
        },
      },
    },
  },
  {
    id: "ca.federal.child_care_expenses",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Child care expenses (line 21400)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 63",
      section: "s. 63(1), (3)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-63.html",
      excerpt:
        "…there may be deducted in computing the taxpayer's income for the year such amount as the taxpayer claims not exceeding the total of all amounts each of which is an amount paid, as or on account of child care expenses incurred for services rendered in the year in respect of an eligible child of the taxpayer … but not exceeding the amount, if any, by which (e) the lesser of (i) 2/3 of the taxpayer's earned income for the year, and (ii) the total of all amounts each of which is the annual child care expense amount in respect of an eligible child of the taxpayer for the year exceeds (f) the total of all amounts each of which is an amount that is deducted, in respect of the taxpayer's eligible children for the year, under this section in computing the income for the year of an individual (other than the taxpayer)…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    parameters: {
      // s. 63(3) "annual child care expense amount". None of the three is
      // indexed — they are fixed statutory figures, unchanged since 2015.
      disabledChild: { value: c(11000), type: "money" }, // para. (a)
      childUnder7: { value: c(8000), type: "money" }, //    para. (b)(i)
      otherChild: { value: c(5000), type: "money" }, //     para. (b)(ii)
    },
    // s. 63(1): the amount claimed, capped by para. (e) at the LESSER of
    // two thirds of earned income and the total of the per-child annual
    // amounts. Para. (f), amounts deducted by another individual under
    // s. 63(2), has no fact and is nil.
    //
    // The three counts are treated as DISJOINT, which is how the claim is
    // actually made: T778 lists each eligible child once, and s. 63(3)(b)
    // opens "if the child is not a person referred to in paragraph (a)", so a
    // child with a disability certificate takes $11,000 INSTEAD OF $8,000,
    // never in addition to it.
    //
    // "Earned income" (s. 63(3)) is approximated by employment plus business
    // income, the same approximation the CWB makes for "working income". The
    // definition also reaches research grants, certain training allowances and
    // disability pensions, none of which the catalogue expresses.
    //
    // NOT MODELLED, and refused rather than approximated: the s. 63(2)
    // supporting-person rule. Where the taxpayer's income EXCEEDS a supporting
    // person's, s. 63(2) caps the deduction by a weekly formula (A x C) that
    // depends on the number of weeks the supporting person was at school,
    // infirm or confined — none of which any fact expresses. In the ordinary
    // two-parent case this is what forces the claim onto the lower-income
    // spouse, so guessing it would move real money. The refusal is conditional
    // on there being a spouse AND the taxpayer having the higher income; a
    // single parent, or the lower-earning spouse, computes normally.
    //
    // Also not modelled: the periodic (weekly) limits for boarding schools and
    // overnight camps in the s. 63(3) "periodic child care expense amount".
    // No fact distinguishes camp fees from other child care, so a filer
    // claiming camp fees may be allowed more here than s. 63 permits.
    formula: {
      kind: "if",
      cond: { kind: "cmp", op: "le", left: fact("childcareExpenses"), right: money("0") },
      then: money("0"),
      else: {
        kind: "if",
        // s. 63(2) applies only where there is a supporting person whose
        // income the taxpayer's exceeds.
        cond: {
          kind: "and",
          args: [
            {
              kind: "or",
              args: [
                { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "married" } },
                { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "common-law" } },
              ],
            },
            {
              kind: "cmp",
              op: "gt",
              left: rule("ca.federal.income_without_child_care"),
              right: fact("spouseNetIncome"),
            },
          ],
        },
        then: {
          kind: "unsupported",
          authority: {
            url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-63.html",
            cite: "ITA s. 63(2); CRA Form T778",
            needed:
              "The s. 63(2) cap is a weekly formula (A x C) over the number of weeks the supporting person was enrolled full-time, confined to a bed or wheelchair, in prison, or living apart owing to marital breakdown. No fact expresses any of those weeks; Form T778 is where a filer reports them.",
          },
          reason:
            "ITA s. 63(2) applies: the taxpayer has a supporting person (spouse or common-law partner) whose income is lower than the taxpayer's. In that case the child care deduction is capped at the lesser of the s. 63(1) amount and a formula (A x C) built from the 'periodic child care expense amount' and the number of weeks the supporting person was enrolled in an educational programme, confined to a bed or wheelchair, in a prison, or living apart owing to marital breakdown. No fact expresses any of those weeks, and in the ordinary two-parent case this rule is what requires the LOWER-income spouse to make the claim. Computing s. 63(1) alone here would produce a plausible wrong deduction. Claim the child care on the lower-income spouse's return, or provide childcareExpenses = 0.",
        },
        else: {
          kind: "min",
          args: [
            // The amount actually paid.
            fact("childcareExpenses"),
            // s. 63(1)(e)(i) — two thirds of earned income.
            {
              kind: "mulRate",
              base: {
                kind: "add",
                args: [fact("employmentIncome"), fact("selfEmploymentIncome")],
              },
              rate: { num: "2", den: "3" },
              round: "half-up",
            },
            // s. 63(1)(e)(ii) — the total of the annual amounts.
            {
              kind: "add",
              args: [
                {
                  kind: "mulInt",
                  base: { kind: "param", name: "disabledChild" },
                  count: fact("numChildrenWithDisabilityCert"),
                },
                {
                  kind: "mulInt",
                  base: { kind: "param", name: "childUnder7" },
                  count: fact("numChildrenUnder7"),
                },
                {
                  kind: "mulInt",
                  base: { kind: "param", name: "otherChild" },
                  count: fact("numOtherEligibleChildren"),
                },
              ],
            },
          ],
        },
      },
    },
  },
  {
    id: "ca.federal.total_deductions",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Total deductions in computing net income (line 23300)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 3(c), Subdivision E",
      section: "s. 3(c)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-3.html",
      excerpt:
        "…(c) determine the amount, if any, by which the total determined under paragraph (a) plus the amount determined under paragraph (b) exceeds the total of the deductions permitted by Subdivision E in computing the taxpayer's income for the year…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [
        rule("ca.federal.rrsp_deduction"),
        rule("ca.federal.union_and_professional_dues"),
        rule("ca.federal.child_care_expenses"),
        // Schedule 8: the employer half of base CPP plus the enhanced
        // portion, deductible under paras. 60(e) and 60(e.1).
        rule("ca.federal.cpp_self_employment_deduction"),
        // Guard: refuses if employment and self-employment CPP would both
        // draw on the single shared YMPE ceiling.
        rule("ca.federal.cpp_both_employment_and_self_employment"),
      ],
    },
  },
];
