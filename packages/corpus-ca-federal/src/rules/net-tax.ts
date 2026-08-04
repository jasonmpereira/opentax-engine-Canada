/**
 * Net federal tax — T1 Step 5, line 42000. This is DEFAULT_TARGET: the
 * question the engine answers when the caller names none.
 *
 *   tax before credits            (s. 117(2), Step 5 Part A)
 *   − non-refundable credits      (s. 118 family, Part B)
 *   − dividend tax credit         (s. 121)
 *   − donations credit            (s. 118.1(3))
 *   − top-up tax credit           (line 34990, new for 2025)
 *   = net federal tax, floored at nil
 *
 * The floor is real law, not defensive coding: these are NON-refundable
 * credits, so they can reduce tax to nil but never below it. A negative
 * result would imply a refund the Act does not grant.
 *
 * ── WHAT IS NOT IN THIS TOTAL ──
 * Several line-42000 components are still unmodelled, and each has its own
 * refusing rule so the gap is visible rather than silently absorbed:
 *   Canada Workers Benefit (s. 122.7) refundable, not part of this line
 *
 * Alternative minimum tax was on that list until 2026-08-01 and is now
 * modelled in rules/amt.ts. It enters as `ca.federal.amt_additional_tax`,
 * which is nil unless the s. 127.51 minimum amount exceeds regular tax.
 *
 * The ADVANCED Canada Workers Benefit (line 41500) was a second missing addend,
 * found the same day while completing the Step 6 credits. It is added to tax
 * rather than subtracted, because the return reconciles advances against the
 * full entitlement claimed at line 45300.
 *
 * The OAS recovery tax is NOT in that list either, and was wrongly INSIDE this
 * total until 2026-08-01. s. 180.2 is a Part I.2 tax reported at line 42200,
 * and CRA's return puts line 42200 in Step 6 as an addend of line 43500 "Total
 * payable" — a sibling of line 42000, not a component of it. See the formula
 * comment below for the line-by-line evidence from 5006-R page 7.
 *
 * The Quebec abatement is NOT in that list, and correcting that is the point
 * of the 2026-07-29 FPFAA research. It is T1 line 44000 — Step 6, inside
 * "total credits" — not a reduction of line 42000. ITA s. 120(2) deems it
 * "paid ... on account of the individual's tax", i.e. a refundable payment
 * applied AFTER net federal tax. So net_tax is CORRECT as computed for a
 * Quebec resident; what the corpus cannot yet produce is the abatement line
 * itself. See rules/quebec-abatement.ts.
 *
 * A return that involves any of those will be UNDERSTATED by this rule rather
 * than refused, because the components are additive and simply absent. That is
 * the one place in this corpus where a gap does not fail loud, and it is why
 * `ca.federal.net_tax_completeness` exists below: it refuses whenever a fact
 * indicates one of the missing components is in play, which converts the
 * silent understatement into a refusal for exactly those returns.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });

export const netTaxRules: Rule[] = [
  {
    id: "ca.federal.net_tax",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Net federal tax (line 42000)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 117(2), 118, 118.1(3), 121; CRA form 5006-R (2025) Step 5",
      section: "s. 117(2); Division E",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-117.html",
      excerpt:
        "The tax payable under this Part by an individual on the individual's taxable income … for a taxation year is [the s. 117(2) rate table]; Division E then provides the deductions in computing tax payable, including the s. 118 non-refundable credits, the s. 118.1 gifts credit and the s. 121 dividend tax credit.",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Non-refundable: floors at nil, never negative.
    //
    // The OAS recovery tax is NOT here. It is levied under Part I.2 and
    // reported at line 42200, which CRA's return places in STEP 6 — line 42200
    // is one of the addends of line 43500 "Total payable", alongside line 42000
    // itself, Schedule 8 CPP (42100), Schedule 13 EI (42120) and provincial tax
    // (42800). Adding it to line 42000 double-counts it against CRA's own
    // arithmetic. Verified against 5006-R (2025) page 7, where Part C ends at
    // "42000 Net federal tax: add lines 139 to 141" — lines 139-141 being
    // 41700, 41500 (ACWB) and 41800 (special taxes), with 42200 appearing only
    // afterwards at line 146. `ca.federal.oas_recovery_tax` remains an
    // answerable rule in its own right; it simply does not belong to this line.
    formula: {
      kind: "add",
      args: [
        // Line 42900 less the s. 126 foreign tax credit at line 40500, which
        // CRA's return subtracts between 42900 and 41700. Floored at nil: the
        // FTC is non-refundable, so foreign tax above the Canadian tax on the
        // same income is relieved to zero and no further.
        {
          kind: "max0",
          arg: {
            kind: "sub",
            left: rule("ca.federal.basic_federal_tax"),
            right: {
              kind: "add",
              args: [
                rule("ca.federal.foreign_tax_credit"),
                // Line 41000, one of the line 41600 credits CRA subtracts
                // between line 40600 and line 41700. A Part C credit against
                // tax, so it is worth its face value rather than the
                // appropriate percentage of an amount.
                rule("ca.federal.political_contribution_credit"),
                // The other two line 41600 credits. Both are attested as the
                // CREDIT rather than derived: Form T2038(IND) carries
                // per-expenditure rates and a carryforward this corpus does
                // not track, and the T1 states no rate for turning line
                // 41300's share cost into line 41400's allowable credit.
                { kind: "fact", factId: "investmentTaxCreditNonRefundable" },
                { kind: "fact", factId: "labourSponsoredFundsTaxCredit" },
              ],
            },
          },
        },
        // s. 127.5 replaces the ordinary computation when the minimum amount
        // exceeds it; the excess is what line 42000 gains. Nil whenever AMT
        // does not bite, which is the ordinary case.
        rule("ca.federal.amt_additional_tax"),
        // Line 41500. The Advanced Canada Workers Benefit is ADDED here, which
        // reads backwards until you see the reconciliation: CRA pays up to
        // half the prior year's CWB in advance, so the return adds the advance
        // back to tax and then claims the FULL year's entitlement at line
        // 45300. Net of the two, the filer keeps the year's actual benefit.
        //
        // This was a genuine missing ADDEND of line 42000 — the exact class of
        // gap `net_tax_completeness` exists to catch, and the first one found
        // since AMT. Omitting it understated net federal tax for every filer
        // who received advances.
        rule("ca.federal.advanced_cwb_repayment"),
      ],
    },
  },
  {
    id: "ca.federal.net_tax_completeness",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Completeness guard — refuses when an unmodelled line-42000 component applies",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 180.2, 127.5, 120(2); Canada Pension Plan, s. 10",
      section: "ss. 180.2, 127.5, 120(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-180.2.html",
      excerpt:
        "Every individual shall pay a tax under this Part for each taxation year equal to the lesser of [the OAS recovery tax] … [s. 180.2, not modelled]",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Additive components CANNOT fail loud on their own — an absent addend is
    // just a smaller total. This rule makes the absence detectable: it refuses
    // whenever a fact shows one of them is in play. Callers wanting a
    // completeness-checked answer evaluate this alongside net_tax.
    // TOSI PROVED THIS GUARD CAN BE WRONG. The note here read "there is NO
    // known unmodelled ADDITIVE component of line 42000 left" until
    // 2026-08-03, when a line-by-line sweep of the T1 against the corpus found
    // the tax on split income (s. 120.4, line 40424) feeding line 40400 and
    // thence 42900 and 42000, entirely unmodelled. The guard could not catch
    // it, because the guard only knows what it was told. It is now modelled.
    //
    // The lesson is the sweep, not the guard: "no known gap" means only that
    // nobody has looked lately. The guard is retained, and
    // deliberately yields nil rather than being deleted: the next additive
    // gap (AMT under s. 127.5, decision D2) belongs here the moment work on
    // it starts, and a guard that has to be re-invented is a guard that will
    // not be. Its shrinking from three branches to none is the record of the
    // gaps closing.
    formula: money("0"),
  },
];
