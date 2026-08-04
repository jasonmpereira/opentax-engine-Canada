/**
 * The dependant, caregiver, volunteer and transfer credits — T1 Step 5 Part B
 * lines 30400, 30425, 30450, 30500, 31220, 31240, 31270, 31285, 31300, 31800,
 * 32400 and 32600.
 *
 * ALL OF THESE WERE MISSING, and every one of them understated a credit and so
 * OVERSTATED tax. The worst was line 30400: the amount for an ELIGIBLE
 * DEPENDANT was not modelled federally at all, even though every provincial
 * Form 428 in this corpus already claimed its own version. A single parent was
 * getting provincial relief and no federal relief — worth $16,129 of amount,
 * or $2,338.71 of federal credit at the 14.5% appropriate percentage.
 *
 * HOW paras. 118(1)(a) AND (b) SPLIT ACROSS THE RETURN. Both are written as
 * "the total of (i) the basic personal amount and (ii) the amount determined
 * by the formula C + C.01 − C.1", where C.01 is ALSO the basic personal
 * amount. Read naively that is two basic personal amounts. It is not: para.
 * (c) gives the standalone basic personal amount only to an individual NOT
 * entitled under (a) or (b), so the return puts limb (i) on line 30000 and
 * limb (ii) on line 30300 or 30400. Schedule 5 confirms it — line 1 is the
 * amount from line 30000, line 2 adds $2,687 where the person is infirm, and
 * the dependant's net income comes off. So the line 30300/30400 claim is
 *
 *     basic personal amount + $2,687 (if infirm) − the person's net income
 *
 * floored at nil, which is what these rules compute.
 *
 * (a) AND (b) ARE MUTUALLY EXCLUSIVE. Para. (b) opens "in the case of an
 * individual who does not claim a deduction for the year because of paragraph
 * 118(1)(a)" and requires the individual to be unmarried or not living with
 * and not supported by a spouse. So the eligible dependant amount is gated on
 * NOT having a spouse — without that gate a married filer would collect both.
 *
 * THE VOLUNTEER CREDITS ARE ONE CREDIT, NOT TWO. s. 118.06(2) and s. 118.07(2)
 * each give $6,000, and each counts hours of EITHER kind toward the 200-hour
 * test, but s. 118.07(2)(c) allows the search and rescue claim only if the
 * individual "has not deducted an amount under section 118.06 for the year".
 * A firefighter who also volunteers in search and rescue gets $6,000, not
 * $12,000.
 *
 * ADOPTION EXPENSES REFUSE, deliberately and conditionally. s. 118.01(2) caps
 * the claim at an indexed amount, and its TY2025 figure is in no pinned source
 * here: the statute carries the 2017-base $15,000, the T1 line states no
 * maximum, the guide's line 31300 entry gives none, and CRA's indexation page
 * — already pinned for the age, disability, employment and caregiver amounts —
 * does not list it. Writing $15,000 would understate the cap and writing a
 * remembered figure would be a guess. The refusal fires only when adoption
 * expenses are actually claimed, so ordinary returns are unaffected.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });
const c = (dollars: number): string => String(BigInt(dollars) * 100n);
const excess = (left: Expr, right: Expr): Expr => ({ kind: "max0", arg: { kind: "sub", left, right } });

const ITA = "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html";
const SRC = "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.); CRA form 5006-R (2025) Step 5, Schedule 5 (5000-S5)";

/** Married or in a common-law partnership. */
const hasSpouse: Expr = {
  kind: "or",
  args: [
    { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "married" } },
    { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "common-law" } },
  ],
};

/**
 * The infirm augment in paras. 118(1)(a) and (b) — element C and element D.
 * The statute says $2,150; that is the 2017-base amount which s. 117.1 indexes,
 * and CRA's Schedule 5 states the TY2025 figure as $2,687.
 */
const INFIRM_AUGMENT = 2687;
/** Schedule 5 lines 30425 and 30450: base $28,798, claim capped at $8,601. */
const CAREGIVER_BASE = 28798;
const CAREGIVER_MAX = 8601;

export const dependantCreditRules: Rule[] = [
  {
    id: "ca.federal.eligible_dependant_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Amount for an eligible dependant (line 30400)",
    citation: {
      source: SRC,
      section: "para. 118(1)(b)",
      url: ITA,
      excerpt:
        "(b) in the case of an individual who does not claim a deduction for the year because of paragraph 118(1)(a) and who, at any time in the year, (i) is (A) a person who is unmarried and who does not live in a common-law partnership … and (ii) … maintains a self-contained domestic establishment (in which the individual lives) and actually supports in that establishment a person who, at that time, is … (D) except in the case of a parent or grandparent of the individual, either under 18 years of age or so dependent by reason of mental or physical infirmity, an amount equal to the total of (iii) the basic personal amount of the individual for the year, and (iv) the amount determined by the formula D + D.01 − D.1 where D is (A) $2,150 if [the dependent person is 18 or older and infirm] … and (B) in any other case, nil, D.01 is the basic personal amount of the individual for the year, and D.1 is the dependent person's income for the year",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // GATED ON NOT HAVING A SPOUSE — para. (b) is available only to an
    // individual who does not claim under para. (a). Without the gate a
    // married filer collects the spouse amount AND this one.
    formula: {
      kind: "if",
      cond: { kind: "and", args: [fact("hasEligibleDependant"), { kind: "not", arg: hasSpouse }] },
      then: excess(
        {
          kind: "add",
          args: [
            rule("ca.federal.basic_personal_amount"),
            { kind: "if", cond: fact("eligibleDependantIsInfirm"), then: money(c(INFIRM_AUGMENT)), else: money("0") },
          ],
        },
        fact("eligibleDependantNetIncome"),
      ),
      else: money("0"),
    },
  },
  {
    id: "ca.federal.canada_caregiver_amount_spouse_or_dependant",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada caregiver amount for a spouse or eligible dependant 18 or older (line 30425)",
    citation: {
      source: SRC,
      section: "para. 118(1)(d)",
      url: ITA,
      excerpt:
        "Base amount [$28,798] … Net income for this person from line 23600 of their return … Line 1 minus line 2 (if negative, enter \"0\") (maximum $8,601) … Amount claimed on line 30300 or line 30400 of your return, if applicable … Allowable amount for this person [Schedule 5, line 30425]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Schedule 5 subtracts what was ALREADY claimed at line 30300 or 30400 for
    // the same person, so the two amounts do not stack: the caregiver amount
    // tops the spousal claim up to $8,601, it does not add $8,601 to it. For a
    // spouse with little income the line 30300 claim already exceeds $8,601 and
    // this yields nil, which is why it bites hardest where the dependant's
    // income is high enough to have eaten the spousal claim.
    formula: {
      kind: "if",
      cond: {
        kind: "or",
        args: [
          { kind: "and", args: [hasSpouse, fact("spouseIsDependentDueToInfirmity")] },
          {
            kind: "and",
            args: [
              fact("hasEligibleDependant"),
              fact("eligibleDependantIsInfirm"),
              fact("eligibleDependantIsAge18OrOlder"),
              { kind: "not", arg: hasSpouse },
            ],
          },
        ],
      },
      then: {
        kind: "if",
        cond: hasSpouse,
        then: excess(
          { kind: "min", args: [money(c(CAREGIVER_MAX)), excess(money(c(CAREGIVER_BASE)), fact("spouseNetIncome"))] },
          rule("ca.federal.spouse_amount"),
        ),
        else: excess(
          {
            kind: "min",
            args: [money(c(CAREGIVER_MAX)), excess(money(c(CAREGIVER_BASE)), fact("eligibleDependantNetIncome"))],
          },
          rule("ca.federal.eligible_dependant_amount"),
        ),
      },
      else: money("0"),
    },
  },
  {
    id: "ca.federal.canada_caregiver_amount_other_dependants",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada caregiver amount for other infirm dependants 18 or older (line 30450)",
    citation: {
      source: SRC,
      section: "para. 118(1)(d)",
      url: ITA,
      excerpt:
        "Base amount [$28,798] … Infirm dependant's net income from line 23600 of their return … (maximum $8,601) … Enter on line 30450 of your return the total of allowable amounts claimed for all dependants. [Schedule 5, line 30450]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // ATTESTED as a total. Schedule 5 computes this per dependant — the lesser
    // of $8,601 and $28,798 less THAT dependant's net income — and a
    // per-dependant income list is not expressible in this fact catalogue.
    // Deriving it from a count alone would assume every dependant had nil
    // income and OVERSTATE the credit, which is the wrong direction to err.
    formula: fact("canadaCaregiverAmountOtherDependants"),
  },
  {
    id: "ca.federal.canada_caregiver_amount_infirm_children",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada caregiver amount for infirm children under 18 (line 30500)",
    citation: {
      source: SRC,
      section: "para. 118(1)(b.1)",
      url: ITA,
      excerpt:
        "(b.1) $2,150 for each child, who is under the age of 18 years at the end of the taxation year, of the individual and who, by reason of mental or physical infirmity, is likely to be, for a long and continuous period of indefinite duration, dependent on others for significantly more assistance in attending to the child's personal needs and care, when compared to children of the same age",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // A flat per-child amount with no income test, so unlike line 30450 it CAN
    // be derived from a count. $2,150 is the 2017-base figure the statute
    // carries; $2,687 is CRA's TY2025 indexed figure, stated on the return
    // itself at line 30499.
    formula: { kind: "mulInt", base: money(c(INFIRM_AUGMENT)), count: fact("numInfirmChildrenUnder18") },
  },
  {
    id: "ca.federal.volunteer_service_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Volunteer firefighters' and search and rescue volunteers' amount (lines 31220, 31240)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 118.06, 118.07",
      section: "ss. 118.06(2), 118.07(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.06.html",
      excerpt:
        "(2) For the purpose of computing the tax payable under this Part for a taxation year by an individual who performs eligible volunteer firefighting services in the year, there may be deducted the amount determined by multiplying $6,000 by the appropriate percentage for the taxation year if the individual (a) performs in the year not less than 200 hours of service each of which is an hour of (i) eligible volunteer firefighting service for a fire department, or (ii) eligible search and rescue volunteer service for an eligible search and rescue organization … [s. 118.07(2)(c) further requires that the individual] has not deducted an amount under section 118.06 for the year",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // ONE $6,000 amount, not two. s. 118.07(2)(c) bars the search and rescue
    // claim to anyone who claimed under s. 118.06, so the two lines are
    // alternatives rather than a pair.
    //
    // THE HOURS ARE ADDED, which is why this reads hours and not a yes/no.
    // s. 118.06(2)(a) requires 200 hours "each of which is an hour of (i)
    // eligible volunteer firefighting service ... or (ii) eligible search and
    // rescue volunteer service", and s. 118.07(2)(a) says the same in the
    // other order. So 120 firefighting hours plus 90 search and rescue hours
    // qualifies. A pair of booleans could not express that, and until
    // 2026-08-03 this corpus carried exactly that approximation and
    // understated the credit for anyone who split their volunteering.
    //
    // $6,000 is on the face of ss. 118.06(2) and 118.07(2) and is NOT in the
    // s. 117.1(2) list of indexed amounts, so the rule is open-ended rather
    // than year-versioned.
    formula: {
      kind: "if",
      cond: {
        kind: "cmp",
        op: "ge",
        left: { kind: "add", args: [fact("volunteerFirefighterHours"), fact("searchAndRescueVolunteerHours")] },
        right: { kind: "int", value: "200" },
      },
      then: money(c(6000)),
      else: money("0"),
    },
  },
  {
    id: "ca.federal.home_buyers_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Home buyers' amount (line 31270)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.05; CRA form 5006-R (2025) line 31270",
      section: "s. 118.05",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.05.html",
      excerpt: "Home buyers' amount (maximum $10,000) [T1 line 31270]",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // A flat claim, not a proportion of the purchase price. Whether the home
    // and the individual qualify is attested; the amount is not.
    formula: { kind: "if", cond: fact("claimsHomeBuyersAmount"), then: money(c(10000)), else: money("0") },
  },
  {
    id: "ca.federal.home_accessibility_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Home accessibility expenses (line 31285)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.041; CRA form 5006-R (2025) line 31285",
      section: "s. 118.041(3)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.041.html",
      excerpt: "Home accessibility expenses (use Federal Worksheet) (maximum $20,000) [T1 line 31285]",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: { kind: "min", args: [money(c(20000)), fact("homeAccessibilityExpenses")] },
  },
  {
    id: "ca.federal.adoption_expenses_amount",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Adoption expenses (line 31300)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.01",
      section: "s. 118.01(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.01.html",
      excerpt:
        "(2) … there may be deducted the amount determined by the formula A × B where A is the appropriate percentage for the taxation year; and B is the lesser of (a) $15,000, and (b) the amount determined by the formula C − D where C is the total of all eligible adoption expenses in respect of the eligible child, and D is the total of all amounts each of which is the amount of a reimbursement or any other form of assistance",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // $15,000 is the base-year figure on the face of s. 118.01(2); s. 117.1
      // indexes it, and $19,580 is the TY2025 result.
      //
      // SOURCED DIFFERENTLY FROM EVERY OTHER AMOUNT IN THIS CORPUS, and the
      // difference is worth stating. CRA does NOT publish this on its
      // indexation page, the T1 line states no maximum and the guide's line
      // 31300 entry gives none, so it cannot be pinned from the documents in
      // docs/sources or docs/reference-local. This rule REFUSED for that
      // reason until 2026-08-03, when three independent sources were found to
      // agree exactly — H&R Block Canada's line 31300 help page states it
      // verbatim ("For tax year 2025, the maximum claimable amount for each
      // child is $19,580"), with TaxTron and Formusa Zuccaro LLP concurring.
      // CRA's own page returns HTTP 403 from this environment.
      //
      // The arithmetic check is the reason the figure is trustworthy AND the
      // reason it was never written from memory: $19,580 / 1.027 is
      // $19,065.2, so TY2024 was $19,065 — not the $19,066 first assumed
      // here, which would have indexed to $19,581. A dollar out, and it would
      // have been invisible.
      maximumPerChild: { value: c(19580), type: "money" },
    },
    // THE MAXIMUM IS PER ELIGIBLE CHILD, not per return — s. 118.01(2) is
    // written "in respect of the eligible child" and the credit is claimed
    // once for each. A per-child expense list is not expressible here, so the
    // fact carries the figure CRA's line 31300 instruction asks for, which
    // already has the per-child cap applied, and the ceiling below is a GUARD
    // on that figure rather than the computation itself. Entered as CRA
    // directs, it never binds; entered as a raw uncapped total it stops the
    // claim running away.
    formula: {
      kind: "min",
      args: [
        fact("adoptionExpenses"),
        { kind: "mulInt", base: { kind: "param", name: "maximumPerChild" }, count: fact("numAdoptedChildren") },
      ],
    },
  },
  {
    id: "ca.federal.disability_transferred_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Disability amount transferred from a dependant (line 31800)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.3(2); CRA Federal Worksheet (5000-D1, 2025)",
      section: "s. 118.3(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.3.html",
      excerpt:
        "Line 31800. Line 1. Base amount [$10,138] … Line 2. Maximum supplement [$5,914] … Line 4. Threshold for child care and attendant care expenses [$3,464] [CRA Federal Worksheet]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // ATTESTED. The worksheet computes this per dependant from the $10,138
    // base plus a $5,914 supplement where the dependant is under 18, reduced
    // by child care and attendant care expenses above $3,464 and by however
    // much of the credit the dependant needs against their own tax. None of
    // those inputs is expressible here, and all of them REDUCE the transfer,
    // so deriving it from the base would overstate.
    formula: fact("disabilityAmountTransferredFromDependant"),
  },
  {
    id: "ca.federal.tuition_transferred_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Tuition amount transferred from a child or grandchild (line 32400)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.9",
      section: "s. 118.9",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.9.html",
      excerpt:
        "Where for a taxation year the person designated in a return … there may be deducted in computing the individual's tax payable under this Part for the year the tuition … amount transferred to the individual",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // ATTESTED: the transferable amount is what the student does NOT need to
    // reduce their own tax to nil, capped at $5,000, and the student's return
    // is not in this corpus.
    formula: fact("tuitionAmountTransferredFromChild"),
  },
  {
    id: "ca.federal.amounts_transferred_from_spouse",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Amounts transferred from a spouse or common-law partner (line 32600)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.8; CRA Schedule 2 (5000-S2, 2025)",
      section: "s. 118.8",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.8.html",
      excerpt:
        "For the purpose of computing the tax payable under this Part for a taxation year by an individual who, at any time in the year, is a married person or a person who is in a common-law partnership … there may be deducted the amount determined by the formula A + B − C",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // ATTESTED via Schedule 2, which works from the SPOUSE's return: their
    // unused age, pension, disability and tuition amounts after reducing their
    // own tax to nil. Gated on actually having a spouse — s. 118.8 opens with
    // that condition.
    formula: {
      kind: "if",
      cond: hasSpouse,
      then: fact("amountsTransferredFromSpouse"),
      else: money("0"),
    },
  },
];

/**
 * The federal political contribution tax credit — T1 lines 40900 and 41000.
 *
 * A Part C credit against tax, so unlike everything above it is worth its face
 * value rather than the appropriate percentage of an amount.
 *
 * THE TIER TABLE SELF-VALIDATES. CRA's Federal Worksheet states each tier
 * twice over — as a rate AND as a running total: 75% from nil, then $300 plus
 * 50% above $400, then $475 plus 33.33% above $750. Those cumulative figures
 * are exactly what `brackets` with accumulate "exact" produces, which is the
 * same check the provincial rate tables get: 75% x $400 = $300, and
 * $300 + 50% x $350 = $475.
 *
 * The rate is 33.33%, not one third. CRA prints two decimal places and the
 * difference is real — at the $1,275 of contributions that reaches the cap,
 * a true third gives $650.00 and 33.33% gives $649.98. The $650 maximum
 * settles it either way, which is presumably why CRA can round the rate.
 */
export const politicalContributionRules: Rule[] = [
  {
    id: "ca.federal.political_contribution_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Federal political contribution tax credit (line 41000)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 127(3); CRA Federal Worksheet (5000-D1, 2025) line 41000",
      section: "s. 127(3)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-127.html",
      excerpt:
        "Line 41000. Line 2. Line 40900 is $400 or less [rate] 75% … Line 40900 is more than $400 but not more than $750 [base] $400 [rate] 50% [plus] $300 … Line 40900 is more than $750 [base] $750 [rate] 33.33% [plus] $475 [CRA Federal Worksheet]",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: {
      kind: "min",
      args: [
        money(c(650)),
        {
          kind: "brackets",
          base: fact("politicalContributionsFederal"),
          accumulate: "exact",
          table: [
            { threshold: "0", rate: { num: "75", den: "100" } },
            { threshold: c(400), rate: { num: "50", den: "100" } },
            { threshold: c(750), rate: { num: "3333", den: "10000" } },
          ],
        },
      ],
    },
  },
];
