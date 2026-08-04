/**
 * The Part B block every provincial Form 428 shares.
 *
 * Each province's Part B is the SAME LADDER of credit amounts — basic
 * personal, age, spouse, eligible dependant, pension, disability, CPP/EI,
 * student loan interest, tuition, medical — totalled and multiplied by that
 * province's lowest tax rate, with donations added at their own two rates.
 * Only the numbers move. Writing it out twelve times invites twelve different
 * bugs, and it did: the age amount was given at its full maximum in both
 * Ontario and British Columbia, and the pension amount was gated on being 65,
 * neither of which is the law.
 *
 * THE AGE AMOUNT PHASES OUT. Every province's Worksheet 428 line 58080 has
 * the same three-line shape as federal s. 118(2) — a maximum, an income
 * threshold and a 15% reduction rate — with per-province numbers (Ontario
 * $6,223 over $46,330; BC $5,799 over $43,169; Alberta $6,221 over $46,308).
 * The 15% is common to all of them. Giving the maximum unconditionally
 * overstates the credit for every senior above the threshold.
 *
 * THE PENSION AMOUNT IS NOT AGE-GATED. Federal s. 118(3), which the provinces
 * mirror, is the lesser of the maximum and eligible pension income, with no
 * age condition at all — a 60-year-old drawing a registered pension plan
 * annuity qualifies. The federal rule in non-refundable-credits.ts had this
 * right; the two provincial copies did not.
 *
 * The medical floor is the lesser of a per-province ceiling and 3% of net
 * income, and the 3% likewise holds in every jurisdiction — it is the ceiling
 * that moves.
 */

import type { Expr } from "@opencantax/opentax-core";
import type { RateLit } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });

/** Dollars to integer cents. Provincial amounts are always whole dollars. */
export const c = (dollars: number): string => String(BigInt(dollars) * 100n);

export const excess = (left: Expr, right: Expr): Expr => ({
  kind: "max0",
  arg: { kind: "sub", left, right },
});

/** Married or common-law — the gate the Ontario spouse amount was missing. */
export const hasSpouse: Expr = {
  kind: "or",
  args: [
    { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "married" } },
    { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "common-law" } },
  ],
};

export interface PartBAmounts {
  /** Line 58040 basic personal amount. */
  basicPersonal: number;
  /** Line 58080 maximum, and the Worksheet 428 income threshold it phases out over. */
  ageMax: number;
  ageThreshold: number;
  /** Line 18 spouse base. Most provinces equal the BPA; some do not. */
  spouseBase: number;
  /**
   * Line 58120 cap, where the province states one. BC caps the spouse claim
   * at $11,073 against a $12,181 base; Alberta states no cap at all.
   */
  spouseMax?: number;
  /** Line 58360 pension income maximum. NOT age-gated. */
  pensionMax: number;
  /** Line 58440 disability amount for self. */
  disability: number;
  /**
   * Line 58440's UNDER-18 supplement and the child-care/attendant-care
   * threshold that reduces it, from the province's own Worksheet 428. Omit for
   * Yukon, which takes the federal amount whole.
   */
  disabilitySupplement?: number;
  disabilityCareThreshold?: number;
  /** The dollar ceiling in "whichever is less: $X or 3% of net income". */
  medicalCeiling: number;
  /** The province's lowest tax rate — Part B's multiplier. */
  creditRate: RateLit;
  /** Donations: first $200 at the credit rate, the rest at this one. */
  donationTopRate: RateLit;
  /**
   * Alberta gives 60% on the first $200 rather than its 8% credit rate — the
   * only province that departs from the pattern. Defaults to `creditRate`.
   */
  donationFirstRate?: RateLit;
  /**
   * Amounts a single province adds to the ladder — Saskatchewan's senior
   * supplementary amount and its per-child amount, Manitoba's family tax
   * benefit, and so on. They enter the PRE-RATE total, so they are credited
   * at the province's rate along with everything else.
   */
  extraAmounts?: Expr[];
  /**
   * Ontario, Alberta and Saskatchewan have NO line 58600 — their Forms 428
   * carry no tuition transfer from a child or grandchild at all. Set false
   * for those three; every other jurisdiction has the line.
   */
  hasTuitionTransferFromChild?: boolean;
  /**
   * Ontario and British Columbia fold the infirm-dependant amount into a
   * single combined caregiver amount and have no separate line 58200. Set
   * false for those two.
   */
  hasSeparateInfirmDependantLine?: boolean;
}

/**
 * Build the Part B total: the credit-rate block plus donations at their own
 * two rates. Returns an Expr for a rule's `formula`; the caller supplies the
 * citation and any province-specific additions.
 */
/**
 * The PRE-RATE total of the Part B amounts — line 52 on Alberta's form, the
 * figure carried at line 58800 and multiplied by the credit rate afterwards.
 *
 * Exported because Alberta's supplemental tax credit measures on the AMOUNTS,
 * not on the credit: reading `non_refundable_credits` there applies the 8%
 * twice and yields nil, since 8% of an 8% credit never reaches the $4,800
 * base. Donations are excluded, as they are on the form — they are credited
 * after the rate, at their own rates.
 */
export function partBAmountsTotal(a: PartBAmounts): Expr {
  const spouseClaim = (base: number, dependantIncome: string): Expr => {
    const raw = excess(money(c(base)), fact(dependantIncome));
    return a.spouseMax === undefined ? raw : { kind: "min", args: [money(c(a.spouseMax)), raw] };
  };

  return {
    kind: "add",
    args: [
      money(c(a.basicPersonal)),
      // s. 118(2)'s provincial mirror: the maximum reduced by 15% of net
      // income above the threshold, floored at nil.
      {
        kind: "if",
        cond: fact("isAge65OrOlder"),
        then: excess(money(c(a.ageMax)), {
          kind: "mulRate",
          base: excess(rule("ca.federal.net_income"), money(c(a.ageThreshold))),
          rate: { num: "15", den: "100" },
          round: "half-up",
        }),
        else: money("0"),
      },
      { kind: "if", cond: hasSpouse, then: spouseClaim(a.spouseBase, "spouseNetIncome"), else: money("0") },
      {
        kind: "if",
        cond: fact("hasEligibleDependant"),
        then: spouseClaim(a.spouseBase, "eligibleDependantNetIncome"),
        else: money("0"),
      },
      // No age condition — s. 118(3) has none.
      { kind: "min", args: [money(c(a.pensionMax)), fact("taxablePensionIncome")] },
      // Line 58440, with the under-18 supplement each province states on its
      // own worksheet. Saskatchewan is the outlier: its supplement equals its
      // base ($13,986 each), so an under-18 claimant there can reach double.
      {
        kind: "if",
        cond: fact("hasDisabilityTaxCert"),
        then: {
          kind: "add",
          args: [
            money(c(a.disability)),
            a.disabilitySupplement === undefined
              ? money("0")
              : {
                  kind: "if",
                  cond: fact("isUnder18ForDisabilityAmount"),
                  then: excess(money(c(a.disabilitySupplement)), excess(fact("childCareAndAttendantCareExpensesClaimed"), money(c(a.disabilityCareThreshold ?? 0)))),
                  else: money("0"),
                },
          ],
        },
        else: money("0"),
      },
      fact("cppContributionsPaid"),
      fact("eiPremiumsPaid"),
      fact("studentLoanInterest"),
      fact("tuitionFees"),
      // The caregiver and transfer lines every Form 428 carries. All are
      // ATTESTED: each province computes them per dependant against that
      // dependant's income using its OWN base and maximum — Ontario's
      // disability transfer works from $10,298, BC's from $9,699, Alberta's
      // from $17,219 — so neither the federal figure nor another province's
      // can be reused, and a per-dependant income list is not expressible
      // here. Only one province's figures are ever needed, because a filer is
      // resident in exactly one.
      //
      // Omitting them was an UNDERSTATEMENT of credit in every province.
      fact("provincialCaregiverAmount"), //              58185 / 58175 / 58400
      ...(a.hasSeparateInfirmDependantLine === false ? [] : [fact("provincialInfirmDependantAmount")]), // 58200
      fact("provincialDisabilityTransferredAmount"), //                  58480
      ...(a.hasTuitionTransferFromChild === false ? [] : [fact("provincialTuitionTransferredAmount")]), // 58600
      fact("provincialAmountsTransferredFromSpouse"), //                 58640
      // Line 58729. ATTESTED as the allowable figure the worksheet produces:
      // the floor is applied per dependant against THAT dependant's own net
      // income, which no fact here can hold.
      fact("medicalExpensesOtherDependants"), //                         58729
      excess(fact("medicalExpenses"), {
        kind: "min",
        args: [
          money(c(a.medicalCeiling)),
          { kind: "mulRate", base: rule("ca.federal.net_income"), rate: { num: "3", den: "100" }, round: "half-up" },
        ],
      }),
      ...(a.extraAmounts ?? []),
    ],
  };
}

/**
 * Build the Part B total: the amounts at the province's credit rate, plus
 * donations at their own two rates. Returns an Expr for a rule's `formula`;
 * the caller supplies the citation and any province-specific additions.
 */
export function partB(a: PartBAmounts): Expr {
  return {
    kind: "add",
    args: [
      { kind: "mulRate", base: partBAmountsTotal(a), rate: a.creditRate, round: "half-up" },
      {
        kind: "mulRate",
        base: { kind: "min", args: [money(c(200)), rule("ca.federal.total_gifts")] },
        rate: a.donationFirstRate ?? a.creditRate,
        round: "half-up",
      },
      {
        kind: "mulRate",
        base: excess(rule("ca.federal.total_gifts"), money(c(200))),
        rate: a.donationTopRate,
        round: "half-up",
      },
    ],
  };
}

/**
 * "Adjusted family income" as the provincial low-income tax reductions define
 * it — the filer's net income plus the spouse's, where there is one.
 *
 * New Brunswick, Nova Scotia, Prince Edward Island and Newfoundland all
 * measure their reductions on this rather than on line 23600 alone, which is
 * why a single filer and a one-earner couple on the same income get different
 * answers. The forms then subtract the universal child care benefit and
 * registered disability savings plan income. BOTH ARE NOW MODELLED, as of
 * 2026-08-03 — `ca.federal.adjusted_income` applies the s. 122.6 exclusions,
 * so a filer with either gets the reduction the form gives them. This helper
 * previously read line 23600 directly and carried a note claiming the omission
 * could only understate the reduction; that was wrong in both directions,
 * because neither amount was representable as income at all.
 */
export const adjustedFamilyIncome: Expr = {
  kind: "add",
  args: [
    rule("ca.federal.adjusted_income_for_benefits"),
    { kind: "if", cond: hasSpouse, then: fact("spouseNetIncome"), else: money("0") },
  ],
};

/**
 * The common low-income tax reduction shape: a sum of flat per-person
 * amounts, reduced by a rate applied to adjusted family income above a base,
 * floored at nil and then capped at the tax it reduces.
 *
 * NB, NS and PE all use it with different amounts; the cap matters because
 * these are reductions, not refundable credits.
 */
export function lowIncomeReduction(opts: {
  amounts: Expr[];
  /** Cap on the summed amounts, where the form states one (NB $1,604, NS $600). */
  amountsCap?: number;
  base: number;
  rate: RateLit;
  /** The rule id of the tax this reduction is capped at. */
  taxRuleId: string;
}): Expr {
  const total: Expr = { kind: "add", args: opts.amounts };
  return {
    kind: "min",
    args: [
      rule(opts.taxRuleId),
      excess(
        opts.amountsCap === undefined ? total : { kind: "min", args: [money(c(opts.amountsCap)), total] },
        {
          kind: "mulRate",
          base: excess(adjustedFamilyIncome, money(c(opts.base))),
          rate: opts.rate,
          round: "half-up",
        },
      ),
    ],
  };
}

/**
 * The Part C credits every Form 428 applies AFTER the Part B credit total —
 * against tax itself, so each is worth its face value rather than the
 * province's credit rate.
 *
 * THE MINIMUM TAX CARRYOVER IS THE ONLY ONE THAT CAN BE COMPUTED. Every
 * jurisdiction takes a stated percentage of the SAME federal figure, T1 line
 * 40427, and the percentages are all over the place: Ontario 24.63%, BC 34.9%,
 * Alberta 35%, Yukon 44.14%, NT and Nunavut 45%, Saskatchewan and Manitoba
 * 50%, New Brunswick 57%, Nova Scotia and PEI 57.5%, Newfoundland 60%. They
 * are read from each form, never inferred from the province's tax rates.
 *
 * The other three are ATTESTED. The political contribution credit has
 * different tier thresholds AND a different maximum in every jurisdiction
 * ($500 to $1,000); the labour-sponsored and venture capital credits each rest
 * on a slip or a provincial form; and the provincial foreign tax credit comes
 * from Form T2036, whose apportionment depends on the federal s. 126 credit
 * already claimed.
 *
 * Subtracting the total once and flooring once is equivalent to the form's
 * sequence of floored subtractions, because max0(max0(x − a) − b) is
 * max0(x − a − b) whenever a and b are non-negative — which they are.
 */
export function partCCredits(minimumTaxCarryoverRate: RateLit): Expr {
  return {
    kind: "add",
    args: [
      {
        kind: "mulRate",
        base: rule("ca.federal.minimum_tax_carryover"),
        rate: minimumTaxCarryoverRate,
        round: "half-up",
      },
      fact("provincialPoliticalContributionCredit"),
      fact("provincialLabourSponsoredCredit"),
      fact("provincialForeignTaxCredit"),
      // The last few Part C credits with no line of their own — Ontario's and
      // Nova Scotia's farm donation credits, BC's logging and food donation
      // credits, Saskatchewan's T1237 and Newfoundland's direct equity and
      // resort property credits. One attested total; see the fact.
      fact("provincialOtherTaxCredits"),
    ],
  };
}


/**
 * Provincial tax on split income — line 61510 of every Form 428 (Form T1206).
 *
 * The province's own HIGHEST marginal rate applied to the same s. 120.4(1)
 * split income the federal tax uses. There is no provincial equivalent of the
 * s. 120.4(3) floor, so the credit-ordering on each form is the whole story —
 * and the forms do NOT agree on it:
 *
 *   ELEVEN jurisdictions add line 61510 immediately after tax on taxable
 *   income, BEFORE the non-refundable credits come off, so credits can absorb
 *   it.
 *
 *   ONTARIO adds it AFTER the credits (its line 54 follows line 53, which is
 *   already net of them) and then SUBTRACTS IT BACK OUT at line 64 before
 *   computing the surtax — Ontario does not charge surtax on split income.
 *
 * That is why this is a helper rather than something folded into partB: where
 * it lands is a per-jurisdiction fact, read from each form.
 */
export function taxOnSplitIncome(topRate: RateLit): Expr {
  return { kind: "mulRate", base: fact("splitIncome"), rate: topRate, round: "half-up" };
}
