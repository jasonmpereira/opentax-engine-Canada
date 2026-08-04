/**
 * Taxable capital gains — ITA s. 38(a). T1 line 12700 (via Schedule 3).
 *
 * A taxable capital gain is ONE HALF of the capital gain. The 2024 federal
 * budget proposed raising the inclusion rate to two thirds; that proposal was
 * cancelled and never enacted, so s. 38(a) still reads "½" in the
 * consolidation this corpus pins (current to 2026-06-14). CRA's Schedule 3
 * (5000-S3, line 23) independently prints the rate as 50%.
 *
 * LOSSES LANDED 2026-08-01. The file modelled gains only until then, and
 * refused on the loss side rather than treat it as zero. Now modelled:
 *
 *   - allowable capital losses, 1/2 of the loss (s. 38(b))
 *   - the s. 3(b) netting of gains against losses, FLOORED AT NIL
 *   - net capital losses of other years (s. 111(1)(b)), as a Division C
 *     deduction capped by s. 111(1.1) at the year's net taxable capital gains
 *
 * The floor is the property that matters. An excess of losses over gains does
 * NOT reduce employment or business income — it becomes a net capital loss
 * usable only against capital gains of other years. A "gains minus losses"
 * model would silently shelter salary behind a stock loss.
 *
 * STILL REFUSING, conditionally: allowable business investment losses. An ABIL
 * has two effects — s. 3(b)(ii) removes it from the netting, and s. 3(d) then
 * allows it against income from any source — and this corpus can model only
 * the first. Modelling half would remove the ABIL from the netting without
 * deducting it anywhere, overstating income.
 *
 * Still out of scope: the lifetime capital gains exemption (s. 110.6) and
 * listed personal property (s. 41), which has its own netting rule.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });

export const capitalGainsRules: Rule[] = [
  {
    id: "ca.federal.taxable_capital_gains",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Taxable capital gains — one half of capital gains (line 12700)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 38(a)",
      section: "s. 38(a)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-38.html",
      excerpt:
        "…subject to paragraphs (a.1) to (a.3), a taxpayer's taxable capital gain for a taxation year from the disposition of any property is ½ of the taxpayer's capital gain for the year from the disposition of the property",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // No guard against a NEGATIVE input is needed here, and one was briefly
    // added before this was checked: the `capitalGains` fact carries min "0",
    // so a loss is rejected by fact validation with a clear message before any
    // rule runs. That is the better place for it — the constraint is visible
    // in the fact catalogue rather than buried in a formula, and it applies to
    // every rule reading the fact rather than only this one.
    formula: {
      kind: "mulRate",
      base: fact("capitalGains"),
      rate: { num: "1", den: "2" },
      round: "half-up",
    },
  },
  {
    id: "ca.federal.allowable_capital_losses",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Allowable capital losses — one half of capital losses (s. 38(b))",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 38(b)",
      section: "para. 38(b)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-38.html",
      excerpt:
        "a taxpayer's allowable capital loss for a taxation year from the disposition of any property is 1/2 of the taxpayer's capital loss for the year from the disposition of that property",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The mirror of s. 38(a). The `capitalLosses` fact is entered POSITIVE and
    // this rule keeps it positive — it is subtracted where the statute says to
    // subtract it, never added as a negative.
    formula: {
      kind: "mulRate",
      base: fact("capitalLosses"),
      rate: { num: "1", den: "2" },
      round: "half-up",
    },
  },
  {
    id: "ca.federal.net_taxable_capital_gains",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Net taxable capital gains (s. 3(b), line 12700)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 3(b)",
      section: "para. 3(b)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-3.html",
      excerpt:
        "determine the amount, if any, by which (i) the total of (A) all of the taxpayer's taxable capital gains for the year from dispositions of property other than listed personal property, and (B) the taxpayer's taxable net gain for the year from dispositions of listed personal property, exceeds (ii) the amount, if any, by which the taxpayer's allowable capital losses for the year from dispositions of property other than listed personal property exceed the taxpayer's allowable business investment losses for the year",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // THE STRUCTURE MATTERS, and it is easy to flatten into something wrong.
    // s. 3(b) is "the amount, if any, by which (i) exceeds (ii)" — so the
    // result FLOORS AT NIL. An excess of losses over gains does not reduce
    // employment or business income; it becomes a net capital loss under
    // s. 111(1)(b), usable only against capital gains of other years. That is
    // the single most important property here, and it is why a naive
    // "gains minus losses" would be wrong.
    //
    // Element (ii) is itself a difference: allowable capital losses LESS
    // allowable business investment losses. ABILs come out of the netting
    // because s. 3(d) allows them against income from ANY source — see the
    // ABIL guard below, which refuses rather than modelling half of that.
    //
    // Listed personal property (s. 41) has its own separate netting rule and
    // no fact expresses it, so limb (i)(B) is nil.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule("ca.federal.taxable_capital_gains"),
        right: {
          kind: "max0",
          arg: {
            kind: "sub",
            left: rule("ca.federal.allowable_capital_losses"),
            right: {
              kind: "mulRate",
              base: fact("businessInvestmentLosses"),
              rate: { num: "1", den: "2" },
              round: "half-up",
            },
          },
        },
      },
    },
  },
  {
    id: "ca.federal.allowable_business_investment_loss",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Allowable business investment loss (s. 38(c), line 21700)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), paras. 38(c), 39(1)(c), 3(d); CRA form 5006-R (2025) Step 3 line 21700",
      section: "paras. 38(c), 3(d)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-38.html",
      excerpt:
        "a taxpayer's allowable business investment loss for a taxation year from the disposition of any property is 1/2 of the taxpayer's business investment loss for the year from the disposition of that property",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // THIS REFUSED UNTIL 2026-08-03, and the refusal rested on a mistake about
    // where the deduction lives rather than about the law.
    //
    // An ABIL has two effects. s. 3(b)(ii) keeps it OUT of the allowable
    // capital losses netted against gains — which this file already does, by
    // reading a separate `capitalLosses` fact — precisely BECAUSE s. 3(d) then
    // allows it against income from ANY source. The old note said the second
    // effect needed "the s. 3(d) loss chain", meaning a general model of
    // losses from an office, employment, business or property, and refused
    // for want of it.
    //
    // It does not. CRA gives the ABIL its s. 3(d) effect as an ORDINARY
    // DEDUCTION at line 21700, in Step 3 alongside RRSP contributions and
    // moving expenses, inside the line 23300 total. Nothing else about s. 3(d)
    // has to exist for that to be right. A general loss chain is still absent
    // and is still a real gap — a filer with a business LOSS cannot be
    // modelled — but it was never what this rule needed.
    //
    // What remains ATTESTED is whether the loss qualifies at all: s. 39(1)(c)
    // requires a disposition of shares or debt of a small business
    // corporation, and s. 39(9) reduces the loss by capital gains deductions
    // claimed in earlier years. Neither is derivable here.
    formula: {
      kind: "mulRate",
      base: fact("businessInvestmentLosses"),
      rate: { num: "1", den: "2" },
      round: "half-up",
    },
  },
  {
    id: "ca.federal.net_capital_losses",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Net capital losses of other years (Division C, line 25300)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), paras. 111(1)(b), 111(1.1)(a)",
      section: "paras. 111(1)(b), 111(1.1)(a)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-111.html",
      excerpt:
        "For the purpose of computing the taxable income of a taxpayer for a taxation year, there may be deducted such of the following amounts as are applicable … (b) net capital losses for taxation years preceding and the three taxation years immediately following the year",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // This REFUSED until 2026-08-01. It is a DIVISION C deduction — it reduces
    // taxable income, not net income — and s. 111(1.1) caps it at the net
    // taxable capital gains of the year, so a carried-forward loss can never
    // create or deepen a loss against other income.
    //
    // The BALANCE is attested: the corpus holds one tax year and cannot verify
    // that a claimed carryforward exists or that it has not been used already.
    // The cap is enforced; the pool is taken on trust, and said so.
    formula: {
      kind: "min",
      args: [
        fact("netCapitalLossesOtherYears"),
        rule("ca.federal.net_taxable_capital_gains"),
      ],
    },
  },
];
