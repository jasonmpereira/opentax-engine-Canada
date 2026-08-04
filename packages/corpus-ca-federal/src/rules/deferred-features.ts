/**
 * The federal provisions deferred out of v1 and picked up on 2026-08-01:
 * pension income splitting, moving expenses, the minimum tax carryover, the
 * non-capital loss carryover, the capital gains deduction, and the foreign
 * tax credit.
 *
 * A THEME RUNS THROUGH ALL SIX. Each depends on something outside the single
 * tax year this corpus holds — a joint election with another return, a
 * carryforward balance CRA maintains, a lifetime limit, or tax paid to another
 * country. None of that is derivable, so each rule ATTESTS the input and
 * enforces the CAP the statute imposes on it. That split is deliberate and
 * stated per rule: the corpus checks what it can check and says plainly what
 * it is taking on trust.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });

export const deferredFeatureRules: Rule[] = [
  {
    id: "ca.federal.split_pension_deduction",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Elected split-pension amount, deducted (s. 60(c), line 21000)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 60(c), 60.03",
      section: "ss. 60(c), 60.03(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-60.03.html",
      excerpt:
        "split-pension amount for a taxation year is the amount elected by a pensioner and a pension transferee in a joint election for the taxation year not exceeding the amount determined by the formula 0.5A × B/C where A is the eligible pension income of the pensioner for the taxation year; B is the number of months in the pensioner's taxation year at any time during which the pensioner was married to, or was in a common-law partnership with, the pension transferee; and C is the number of months in the pensioner's taxation year.",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // THE SAME FIGURE MOVES BOTH WAYS on the two returns: the pensioner
    // deducts it under s. 60(c), the transferee includes it under
    // s. 56(1)(a.2). `isPensionSplitTransferee` says which return this is, and
    // without it the corpus would move the money in the wrong direction —
    // which is why that fact exists rather than being inferred.
    //
    // The s. 60.03 ceiling is HALF the pensioner's eligible pension income,
    // prorated by months of the relationship. The proration needs a month
    // count no fact carries, so the enforced cap is the 50% limb; a full-year
    // couple is exact, and a part-year couple could over-elect. The election
    // itself cannot be checked at all — it lives on the other return.
    formula: {
      kind: "if",
      cond: fact("isPensionSplitTransferee"),
      then: money("0"),
      else: {
        kind: "min",
        args: [
          fact("electedSplitPensionAmount"),
          {
            kind: "mulRate",
            base: rule("ca.federal.pension_and_benefit_income"),
            rate: { num: "1", den: "2" },
            round: "half-up",
          },
        ],
      },
    },
  },
  {
    id: "ca.federal.split_pension_inclusion",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Elected split-pension amount, included (s. 56(1)(a.2), line 11600)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 56(1)(a.2)",
      section: "para. 56(1)(a.2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-56.html",
      excerpt:
        "…there shall be included in computing the income of a taxpayer for a taxation year … (a.2) the split-pension amount for the taxation year in respect of the taxpayer and a pensioner…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The mirror of the deduction above. Nil unless this return is the
    // transferee's.
    formula: {
      kind: "if",
      cond: fact("isPensionSplitTransferee"),
      then: fact("electedSplitPensionAmount"),
      else: money("0"),
    },
  },
  {
    id: "ca.federal.moving_expenses",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Moving expenses (s. 62, line 21900)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 62(1)",
      section: "s. 62(1)(c)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-62.html",
      excerpt:
        "There may be deducted in computing a taxpayer's income for a taxation year amounts paid by the taxpayer as or on account of moving expenses incurred in respect of an eligible relocation, to the extent that (a) they were not paid on the taxpayer's behalf in respect of, in the course of or because of, the taxpayer's office or employment; (b) they were not deductible because of this section in computing the taxpayer's income for the preceding taxation year; (c) the total of those amounts does not exceed [the income earned at the new work location]…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // s. 62(1)(c) caps the deduction at income earned AT THE NEW WORK LOCATION,
    // not at total income — someone who relocates in December and earns little
    // there deducts little, and carries the rest forward. The carryforward is
    // not modelled; the cap is.
    formula: {
      kind: "min",
      args: [fact("movingExpenses"), fact("incomeAtNewWorkLocation")],
    },
  },
  {
    id: "ca.federal.non_capital_losses_other_years",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Non-capital losses of other years (Division C, line 25200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 111(1)(a)",
      section: "para. 111(1)(a)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-111.html",
      excerpt:
        "For the purpose of computing the taxable income of a taxpayer for a taxation year, there may be deducted such of the following amounts as are applicable … (a) non-capital losses for the 20 taxation years immediately preceding and the 3 taxation years immediately following the year",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // UNLIKE net capital losses, a non-capital loss is deductible against
    // income from ANY source and carries no cap tied to the year's gains. Its
    // only limit is the loss balance itself, which CRA tracks across up to 20
    // preceding years — so it is attested, and the deduction cannot exceed net
    // income (taxable income floors at nil regardless).
    formula: fact("nonCapitalLossesOtherYears"),
  },
  {
    id: "ca.federal.capital_gains_deduction",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Capital gains deduction — lifetime exemption (s. 110.6, line 25400)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 110.6",
      section: "s. 110.6(2), (2.1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-110.6.html",
      excerpt:
        "…there may be deducted such amount as the individual may claim as does not exceed the least of [the individual's unused lifetime capital gains exemption, the cumulative gains limit, and the annual gains limit] … in computing the individual's taxable income for the year",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The lifetime limit is $1,250,000 of CAPITAL GAINS for 2025 dispositions
    // of qualified small business corporation shares and qualified farm or
    // fishing property. The DEDUCTION is against the taxable half.
    //
    // The lifetime balance is CRA-tracked across every year the individual has
    // ever filed, so it is attested — the same position as the training credit
    // limit and the loss balances. What IS enforced is the annual gains limit
    // in substance: the claim cannot exceed the year's net taxable capital
    // gains, so the deduction can never create a loss.
    formula: {
      kind: "min",
      args: [fact("capitalGainsDeduction"), rule("ca.federal.net_taxable_capital_gains")],
    },
  },
  {
    id: "ca.federal.foreign_tax_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Federal foreign tax credit, non-business (s. 126(1), line 40500)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 126(1)",
      section: "s. 126(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-126.html",
      excerpt:
        "A taxpayer who was resident in Canada at any time in a taxation year may deduct from the tax for the year otherwise payable under this Part by the taxpayer an amount equal to … such part of any non-business-income tax paid by the taxpayer for the year to the government of a country other than Canada … as the taxpayer may claim, not exceeding … that proportion of the tax for the year otherwise payable under this Part by the taxpayer that the taxpayer's qualifying incomes … from sources in that country … is of the taxpayer's income for the year…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // TWO LIMBS, and the second is what stops a high foreign rate importing a
    // Canadian refund: the credit cannot exceed the PROPORTION of Canadian tax
    // that foreign income bears to total income. Someone taxed at 40% abroad
    // on income Canada taxes at 20% gets relief only to the Canadian 20%.
    //
    // mulDiv multiplies before dividing, so the proportion carries no
    // intermediate rounding.
    //
    // SCOPE: non-business income tax only. The s. 126(2) BUSINESS foreign tax
    // credit has its own limit and a 10-year carryforward, and no fact
    // separates business from non-business foreign income — a filer with
    // foreign business tax would need that distinction before this could be
    // extended.
    formula: {
      kind: "if",
      cond: {
        kind: "cmp",
        op: "le",
        left: rule("ca.federal.total_income"),
        right: money("0"),
      },
      then: money("0"),
      else: {
        kind: "min",
        args: [
          fact("foreignNonBusinessTaxPaid"),
          {
            kind: "mulDiv",
            a: rule("ca.federal.basic_federal_tax"),
            b: fact("foreignNonBusinessIncome"),
            c: rule("ca.federal.total_income"),
            round: "half-up",
          },
        ],
      },
    },
  },
  {
    id: "ca.federal.minimum_tax_carryover",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Minimum tax carryover applied (s. 120.2, line 40427)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 120.2(1)",
      section: "s. 120.2(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-120.2.html",
      excerpt:
        "There may be deducted from the amount that, but for this section, section 120 and subsection 120.4(2), would be an individual's tax payable under this Part for a particular taxation year such amount as the individual claims not exceeding the lesser of (a) the portion of the total of the individual's additional taxes determined under subsection 120.2(3) for the 7 taxation years immediately preceding the particular year that was not deducted in computing the individual's tax payable under this Part for a taxation year preceding the particular year, and (b) the amount, if any, by which (i) the amount that, but for this section, would be the individual's tax payable … exceeds (ii) the individual's minimum amount for the year…",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // LIMB (b) IS THE INTERESTING ONE and it is why this rule belongs with
    // AMT rather than with the other carryforwards. A carryover may only be
    // used down to THIS year's minimum amount — never below it. So a filer
    // who is in AMT again this year cannot use any carryover at all, and one
    // just above the floor can use only the gap. Without that limb a carryover
    // would undo the very floor AMT exists to impose.
    //
    // Limb (a), the seven-year unused balance, is attested: CRA tracks it and
    // one tax year cannot reconstruct it.
    formula: {
      kind: "min",
      args: [
        fact("minimumTaxCarryoverAvailable"),
        {
          kind: "max0",
          arg: {
            kind: "sub",
            left: rule("ca.federal.basic_federal_tax_before_carryover"),
            right: rule("ca.federal.amt_minimum_amount"),
          },
        },
      ],
    },
  },
];
