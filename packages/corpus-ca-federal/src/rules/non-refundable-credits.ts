/**
 * Non-refundable tax credits — the ITA s. 118 family, T1 Step 5 Part B.
 *
 * Every credit here has the same shape: an AMOUNT is determined, then the
 * credit is that amount multiplied by the "appropriate percentage", which
 * s. 248(1) defines as "the lowest percentage referred to in subsection 117(2)
 * for the taxation year". For TY2025 that is the BLENDED 14.5% — see
 * tax-brackets.ts for why the consolidated 14% is wrong for this year. Getting
 * that rate wrong mis-states every credit below, which is why it is declared
 * once here and referenced, never repeated.
 *
 * ── THE BASIC PERSONAL AMOUNT ──
 * s. 118(1.1) defines it as A + B where B = C − D × E:
 *   A  the base amount                          $14,538 (2025)
 *   C  = F − G, the supplement                   $1,591 (2025)
 *   D  = C
 *   E  nil if income <= the first dollar amount in para. 117(2)(d);
 *      otherwise the lesser of 1 and (H − I)/J, where H is income,
 *      I is that same 117(2)(d) amount, and J = K − L with K the first
 *      dollar amount in para. 117(2)(e) and L = I.
 * So BPA = A + C(1 − E): the full $16,129 up to $177,882 of income, sliding
 * linearly to $14,538 at $253,414. I and J resolve to $177,882 and $75,532
 * (= 253,414 − 177,882), and all four figures appear on CRA's Federal
 * Worksheet at line 30000 — an independent confirmation that the formula has
 * been read correctly.
 *
 * ── INDEXED FIGURES NOT IN THE FORM FIELDS ──
 * Two amounts here are indexed under s. 117.1 but are absent from the
 * form-field constants in docs/parameters/ty2025-cra-forms.json, because CRA
 * states them in prose rather than in a fillable box. Both were read from the
 * package anyway and are primary authority:
 *   Canada employment amount  $1,471   CRA guide 5000-G (2025), page 37
 *   medical expense floor     $2,834   CRA return 5006-R (2025), lines 108-109
 *                                      ("whichever is less: $2,834 or [3% of
 *                                      line 23600]")
 * That is why they no longer refuse. What still refuses is listed in the
 * package roadmap — chiefly the disability supplement for a claimant under 18
 * and the s. 118.2 line-33199 addition for other dependants, neither of which
 * any fact can express.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });
const c = (dollars: number): string => String(BigInt(dollars) * 100n);

/** TY2025 appropriate percentage: the blended lowest s. 117(2) rate. */
const APPROPRIATE_PERCENTAGE = { num: "145", den: "1000" };

/** amount x appropriate percentage — the shape of every s. 118 credit. */
const atAppropriatePercentage = (amount: Expr): Expr => ({
  kind: "mulRate",
  base: amount,
  rate: APPROPRIATE_PERCENTAGE,
  round: "half-up",
});

const BPA_BASE = c(14538); // A
const BPA_SUPPLEMENT = c(1591); // C  (A + C = $16,129 maximum)
const BPA_PHASE_START = c(177882); // I — first dollar amount, para. 117(2)(d)
const BPA_PHASE_WIDTH = c(75532); // J = K − L

export const nonRefundableCreditRules: Rule[] = [
  // ─────────────────────────── amounts ───────────────────────────
  {
    id: "ca.federal.basic_personal_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Basic personal amount, with the s. 118(1.1) phase-out (line 30000)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118(1.1)",
      section: "s. 118(1.1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html",
      excerpt:
        "For the purposes of subsection (1), basic personal amount, of an individual for a taxation year, means the amount determined by the formula A + B where A is $12,298; and B is the amount determined by the formula C − D × E … E is (a) if the individual's income for the year is less than or equal to the first dollar amount for the year referred to in paragraph 117(2)(d), nil, and (b) in any other case, the lesser of 1 and the amount determined by the formula (H − I)/J…",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // Indexed figures, TY2025, from CRA's Federal Worksheet line 30000.
      base: { value: BPA_BASE, type: "money" },
      supplement: { value: BPA_SUPPLEMENT, type: "money" },
      phaseStart: { value: BPA_PHASE_START, type: "money" },
      phaseWidth: { value: BPA_PHASE_WIDTH, type: "money" },
    },
    // A + C − min(C, C x (income − I) / J)
    formula: {
      kind: "sub",
      left: {
        kind: "add",
        args: [{ kind: "param", name: "base" }, { kind: "param", name: "supplement" }],
      },
      right: {
        kind: "min",
        args: [
          { kind: "param", name: "supplement" },
          {
            kind: "mulDiv",
            a: { kind: "param", name: "supplement" },
            b: {
              kind: "max0",
              arg: {
                kind: "sub",
                left: rule("ca.federal.net_income"),
                right: { kind: "param", name: "phaseStart" },
              },
            },
            c: { kind: "param", name: "phaseWidth" },
            round: "half-up",
          },
        ],
      },
    },
  },
  {
    id: "ca.federal.spouse_amount",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Spouse or common-law partner amount (line 30300)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 118(1)(a)",
      section: "para. 118(1)(a)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html",
      excerpt:
        "…in the case of an individual who at any time in the year is a married person or a person who is in a common-law partnership who supports the individual's spouse or common-law partner and is not living separate and apart from the spouse or common-law partner by reason of a breakdown of their marriage or common-law partnership, an amount equal to the total of … the basic personal amount of the individual for the year … minus the income of the individual's spouse or common-law partner for the year",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Available only to a married / common-law individual; the amount is the
    // BPA reduced dollar-for-dollar by the spouse's income, floored at nil.
    //
    // ELEMENT C WAS MISSING until 2026-08-03. The para. 118(1)(a) formula is
    // C + C.01 − C.1, and C adds $2,150 — indexed to $2,687 for TY2025, as
    // Schedule 5 line 2 states — where the spouse is dependent on the
    // individual by reason of mental or physical infirmity. Omitting it
    // understated the claim by $2,687 of amount, $389.62 of credit at the
    // 14.5% appropriate percentage, for every filer supporting an infirm
    // spouse.
    formula: {
      kind: "if",
      cond: {
        kind: "or",
        args: [
          { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "married" } },
          { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "common-law" } },
        ],
      },
      then: {
        kind: "max0",
        arg: {
          kind: "sub",
          left: {
            kind: "add",
            args: [
              rule("ca.federal.basic_personal_amount"),
              {
                kind: "if",
                cond: fact("spouseIsDependentDueToInfirmity"),
                then: money(c(2687)),
                else: money("0"),
              },
            ],
          },
          right: fact("spouseNetIncome"),
        },
      },
      else: money("0"),
    },
  },
  {
    id: "ca.federal.age_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Age amount, 65 and over (line 30100)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118(2)",
      section: "s. 118(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html",
      excerpt:
        "For the purpose of computing the tax payable under this Part for a taxation year by an individual who, before the end of the year, has attained the age of 65 years, there may be deducted the amount determined by the formula A × ($6,408 – B) where A is the appropriate percentage for the year; and B is 15% of the amount, if any, by which the individual's income for the year would exceed $25,921…",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // TY2025 indexed figures, CRA Federal Worksheet line 30100.
      maximum: { value: c(9028), type: "money" },
      threshold: { value: c(45522), type: "money" },
    },
    // This rule yields the AMOUNT; the 15% reduction rate is statutory and
    // distinct from the appropriate percentage applied later.
    formula: {
      kind: "if",
      cond: fact("isAge65OrOlder"),
      then: {
        kind: "max0",
        arg: {
          kind: "sub",
          left: { kind: "param", name: "maximum" },
          right: {
            kind: "mulRate",
            base: {
              kind: "max0",
              arg: {
                kind: "sub",
                left: rule("ca.federal.net_income"),
                right: { kind: "param", name: "threshold" },
              },
            },
            rate: { num: "15", den: "100" },
            round: "half-up",
          },
        },
      },
      else: money("0"),
    },
  },
  {
    id: "ca.federal.pension_income_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Pension income amount (line 31400)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118(3)",
      section: "s. 118(3)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html",
      excerpt:
        "…there may be deducted an amount determined by the formula A × B where A is the appropriate percentage for the year; and B is the lesser of (a) $2,000, and (b) the total of (i) the eligible pension income of the individual for the taxation year…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The $2,000 is on the face of s. 118(3) and is NOT in the s. 117.1(2)
    // list of indexed amounts, so it is stated directly rather than pinned to
    // a CRA figure, and the rule is open-ended rather than year-versioned.
    formula: {
      kind: "min",
      args: [money(c(2000)), fact("taxablePensionIncome")],
    },
  },
  {
    id: "ca.federal.disability_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Disability amount (line 31600)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.3(1)",
      section: "s. 118.3(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.3.html",
      excerpt:
        "Where (a) an individual has one or more severe and prolonged impairments in physical or mental functions … (a.2) …a medical practitioner has certified in prescribed form that the impairment is a severe and prolonged impairment in physical or mental functions … there may be deducted in computing the individual's tax payable under this Part for the year the amount determined by the formula A × B…",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // TY2025 figures, CRA Federal Worksheet line 31600. The three are
      // redundant and check each other: $10,138 base plus $5,914 maximum
      // supplement is exactly the $16,052 ceiling the worksheet states
      // separately.
      base: { value: c(10138), type: "money" },
      maximumSupplement: { value: c(5914), type: "money" },
      careThreshold: { value: c(3464), type: "money" },
    },
    formula: {
      kind: "if",
      cond: fact("hasDisabilityTaxCert"),
      then: {
        kind: "add",
        args: [
          { kind: "param", name: "base" },
          // THE UNDER-18 SUPPLEMENT. The worksheet self-validates: $10,138 base
          // plus $5,914 maximum supplement is exactly the $16,052 ceiling it
          // states separately. The supplement is reduced dollar for dollar by
          // child care and attendant care expenses above $3,464 — the same
          // costs cannot both fund a deduction and enlarge this credit.
          {
            kind: "if",
            cond: fact("isUnder18ForDisabilityAmount"),
            then: {
              kind: "max0",
              arg: {
                kind: "sub",
                left: { kind: "param", name: "maximumSupplement" },
                right: {
                  kind: "max0",
                  arg: {
                    kind: "sub",
                    left: fact("childCareAndAttendantCareExpensesClaimed"),
                    right: { kind: "param", name: "careThreshold" },
                  },
                },
              },
            },
            else: money("0"),
          },
        ],
      },
      else: money("0"),
    },
  },
  {
    id: "ca.federal.protected_credit_amounts",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Part B amounts that rank ahead of tuition (line 101)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.61(2)(b); CRA Schedule 11 (5000-S11, 2025) line 12",
      section: "para. 118.61(2)(b)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.61.html",
      excerpt:
        "(b) the amount that would be the individual's tax payable under this Part for the year if no amount were deductible under this Division (other than an amount deductible under this section and any of subsections 118(1) to (10) and sections 118.01 to 118.07, 118.3 and 118.7)",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // EXACTLY the set para. 118.61(2)(b) protects, and exactly the T1's line
    // 101: ss. 118(1)-(10), 118.01 to 118.07, 118.3 and 118.7. Everything
    // BELOW line 101 on the return is excluded — student loan interest,
    // tuition, the two transfers in, donations and medical — which is what
    // makes tuition rank last and become carryforwardable.
    formula: {
      kind: "add",
      args: [
        rule("ca.federal.basic_personal_amount"), //                     30000
        rule("ca.federal.age_amount"), //                                30100
        rule("ca.federal.spouse_amount"), //                             30300
        rule("ca.federal.eligible_dependant_amount"), //                 30400
        rule("ca.federal.canada_caregiver_amount_spouse_or_dependant"), //30425
        rule("ca.federal.canada_caregiver_amount_other_dependants"), //  30450
        rule("ca.federal.canada_caregiver_amount_infirm_children"), //   30500
        rule("ca.federal.cpp_ei_premium_amount"), //              30800-31217
        rule("ca.federal.volunteer_service_amount"), //           31220/31240
        rule("ca.federal.canada_employment_amount"), //                  31260
        rule("ca.federal.home_buyers_amount"), //                        31270
        rule("ca.federal.home_accessibility_amount"), //                 31285
        rule("ca.federal.adoption_expenses_amount"), //                  31300
        rule("ca.federal.pension_income_amount"), //                     31400
        rule("ca.federal.disability_amount"), //                         31600
        rule("ca.federal.disability_transferred_amount"), //             31800
      ],
    },
  },
  {
    id: "ca.federal.tuition_room",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Amount of tuition the year's tax can absorb (Schedule 11 line 13)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.61(2); CRA Schedule 11 (5000-S11, 2025) lines 11-13",
      section: "para. 118.61(2)(b)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.61.html",
      excerpt:
        "Enter the amount from line 26000 of your return on line 11 if it is $57,375 or less. If it is more than $57,375, enter the result of the following calculation: Amount from line 76 of your return ÷ 14.5% … Enter the amount from line 101 of your return … Line 11 minus line 12 (if negative, enter \"0\") [CRA Schedule 11]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // CRA'S DIVISION BY 14.5% IS THE WHOLE TRICK. Everything on Schedule 11 is
    // an AMOUNT, so the tax limb of para. 118.61(2)(b) has to be expressed as
    // one — dividing federal tax on taxable income by the appropriate
    // percentage gives the amount of credit that tax could absorb.
    //
    // The form states two cases and they are the SAME expression. Below
    // $57,375 the whole of taxable income sits in the first bracket, so tax is
    // exactly 14.5% of it and tax / 14.5% IS taxable income. Above it the
    // higher marginal rates make tax / 14.5% EXCEED taxable income, which is
    // the point: credits are worth 14.5% while the tax was charged at more, so
    // more tuition can be absorbed than a naive taxable-income cap would
    // allow. Written once, as the division.
    //
    // mulDiv keeps it exact — tax x 10000 / 1450, with no reciprocal rate to
    // round.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "mulDiv",
          a: rule("ca.federal.tax_before_credits"),
          b: money("1000000"),
          c: money("145000"),
          round: "half-up",
        },
        right: rule("ca.federal.protected_credit_amounts"),
      },
    },
  },
  {
    id: "ca.federal.tuition_amount",
    version: 3,
    jurisdiction: "ca.federal",
    title: "Tuition amount (line 32300)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.5(1)",
      section: "s. 118.5(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.5.html",
      excerpt:
        "…there may be deducted in computing the individual's tax payable under this Part for the year … the amount determined by the formula A × B where A is the appropriate percentage for the year and B is the total of fees paid in respect of the year…",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // REDUCED BY THE CANADA TRAINING CREDIT, as of 2026-08-03. s. 118.5(1.2)
    // says the s. 118.5(1) deduction "is to be reduced by the amount
    // determined by the formula A x B", where A is the appropriate percentage
    // and B is the amount deemed paid under s. 122.91(1) — the training
    // credit. Because A is the same appropriate percentage this whole ladder
    // is multiplied by, reducing the CREDIT by A x B is arithmetically
    // identical to reducing the AMOUNT by B, which is what this does and what
    // keeps the rule inside the Part B ladder.
    //
    // Until this landed, a filer claiming both was OVER-CREDITED — the only
    // approximation in this corpus that erred toward too little tax rather
    // than too much.
    //
    // No cycle: the training credit reads the `tuitionFees` FACT directly
    // (half of it, capped at the training amount limit), never this rule.
    //
    // Floored at nil. The training credit is capped at half of eligible fees
    // by s. 122.91(2), so the subtraction cannot go negative on its own — the
    // floor guards an attested `trainingAmountLimit` that exceeds the year's
    // fees.
    //
    // THE CARRYFORWARD LANDED 2026-08-03, and this rule is now Schedule 11's
    // line 17 in full: line 14 plus line 16. The order matters and is the
    // form's, not a choice — the CARRYFORWARD is claimed first against the
    // available room, and only what it leaves is available for the current
    // year's fees. Claiming the current year first would waste carryforward
    // that has nowhere else to go, since this year's excess carries forward
    // again and the balance does not expire.
    //
    // The TRANSFER OUT to a spouse, parent or grandparent (ss. 118.81, 118.9)
    // still is not modelled, and does not need to be for this return: Schedule
    // 11 computes it at line 20 onwards from what is left AFTER line 17, so it
    // never changes the year's own claim. It matters only to next year's
    // carryforward balance, which this single-year engine does not track. The
    // RECEIVING side is modelled, at line 32400.
    formula: {
      kind: "add",
      args: [
        // Line 14: the carryforward, claimed FIRST and capped by the room.
        { kind: "min", args: [fact("unusedTuitionCarryforward"), rule("ca.federal.tuition_room")] },
        // Line 16: this year's fees, capped by whatever room the carryforward
        // left. Line 15 is line 13 minus line 14, which is the same as the
        // room less the carryforward actually claimed, floored at nil.
        {
          kind: "min",
          args: [
            {
              kind: "max0",
              arg: {
                kind: "sub",
                left: fact("tuitionFees"),
                right: rule("ca.federal.canada_training_credit"),
              },
            },
            {
              kind: "max0",
              arg: {
                kind: "sub",
                left: rule("ca.federal.tuition_room"),
                right: { kind: "min", args: [fact("unusedTuitionCarryforward"), rule("ca.federal.tuition_room")] },
              },
            },
          ],
        },
      ],
    },
  },
  {
    id: "ca.federal.unused_tuition_carryforward_to_next_year",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Unused federal tuition carried to next year (Schedule 11 line 20)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.61(1); CRA Schedule 11 (5000-S11, 2025) lines 18-20",
      section: "s. 118.61(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.61.html",
      excerpt:
        "Amount from line 10 of the previous page … Amount from line 17 of the previous page … Total unused federal tuition amount: Line 18 minus line 19 [CRA Schedule 11]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // INFORMATIONAL — it changes nothing on this return and is not in any
    // total. It exists because the engine could compute the carryforward all
    // along and simply never reported it, which left a student unable to see
    // the one number they need for next year.
    //
    // Total available (line 10) less what the room allowed them to claim
    // (line 17). The transfer OUT to a spouse, parent or grandparent comes off
    // this figure afterwards on Schedule 11 lines 21 onward, and is not
    // modelled — so for a filer who transfers, this is the amount BEFORE the
    // transfer.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "add",
          args: [
            fact("unusedTuitionCarryforward"),
            {
              kind: "max0",
              arg: { kind: "sub", left: fact("tuitionFees"), right: rule("ca.federal.canada_training_credit") },
            },
          ],
        },
        right: rule("ca.federal.tuition_amount"),
      },
    },
  },
  {
    id: "ca.federal.student_loan_interest_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Interest on student loans (line 31900)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.62",
      section: "s. 118.62",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.62.html",
      excerpt:
        "There may be deducted in computing an individual's tax payable under this Part for a taxation year the amount determined by the formula A × B where A is the appropriate percentage for the year, and B is the total of all amounts each of which is an amount paid in the year … on account of interest on a loan made to, or other amount owing by, the individual under the Canada Student Loans Act…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: fact("studentLoanInterest"),
  },
  {
    id: "ca.federal.cpp_ei_premium_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "CPP contributions and EI premiums (lines 30800, 31200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.7",
      section: "s. 118.7",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.7.html",
      excerpt:
        "For the purpose of computing the tax payable under this Part by an individual for a taxation year, there may be deducted the amount determined by the formula A × B where A is the appropriate percentage for the year; and B is the total of (a) the total of all amounts each of which is an amount payable by the individual as an employee's premium or a self-employment premium for the year under the Employment Insurance Act, not exceeding the maximum amount of such premiums payable by the individual for the year under that Act…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Amounts actually paid, as attested by the facts. s. 118.7 caps each at
    // the statutory maximum for the year; the corpus does NOT enforce those
    // caps because the CPP maximum depends on the YMPE/YAMPE figures we do
    // not hold (see cpp-self-employed.ts). An over-stated input therefore
    // produces an over-stated credit — a known limit, recorded here.
    formula: {
      kind: "add",
      args: [
        fact("cppContributionsPaid"),
        fact("eiPremiumsPaid"),
        // Schedule 8: the employee half of base CPP on self-employment.
        rule("ca.federal.cpp_self_employment_credit_amount"),
      ],
    },
  },
  {
    id: "ca.federal.canada_employment_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada employment amount — NOT MODELLED (indexed figure unpinned)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118(10)",
      section: "s. 118(10)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html",
      excerpt:
        "…there may be deducted the amount determined by the formula A × B where A is the appropriate percentage for the taxation year; and B is the lesser of (a) $1,000, and (b) the total of all amounts, each of which is an amount included in computing the individual's income for the taxation year from an office or employment…",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // The s. 118(10) $1,000 is indexed under s. 117.1. The TY2025 figure is
      // not among the form-field constants, but CRA's guide states it in
      // words: "you can claim $1,471 (the maximum amount) on line 31260"
      // (5000-G (2025), page 37). Primary authority, just prose rather than a
      // form field.
      maximum: { value: c(1471), type: "money" },
    },
    // "the lesser of $1,000 [indexed] and … income from an office or
    // employment". Self-employed income does NOT qualify — the guide is
    // explicit ("Self-employed individuals are not eligible to claim this
    // amount") — so this reads employmentIncome only.
    formula: {
      kind: "min",
      args: [{ kind: "param", name: "maximum" }, fact("employmentIncome")],
    },
  },
  {
    id: "ca.federal.medical_expense_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Allowable medical expenses (line 33200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.2(1)",
      section: "s. 118.2(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.2.html",
      excerpt:
        "For the purpose of computing the tax payable under this Part by an individual for a taxation year, there may be deducted the amount determined by the formula A × [(B − C) + D] where A is the appropriate percentage for the taxation year; B is the total of the individual's medical expenses in respect of the individual, the individual's spouse or common-law partner or a child of the individual who has not attained the age of 18 years before the end of the taxation year…",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // C is the LESSER of an indexed dollar amount and 3% of income. CRA's
      // return states both limbs at lines 108-109 of 5006-R (2025): "Amount
      // from line 23600 x 3%" and "Enter whichever is less: $2,834 or the
      // amount from line 108."
      cap: { value: c(2834), type: "money" },
    },
    // (B − C), floored at nil. D — the s. 118.2(1) addition for expenses of
    // other dependants (line 33199) — is NOT modelled: no fact identifies a
    // dependant's medical expenses separately from the claimant's.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: fact("medicalExpenses"),
        right: {
          kind: "min",
          args: [
            { kind: "param", name: "cap" },
            {
              kind: "mulRate",
              base: rule("ca.federal.net_income"),
              rate: { num: "3", den: "100" },
              round: "half-up",
            },
          ],
        },
      },
    },
  },

  // ───────────────────────── the credit ─────────────────────────
  {
    id: "ca.federal.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Total federal non-refundable tax credits (line 35000)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118, s. 248(1) 'appropriate percentage'",
      section: "s. 118; s. 248(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html",
      excerpt:
        "appropriate percentage, for a taxation year, means the lowest percentage referred to in subsection 117(2) for the taxation year",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Sum the AMOUNTS, then apply the appropriate percentage once. Applying
    // it per-amount and summing would round each credit separately and drift
    // from CRA's Step 5 Part B, which totals the amounts on line 33500 and
    // multiplies once on line 33800.
    formula: atAppropriatePercentage({
      kind: "add",
      args: [
        // Step 5 Part B in return order. Lines 30400 to 32600 all landed on
        // 2026-08-03; before that every one of them was simply absent, which
        // understated the credit and so OVERSTATED tax. The eligible dependant
        // amount was the worst of them — modelled in all twelve provinces and
        // in no federal rule.
        rule("ca.federal.basic_personal_amount"), //                     30000
        rule("ca.federal.age_amount"), //                                30100
        rule("ca.federal.spouse_amount"), //                             30300
        rule("ca.federal.eligible_dependant_amount"), //                 30400
        rule("ca.federal.canada_caregiver_amount_spouse_or_dependant"), //30425
        rule("ca.federal.canada_caregiver_amount_other_dependants"), //  30450
        rule("ca.federal.canada_caregiver_amount_infirm_children"), //   30500
        rule("ca.federal.cpp_ei_premium_amount"), //              30800-31217
        rule("ca.federal.volunteer_service_amount"), //           31220/31240
        rule("ca.federal.canada_employment_amount"), //                  31260
        rule("ca.federal.home_buyers_amount"), //                        31270
        rule("ca.federal.home_accessibility_amount"), //                 31285
        rule("ca.federal.adoption_expenses_amount"), //                  31300
        rule("ca.federal.pension_income_amount"), //                     31400
        rule("ca.federal.disability_amount"), //                         31600
        rule("ca.federal.disability_transferred_amount"), //             31800
        rule("ca.federal.student_loan_interest_amount"), //              31900
        rule("ca.federal.tuition_amount"), //                            32300
        rule("ca.federal.tuition_transferred_amount"), //                32400
        rule("ca.federal.amounts_transferred_from_spouse"), //           32600
        rule("ca.federal.medical_expense_amount"), //             33099-33200
      ],
    }),
  },
];
