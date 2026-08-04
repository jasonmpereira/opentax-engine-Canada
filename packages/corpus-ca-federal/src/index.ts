/**
 * @opencantax/corpus-ca-federal — Canadian federal T1 individual income tax
 * and benefits rules as data: cited, temporally versioned, content-addressed.
 *
 * The corpus identity below must stay equal to package.json's "name": it is
 * stamped into every proof artifact (proof.corpus.name), so a mismatch would
 * make proofs cite a package that does not exist. lock.test.ts pins the two
 * together. (This read "@woodgate/..." until the H2 rename gate closed on
 * 2026-07-26 — see docs/M0-EXIT-CHECKLIST.md.)
 *
 * PROPRIETARY — separately licensed from the AGPL engine (see ./LICENSE).
 *
 * Phase 2 slices 1 and 2 have landed: income → net federal tax. DEFAULT_TARGET
 * is answerable for a return built only from modelled provisions.
 *
 * Everything NOT modelled still FAILS LOUD, in one of two ways. A target with
 * no rule raises NoApplicableRule. A rule that exists but covers a provision
 * deliberately out of scope raises NotModeled from an `unsupported` node.
 * All four original refusals were closed on 2026-08-01 — s. 63(2), the EI
 * benefit repayment, the Schedule 8 shared ceiling and capital losses. In
 * every case the law was clear and the only thing missing was an input.
 *
 * TWO refusals now exist, and neither is a missing fact. THREE closed on
 * 2026-08-03. Adoption expenses needed one number — the TY2025 indexed cap of
 * $19,580 per eligible child, which CRA does not publish and which three
 * independent sources state identically. The ALLOWABLE BUSINESS INVESTMENT
 * LOSS closed for a better reason: the refusal rested on a mistake about where
 * the deduction lives. It claimed s. 3(d) needed a general loss chain, when
 * CRA gives the ABIL its s. 3(d) effect as an ordinary Step 3 deduction at
 * line 21700. A general loss chain is still absent and is still a real gap —
 * a filer with a business LOSS cannot be modelled — but it was never what the
 * ABIL needed.
 *
 * The Canada Carbon Rebate was the third, and the only UNCONDITIONAL refusal
 * this corpus ever had. It closed the same day: the fuel charge was removed on
 * 1 April 2025 and CRA's final payment, from 22 April 2025, drew on the 2024
 * base taxation year, so no specified month draws on 2025 and nil became an
 * answer rather than a guess. The figure did not change; the evidence did.
 *
 * The two that remain, in order of how close each is to closing:
 *
 *   YUKON FIRST NATIONS CREDIT (Form YT432) — abates a SHARE of both Yukon and
 *     federal tax, set by each First Nation's own agreement, so the shares
 *     must be pinned per First Nation.
 *   QUEBEC provincial tax — out of scope by design. Quebec files a TP-1, so
 *     there is no Form 428 and no line 42800 amount. That arrangement is why
 *     the federal abatement exists, and this corpus computes that.
 *
 * EVERY refusal in this corpus carries a LINK to what would close it (Jason's
 * rule, 2026-08-01): a resolvable URL, what it points at, and what would have
 * to be done with it. test/refusal-links.test.ts walks every rule and fails if
 * one is missing, so the next refusal written cannot forget.
 *
 * The one place a gap CANNOT fail loud is an ADDITIVE component of line 42000
 * that is simply absent — an absent addend is just a smaller total, which no
 * `unsupported` node can catch. `ca.federal.net_tax_completeness` exists to
 * make that detectable. It began with three branches and now has none: the
 * Schedule 8 CPP was modelled, the Quebec abatement turned out not to belong
 * to line 42000 at all (it is line 44000, applied after), and the OAS recovery
 * tax likewise turned out to be line 42200 — a Step 6 sibling of line 42000,
 * not a component of it, which was a real defect until 2026-08-01.
 *
 * AMT was the last known additive gap and is now modelled (rules/amt.ts),
 * entering line 42000 as `ca.federal.amt_additional_tax`. No unmodelled
 * additive component of line 42000 is currently known. The guard is retained
 * and yields nil, because a guard that has to be re-invented is a guard that
 * will not be.
 */

import { loadCorpus } from "@opencantax/opentax-core";
import type { CorpusInput, LoadedCorpus, Rule } from "@opencantax/opentax-core";
import { facts } from "./facts.js";
import { amtRules } from "./rules/amt.js";
import { capitalGainsRules } from "./rules/capital-gains.js";
import { ccbRules } from "./rules/ccb.js";
import { cwbRules } from "./rules/cwb.js";
import { cppSelfEmployedRules } from "./rules/cpp-self-employed.js";
import { dependantCreditRules, politicalContributionRules } from "./rules/dependant-credits.js";
import { deductionRules, otherDeductionLineRules } from "./rules/deductions.js";
import { deferredFeatureRules } from "./rules/deferred-features.js";
import { dividendTaxCreditRules } from "./rules/dividend-tax-credit.js";
import { dividendRules } from "./rules/dividends.js";
import { donationRules } from "./rules/donations.js";
import { gstCreditRules } from "./rules/gst-credit.js";
import { incomeRules, otherIncomeLineRules, otherPaymentsRules } from "./rules/income.js";
import { netTaxRules } from "./rules/net-tax.js";
import { albertaRules } from "./rules/provincial/alberta.js";
import { britishColumbiaRules } from "./rules/provincial/british-columbia.js";
import { saskatchewanRules } from "./rules/provincial/saskatchewan.js";
import { manitobaRules } from "./rules/provincial/manitoba.js";
import { newBrunswickRules } from "./rules/provincial/new-brunswick.js";
import { novaScotiaRules } from "./rules/provincial/nova-scotia.js";
import { territoryRules } from "./rules/provincial/territories.js";
import { atlanticRules } from "./rules/provincial/atlantic.js";
import { provincialDispatchRules } from "./rules/provincial/index.js";
import { ontarioRules } from "./rules/provincial/ontario.js";
import { nonRefundableCreditRules } from "./rules/non-refundable-credits.js";
import { quebecAbatementRules } from "./rules/quebec-abatement.js";
import { refundableCreditRules } from "./rules/refundable-credits.js";
import { socialBenefitsRepaymentRules } from "./rules/social-benefits-repayment.js";
import { splitIncomeRules } from "./rules/split-income.js";
import { step6Rules } from "./rules/step6.js";
import { taxBracketRules } from "./rules/tax-brackets.js";
import { topupCreditRules } from "./rules/topup-credit.js";
import { adjustedIncomeRules, taxableIncomeRules } from "./rules/taxable-income.js";

/**
 * Phase 2 rule files (docs/CANADA-CONVERSION.md), in dependency order.
 * Each lands as ./rules/<file>.ts exporting a Rule[] spread into `rules`.
 *
 * ── SLICE 1, LANDED: income → federal tax before credits ──
 * rules/income.ts             employment (s. 5), business (s. 9), interest
 *                             (para. 12(1)(c)), pensions/CPP/OAS/EI/RRSP
 *                             (s. 56(1), s. 146(8)), s. 3(a)-(b) aggregation
 * rules/dividends.ts          gross-up — eligible 38% (s. 82(1)(b)(ii)(D)),
 *                             non-eligible 15% (s. 82(1)(b)(i)(B))
 * rules/capital-gains.ts      1/2 inclusion (s. 38(a)); s. 38(b) losses and
 *                             the s. 3(b) netting, floored at nil; s. 111(1)(b)
 *                             carryforward capped by s. 111(1.1). ABILs refuse.
 * rules/deductions.ts         RRSP (s. 146(5)), union dues (para. 8(1)(i));
 *                             child care (s. 63) refuses when claimed
 * rules/taxable-income.ts     net income (s. 3(c)), taxable income (s. 2(2))
 * rules/tax-brackets.ts       s. 117(2) TY2025 — BLENDED 14.5% lowest rate
 *
 * Business income (s. 9) lives in income.ts rather than a separate
 * self-employment.ts; the Schedule 8 CPP computation is in
 * rules/cpp-self-employed.ts.
 *
 * ── SLICE 2, LANDED: credits → net federal tax ──
 * rules/non-refundable-credits.ts  s. 118 family at the 14.5% appropriate
 *                             percentage (s. 248(1)) — BPA with the
 *                             s. 118(1.1) phase-out, spousal, age, pension,
 *                             disability, tuition, student loan interest,
 *                             CPP/EI (s. 118.7), Canada employment
 *                             (s. 118(10), $1,471 per CRA guide 5000-G p37)
 *                             and medical (s. 118.2, floor = lesser of $2,834
 *                             and 3% of net income, per 5006-R lines 108-109)
 * rules/donations.ts          s. 118.1(3) three tiers incl. the income-capped
 *                             33% tranche; the 75% limit refuses
 * rules/dividend-tax-credit.ts s. 121 — 6/11 eligible, 9/13 non-eligible
 * rules/cpp-self-employed.ts  Schedule 8 — YMPE $71,300 / YAMPE $81,200,
 *                             base 9.9% / CPP1 2% / CPP2 8%; Part 5 shares the
 *                             ceiling across employment and self-employment
 * rules/topup-credit.ts       line 34990, NEW for 2025 — restores a 15% rate
 *                             on credits above the first bracket threshold
 * rules/social-benefits-repayment.ts  OAS recovery tax (s. 180.2), base
 *                             amount $93,454
 * rules/cwb.ts                s. 122.7 refundable CWB (line 45300), standard
 *                             amounts; AB/QC/NU refuse under s. 122.71
 * rules/quebec-abatement.ts   line 44000 — 16.5% of the s. 120(4) base, being
 *                             3% (ITA 120(2)) + 8.5 + 5 units (FPFAA 27(2),(3))
 * rules/net-tax.ts            line 42000; the completeness guard (now empty)
 * rules/step6.ts              lines 43500 to 48500 — total payable, total
 *                             credits, and refund or balance owing. The whole
 *                             step was missing until 2026-08-03, which is why
 *                             `incomeTaxDeducted` sat in the catalogue with
 *                             nothing reading it. DEFAULT_TARGET is still
 *                             line 42000; ask for ca.federal.refund or
 *                             ca.federal.balance_owing for the bottom line.
 *
 * ── STILL OUTSTANDING ──
 * rules/deductions.ts s. 63 is COMPLETE as of 2026-08-01 — (1), (2) and (3)
 *   all compute. One approximation remains, stated in the file: "supporting
 *   person" keys on the spouse limb of the s. 63(3) definition, so a
 *   non-spouse supporting person (a co-resident who claimed the child under
 *   s. 118) is not detected.
 * rules/social-benefits-repayment.ts is COMPLETE as of 2026-08-01: line 23500
 *   is the sum of the OAS recovery tax (s. 180.2) and the EI benefit repayment
 *   (EI Act s. 145), and both compute. Nothing outstanding.
 * TODO(rules/tax-brackets.ts): TY2026 still refuses, deliberately. The
 *   thresholds ARE now published and pinned, and the 2026 lowest rate is
 *   settled at 14% — see docs/research/ty2026-readiness.md. What blocks the
 *   year is CRA's 2026 T1 package, which cannot exist before January 2027.
 *   Do not author a PARTIAL 2026 set; §5 of that note says why.
 * rules/quebec-abatement.ts is COMPLETE. D6 closed 2026-08-01 and the s. 120(2)
 *   apportionment closed with it: `hasPermanentEstablishmentOutsideProvince`
 *   and `incomeEarnedInProvinceOfResidence` carry the Form T2203 allocation,
 *   and the ratio is 1 only for a filer who says they have no out-of-province
 *   establishment — which is asked, not assumed.
 * rules/amt.ts: the minimum tax CARRYOVER (s. 120.2, line 40427) LANDED
 *   2026-08-03 — the balance is attested (`minimumTaxCarryoverAvailable`), as
 *   every CRA-tracked carryforward in this corpus is, and all twelve
 *   provincial Forms 428 take their own percentage of it.
 * rules/cwb.ts: the SECONDARY EARNER EXEMPTION (Schedule 6 line 14, $16,386)
 *   LANDED 2026-08-03, together with adjusted family net income — and the
 *   second of those fixed a defect in the opposite direction. The phase-out
 *   had measured on the taxpayer's own net income where Schedule 6 line 13
 *   adds BOTH columns, which OVERSTATED the benefit for couples. AB/QC/NU
 *   landed 2026-08-01 from CRA forms 5009-S6 / 5014-S6 / 5005-S6; their
 *   amounts remain absent from every legal instrument and always will be.
 *
 * Benefits (milestone 2) — ALL LANDED:
 * rules/taxable-income.ts  adjusted income (s. 122.6), the base every
 *                          income-tested benefit measures on
 * rules/ccb.ts             Canada Child Benefit and CDB (ss. 122.6, 122.61)
 * rules/gst-credit.ts      GST/HST credit (s. 122.5(3.005))
 *
 * ── STATED APPROXIMATIONS, all of them understatements of relief ──
 * rules/non-refundable-credits.ts: the s. 118.61 tuition CARRYFORWARD and the
 *   transfer OUT to a parent or spouse (s. 118.9) are not modelled — the fact
 *   holds the current year's fees only. The RECEIVING side of a s. 118.9
 *   transfer is modelled, at line 32400.
 * rules/taxable-income.ts: of the s. 122.6 exclusions, the s. 79 surrender
 *   gains, the ss. 40(3.21) gain and the paras. 20(1)(ww) / 60(y) / 60(z)
 *   deductions are not expressible in this catalogue. Each would need the
 *   income or deduction it excludes to be modelled first.
 * rules/taxable-income.ts: para. 3(d) LANDED 2026-08-03, so a current-year
 *   loss from an office, employment, business or property can now be entered.
 *   Every income fact still carries `min: "0"` and that is correct, not a
 *   limitation: s. 3 is one-directional, para. (a) totals only the sources
 *   that produced income and para. (d) subtracts the losses one step later.
 *   The s. 111(1)(a) non-capital loss of OTHER years remains attested, as
 *   every CRA-tracked balance in this corpus is.
 */
export const rules: Rule[] = [
  // Dependency order: income sources, then aggregation, then deductions,
  // then the net/taxable income chain, then tax. Order is documentary — the
  // engine resolves rule references by id — but keeping it honest makes the
  // chain readable in the file as well as in a proof.
  ...incomeRules,
  ...otherPaymentsRules,
  ...otherIncomeLineRules,
  ...dividendRules,
  ...capitalGainsRules,
  ...deductionRules,
  ...otherDeductionLineRules,
  ...taxableIncomeRules,
  ...adjustedIncomeRules,
  ...taxBracketRules,
  ...dependantCreditRules,
  ...politicalContributionRules,
  ...nonRefundableCreditRules,
  ...donationRules,
  ...dividendTaxCreditRules,
  ...cppSelfEmployedRules,
  ...topupCreditRules,
  // AMT must follow the credit rules it reads (s. 127.531) and precede
  // net-tax, which now takes both line 42900 and the AMT excess from it.
  ...splitIncomeRules,
  ...amtRules,
  ...quebecAbatementRules,
  ...cwbRules,
  ...gstCreditRules,
  ...ccbRules,
  ...refundableCreditRules,
  ...deferredFeatureRules,
  ...socialBenefitsRepaymentRules,
  ...netTaxRules,
  ...ontarioRules,
  ...britishColumbiaRules,
  ...albertaRules,
  ...saskatchewanRules,
  ...manitobaRules,
  ...newBrunswickRules,
  ...novaScotiaRules,
  ...territoryRules,
  ...atlanticRules,
  ...provincialDispatchRules,
  // Step 6 last: it reads line 42800, which dispatches on the province.
  ...step6Rules,
];

export const corpusInput: CorpusInput = {
  name: "@opencantax/corpus-ca-federal",
  version: "0.1.0",
  rules,
  facts,
};

let cached: LoadedCorpus | null = null;

/** The validated, hashed corpus (computed once, cached). */
export function getCorpus(): LoadedCorpus {
  if (!cached) cached = loadCorpus(corpusInput);
  return cached;
}

/**
 * The top-level question this corpus answers: net federal tax (T1 line 42000).
 * Modelled as of Phase 2 slice 2. Floors at nil — the s. 118 credits are
 * NON-refundable, so they reduce tax to zero but never below it; a refund
 * arises from refundable credits and withholding, which line 42000 excludes.
 *
 * Pair it with `ca.federal.net_tax_completeness` for a return that may involve
 * an unmodelled additive component.
 */
export const DEFAULT_TARGET = "ca.federal.net_tax";

export { facts, PROVINCES, MARITAL_STATUSES } from "./facts.js";
