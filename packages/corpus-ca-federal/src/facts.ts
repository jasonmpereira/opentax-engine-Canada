/**
 * The fact catalog: every input the TY2025 Canadian federal (T1) corpus can
 * consume. Phase 1 skeleton per docs/CANADA-CONVERSION.md.
 *
 * Conventions (identical to the US catalog this replaces):
 *   - Facts with a `default` are documented assumptions — using one is
 *     recorded in the proof's assumptions list.
 *   - Facts WITHOUT a default MUST be provided; the engine refuses to answer
 *     without them (the no-guessing rule). Identity/status facts and primary
 *     income never default.
 *   - Money facts are entered in dollars (e.g. 50000 or "1234.56") and held
 *     internally as integer cents. Unlike the IRS whole-dollar convention,
 *     the T1 computes in dollars and cents, so exact-cents arithmetic matches
 *     CRA's forms directly.
 *
 * Provenance of the descriptions below:
 *   - STATUTORY references (ITA / ITR section, subsection and paragraph
 *     numbers, and the dollar figures written into the statute itself, e.g.
 *     the s. 63(3) $11,000 / $8,000 / $5,000 annual child care expense
 *     amounts) are verified verbatim against the committed, mirror-checked
 *     LIMS consolidations in docs/sources/ via tools/lims-chunker.
 *   - T1 LINE NUMBERS (e.g. "line 30400") are navigational aids for a human
 *     reader, taken from the CRA return layout. canada.ca is not reachable
 *     from this environment, so they are NOT pinned to primary authority and
 *     must not be treated as citations. When Phase 2 rules land, the binding
 *     authority in each rule's `citation` is the ITA/ITR provision — never a
 *     line number. Re-verify the line numbers against the official T1 when
 *     the CRA parameter pack is delivered.
 *   - No INDEXED dollar amount (BPA, bracket thresholds, medical floor) is
 *     stated anywhere in this file; those are still pending the CRA
 *     parameter pack and must not be introduced here without a citation.
 */

import type { FactSpec } from "@opencantax/opentax-core";

/**
 * The 13 Canadian jurisdictions (10 provinces + 3 territories), CRA
 * two-letter codes. Drives provincial composers (Form 428, Phase 7), CWB
 * provincial reconfigurations (QC/AB/NU), and the Quebec abatement.
 */
export const PROVINCES = [
  "AB", // Alberta
  "BC", // British Columbia
  "MB", // Manitoba
  "NB", // New Brunswick
  "NL", // Newfoundland and Labrador
  "NS", // Nova Scotia
  "NT", // Northwest Territories
  "NU", // Nunavut
  "ON", // Ontario
  "PE", // Prince Edward Island
  "QC", // Quebec
  "SK", // Saskatchewan
  "YT", // Yukon
] as const;

/** T1 page-1 marital statuses (CRA's six categories). */
export const MARITAL_STATUSES = [
  "married",
  "common-law",
  "separated",
  "divorced",
  "widowed",
  "single",
] as const;

export const facts: FactSpec[] = [
  // ---- identity / status ----
  {
    id: "province",
    type: "enum",
    enumValues: [...PROVINCES],
    description:
      "Province or territory of residence on December 31 (ITA s. 2; Reg. 2601). One of the 13 CRA two-letter codes. Gates CWB provincial variants, the Quebec abatement, and future Form 428 composers.",
    // no default — the engine must never guess the province of residence
  },
  {
    id: "maritalStatus",
    type: "enum",
    enumValues: [...MARITAL_STATUSES],
    description:
      "Marital status on December 31 (T1 page 1; 'common-law partner' per ITA s. 248(1)). One of: married, common-law, separated, divorced, widowed, single.",
    // no default — the engine must never guess marital status
  },
  {
    id: "isAge65OrOlder",
    type: "bool",
    description:
      "Taxpayer was 65 or older at the end of the taxation year — gates the age amount (ITA s. 118(2)) and pension-income treatment.",
    default: {
      value: false,
      rationale: "Assumed under 65 absent contrary input",
    },
  },
  {
    id: "birthYear",
    type: "int",
    min: "1900",
    description:
      "Calendar year of birth — the exact-age input for rules whose age band the boolean age facts cannot express. Chief consumer is the CWB, but note s. 122.7(1) 'eligible individual' is NOT an age test alone: it means an individual (other than an 'ineligible individual') who was resident in Canada throughout the year and who was, at the end of the taxation year, ANY ONE of (a) 19 or older, (b) the cohabiting spouse or common-law partner of another individual, or (c) the parent of a child with whom the individual resides — so an 18-year-old parent, or one with a cohabiting partner, CAN qualify, but only if not an 'ineligible individual' under s. 122.7(1): a person described in para. 149(1)(a) or (b) at any time in the year, a full-time student at a designated educational institution for a total of more than 13 weeks in the year (except where they have an eligible dependant for the year), or a person confined to a prison or similar institution for at least 90 days in the year. Age alone must never be used to DENY the CWB. The age amount stays gated on isAge65OrOlder (s. 118(2)); this fact is consulted only where a rule names it.",
    // no default — the engine must never guess the taxpayer's age
  },

  // ---- spouse ----
  {
    id: "spouseNetIncome",
    type: "money",
    min: "0",
    description:
      "Spouse's or common-law partner's net income (their line 23600), in dollars — drives the spousal amount (ITA s. 118(1)(a)) and credit transfers.",
    // no default — guessing $0 would maximize the spousal amount; the
    // engine refuses when a spousal computation needs it and it is absent
  },
  {
    id: "spouseIsAge65OrOlder",
    type: "bool",
    description:
      "Spouse or common-law partner was 65 or older at the end of the taxation year — gates the spouse's own age amount (ITA s. 118(2)), which is one of the credits transferable to the taxpayer under s. 118.8 (Schedule 2; T1 line 32600).",
    default: {
      value: false,
      rationale: "Assumed spouse under 65 absent contrary input",
    },
  },

  // ---- dependants ----
  {
    id: "hasEligibleDependant",
    type: "bool",
    description:
      "Every condition of the amount for an eligible dependant is met (ITA para. 118(1)(b); T1 line 30400). The paragraph is conjunctive and this fact attests to ALL of it: the individual claims no para. 118(1)(a) spousal deduction for the year; AND at some time in the year (i) is either unmarried and not living common-law, or is married/common-law but neither supported nor lived with that spouse or partner and is not supported by them — note a taxpayer living with a high-income spouse computes a NIL spousal amount yet is still barred here; AND (ii) maintains a self-contained domestic establishment in which they live and actually supports there a person who is (A) resident in Canada except where that person is the individual's child, (B) wholly dependent for support, (C) related to the individual, and (D) except for a parent or grandparent, either under 18 or dependent by reason of mental or physical infirmity. ATTESTED — the corpus tests none of these limbs.",
    default: {
      value: false,
      rationale: "Assumed no eligible dependant claim absent contrary input",
    },
  },
  {
    id: "eligibleDependantNetIncome",
    type: "money",
    min: "0",
    description:
      "Income for the year of the person claimed as an eligible dependant — D.1 in the ITA para. 118(1)(b) formula 'D + D.01 - D.1', where D.1 'is the dependent person's income for the year', so it reduces the amount dollar for dollar. Statutory 'income for the year' is the s. 3 figure the dependant reports as net income (their line 23600). In dollars.",
    // no default — guessing $0 would maximize the eligible-dependant amount;
    // the engine refuses when the para. 118(1)(b) computation needs it and it
    // is absent
  },
  {
    id: "numChildrenUnder7",
    type: "int",
    min: "0",
    description:
      "Number of ITA s. 63(3) 'eligible children' under 7 years of age at the end of the year — the $8,000 annual child care expense amount band (subpara. 63(3)(b)(i) of that definition). A child in respect of whom the s. 118.3 disability amount may be deducted goes in numChildrenWithDisabilityCert instead.",
    default: {
      value: "0",
      rationale: "Assumed no children under 7 absent contrary input",
    },
  },
  {
    id: "numOtherEligibleChildren",
    type: "int",
    min: "0",
    description:
      "Number of ITA s. 63(3) 'eligible children' who are neither under 7 at the end of the year nor eligible for the s. 118.3 disability amount — the $5,000 annual child care expense amount band (subpara. 63(3)(b)(ii)). An 'eligible child' of a taxpayer (s. 63(3)) must FIRST be (a) a child of the taxpayer or of the taxpayer's spouse or common-law partner, or (b) a child dependent on the taxpayer or that spouse or partner for support and whose income for the year does not exceed the amount determined for F in s. 118(1.1) — AND THEN satisfy (c) being under 16 at any time in the year, or (d) being dependent on the taxpayer or that spouse or partner and having a mental or physical infirmity. Limbs (a)/(b) are as necessary as (c)/(d).",
    default: {
      value: "0",
      rationale: "Assumed no other eligible children absent contrary input",
    },
  },
  {
    id: "numChildrenWithDisabilityCert",
    type: "int",
    min: "0",
    description:
      "Number of ITA s. 63(3) 'eligible children' in respect of whom an amount may be deducted under s. 118.3 — the $11,000 annual child care expense amount band (para. (a) of that definition). Counted here INSTEAD of in numChildrenUnder7 / numOtherEligibleChildren, never in both.",
    default: {
      value: "0",
      rationale:
        "Assumed no children eligible for the disability amount absent contrary input",
    },
  },
  {
    id: "numDependantsUnder19",
    type: "int",
    min: "0",
    description:
      "Number of ITA s. 122.7(1) 'eligible dependants' for the Canada Workers Benefit: children of the taxpayer who, at the end of the year, resided with the taxpayer, were under 19 years of age, and were not themselves CWB 'eligible individuals'. The s. 122.7(2) formula uses only whether this count is positive — it selects the with-spouse-or-dependant basic amount and phase-out threshold — but the count is carried for Schedule 6 and the milestone-2 benefit targets.",
    default: {
      value: "0",
      rationale: "Assumed no dependants under 19 absent contrary input",
    },
  },

  // ---- income ----
  {
    id: "employmentIncome",
    type: "money",
    min: "0",
    description:
      "Employment income (ITA s. 5; T4 box 14; T1 line 10100), in dollars.",
    // no default — the engine must never guess income
  },
  {
    id: "selfEmploymentIncome",
    type: "money",
    min: "0",
    description:
      "Net self-employment income (ITA s. 9), in dollars — ONE bucket spanning T1 lines 13500 to 14300: business (13500), professional (13700), commission (13900), farming (14100) and fishing (14300). The T1 separates them because farming and fishing carry their own loss-restriction and averaging rules, none of which this corpus models; for the tax computed here the distinction makes no difference, and the sum is what Step 2 carries. Feeds Schedule 8 CPP on self-employment.",
    default: {
      value: "0",
      rationale: "Assumed no self-employment income absent contrary input",
    },
  },
  {
    id: "eligibleDividends",
    type: "money",
    min: "0",
    description:
      "ACTUAL amount of eligible dividends from taxable Canadian corporations (T5 box 24) — the corpus applies the 38% gross-up (ITA s. 82(1)(b)(ii)) and the 6/11 dividend tax credit (s. 121). In dollars.",
    default: {
      value: "0",
      rationale: "Assumed no eligible dividends absent contrary input",
    },
  },
  {
    id: "nonEligibleDividends",
    type: "money",
    min: "0",
    description:
      "ACTUAL amount of non-eligible (other than eligible) dividends (T5 box 10) — the corpus applies the 15% gross-up (ITA s. 82(1)(b)(i)) and the 9/13 dividend tax credit (s. 121). In dollars.",
    default: {
      value: "0",
      rationale: "Assumed no non-eligible dividends absent contrary input",
    },
  },
  {
    id: "interestIncome",
    type: "money",
    min: "0",
    description:
      "Interest income (ITA para. 12(1)(c)) and other investment income reported on T1 line 12100, in dollars. Para. 12(1)(c) covers interest only; the line's other components (e.g. foreign investment income, income from trusts) arise under other inclusion provisions and need their own citations when modelled.",
    default: {
      value: "0",
      rationale: "Assumed no interest income absent contrary input",
    },
  },
  {
    id: "capitalGains",
    type: "money",
    min: "0",
    description:
      "Net capital gains realized in the year BEFORE the inclusion rate (Schedule 3 total) — the corpus applies the 1/2 inclusion (ITA ss. 38–39; the 2024 proposed 2/3 increase was cancelled — inclusion stays 1/2 for TY2025). Losses out of scope for v1. In dollars.",
    default: {
      value: "0",
      rationale: "Assumed no capital gains absent contrary input",
    },
  },
  {
    id: "taxablePensionIncome",
    type: "money",
    min: "0",
    description:
      "Taxable pension and superannuation income other than CPP/QPP and OAS (T1 line 11500, e.g. RPP/RRIF payments), in dollars. Gates the pension income amount (ITA s. 118(3)).",
    default: {
      value: "0",
      rationale: "Assumed no pension income absent contrary input",
    },
  },
  {
    id: "rrspWithdrawals",
    type: "money",
    min: "0",
    description:
      "Benefits received in the year out of or under registered retirement savings plans (ITA s. 146(8); T4RSP; T1 line 12900), in dollars. EXCLUDES Home Buyers' Plan and Lifelong Learning Plan withdrawals, which are 'excluded withdrawals' as defined in ss. 146.01(1)/146.02(1) and are not income under s. 146(8). Enter the GROSS amount before withholding: tax withheld at source is deemed by s. 153(3) to have been received by the taxpayer, so it forms part of the s. 146(8) income inclusion; the withholding is claimed separately as tax paid on account, not netted against this amount.",
    default: {
      value: "0",
      rationale: "Assumed no RRSP withdrawals absent contrary input",
    },
  },
  {
    id: "cppQppBenefits",
    type: "money",
    min: "0",
    description:
      "CPP or QPP benefits received (T4A(P); T1 line 11400), in dollars.",
    default: {
      value: "0",
      rationale: "Assumed no CPP/QPP benefits absent contrary input",
    },
  },
  {
    id: "oasBenefits",
    type: "money",
    min: "0",
    description:
      "Old Age Security pension received (T4A(OAS); T1 line 11300), in dollars. Subject to the OAS recovery tax (ITA Part I.2, s. 180.2).",
    default: {
      value: "0",
      rationale: "Assumed no OAS benefits absent contrary input",
    },
  },
  {
    id: "eiBenefits",
    type: "money",
    min: "0",
    description:
      "Employment Insurance and other benefits received (T4E; T1 line 11900), in dollars. Subject to the EI benefit repayment (clawback).",
    default: {
      value: "0",
      rationale: "Assumed no EI benefits absent contrary input",
    },
  },

  // ---- deductions ----
  {
    id: "rrspDeduction",
    type: "money",
    min: "0",
    description:
      "RRSP deduction claimed (ITA s. 146(5); T1 line 20800), in dollars. The s. 146(1) 'RRSP deduction limit' (contribution room) is ATTESTED by the input — the engine does not validate room in v1.",
    default: {
      value: "0",
      rationale: "Assumed no RRSP deduction absent contrary input",
    },
  },
  {
    id: "unionDues",
    type: "money",
    min: "0",
    description:
      "Annual union, professional, and like dues deductible under ITA para. 8(1)(i) — annual professional membership dues whose payment was necessary to maintain a professional status recognized by statute (subpara. (i)), annual trade-union dues (subparas. (iv)–(v)), parity or advisory committee dues required under provincial law (subpara. (vi)), and professions-board dues (subpara. (vii)) — to the extent the taxpayer has not been reimbursed AND is not entitled to be reimbursed in respect thereof (closing words of para. 8(1)(i)) (T4 box 44 or receipts; T1 line 21200). In dollars.",
    default: {
      value: "0",
      rationale: "Assumed no union or professional dues absent contrary input",
    },
  },
  {
    id: "childcareExpenses",
    type: "money",
    min: "0",
    description:
      "Child care expenses paid in the year for an eligible child (ITA s. 63; Form T778; T1 line 21400), in dollars. The corpus applies the para. 63(1)(e) ceiling — the lesser of 2/3 of earned income and the total of the annual child care expense amounts implied by the numChildrenUnder7 / numOtherEligibleChildren / numChildrenWithDisabilityCert counts — and the s. 63(2) rule that the lower-income supporting person normally makes the claim.",
    default: {
      value: "0",
      rationale: "Assumed no child care expenses absent contrary input",
    },
  },

  // ---- credit inputs ----
  {
    id: "tuitionFees",
    type: "money",
    min: "0",
    description:
      "Eligible tuition fees for the year (ITA s. 118.5; T2202; Schedule 11), in dollars. Carryforward/transfer mechanics deferred.",
    default: {
      value: "0",
      rationale: "Assumed no tuition fees absent contrary input",
    },
  },
  {
    id: "medicalExpenses",
    type: "money",
    min: "0",
    description:
      "Eligible medical expenses for any 12-month period ending in the year (ITA s. 118.2) — the corpus applies the lesser-of 3%-of-net-income / indexed-dollar floor. In dollars.",
    default: {
      value: "0",
      rationale: "Assumed no medical expenses absent contrary input",
    },
  },
  {
    id: "charitableDonations",
    type: "money",
    min: "0",
    description:
      "Total charitable donations to registered charities (ITA s. 118.1; Schedule 9), in dollars. The corpus applies the tiered credit (lowest-rate first $200 / 29% / 33% top-bracket tranche) and the 75%-of-net-income limit.",
    default: {
      value: "0",
      rationale: "Assumed no charitable donations absent contrary input",
    },
  },
  {
    id: "studentLoanInterest",
    type: "money",
    min: "0",
    description:
      "Interest paid on qualifying government student loans (ITA s. 118.62; T1 line 31900), in dollars.",
    default: {
      value: "0",
      rationale: "Assumed no student loan interest absent contrary input",
    },
  },
  {
    id: "hasDisabilityTaxCert",
    type: "bool",
    description:
      "A medical practitioner has certified in prescribed form (Form T2201) that the taxpayer has a severe and prolonged impairment in physical or mental functions meeting ITA para. 118.3(1)(a.2) or (a.3), and the certificate has been filed with the Minister (para. 118.3(1)(b)) — gates the disability amount (T1 line 31600) and the CWB disability supplement (s. 122.7(3), which requires that the individual 'may deduct an amount under subsection 118.3(1)'). NOT sufficient alone: para. 118.3(1)(c) is a third conjunctive condition — no amount in respect of remuneration for an attendant, or care in a nursing home, in respect of the individual may be included in a s. 118.2 deduction claimed by anyone (otherwise than because of para. 118.2(2)(b.1)). A rule granting either credit must also check that condition; medicalExpenses is an undifferentiated total that could contain such amounts.",
    default: {
      value: false,
      rationale:
        "Assumed no certified disability tax credit eligibility absent contrary input",
    },
  },

  // ---- payroll ----
  {
    id: "cppContributionsPaid",
    type: "money",
    min: "0",
    description:
      "Total employee CPP (or QPP) contributions withheld on employment income for the year (T4 boxes 16 + 16A, or 17 + 17A), in dollars. Schedule 8 splits this: the base contribution under CPP s. 8(1) supports the credit in ITA para. 118.7(b) (T1 line 30800), while the enhanced contributions under CPP ss. 8(1.1)/(1.2) are DEDUCTED under ITA para. 60(e.1) (T1 line 22215) rather than credited. Contributions on self-employment earnings are computed by the corpus from selfEmploymentIncome, not entered here.",
    default: {
      value: "0",
      rationale:
        "Assumed no CPP/QPP contributions withheld absent contrary input",
    },
  },
  {
    id: "eiPremiumsPaid",
    type: "money",
    min: "0",
    description:
      "Employee Employment Insurance premiums withheld on employment income for the year (T4 box 18; T1 line 31200), in dollars — the ITA para. 118.7(a) credit, which the statute caps at the maximum premiums payable by the individual for the year under the Employment Insurance Act. Quebec parental insurance plan premiums, credited separately under paras. 118.7(a.1)/(a.2), are not modelled in v1.",
    default: {
      value: "0",
      rationale: "Assumed no EI premiums withheld absent contrary input",
    },
  },

  // ---- conditional qualification: ASK, never assume (Jason, 2026-08-01) ----
  //
  // Each fact below exists because a rule turned on a condition the catalogue
  // could not see, and the rule was either refusing or approximating in
  // consequence. The standing instruction is to ask instead. Every one
  // defaults to the value that makes it a NON-question for a filer it does
  // not concern, so nobody is asked about a permanent establishment they do
  // not have.
  {
    id: "spouseIsEligibleIndividualForCwb",
    type: "bool",
    description:
      "The cohabiting spouse or common-law partner is themselves an 'eligible individual' for the Canada Workers Benefit — ITA s. 122.7(1) defines 'eligible spouse' as a person who was the individual's cohabiting spouse or common-law partner at year end AND who is an eligible individual in their own right (resident throughout the year, 19 or older or with a spouse/child, not a full-time student for more than 13 weeks without an eligible dependant, not confined to a prison for 90 days or more). Marital status alone does NOT establish this, and the corpus approximated it that way until 2026-08-01: a filer married to a full-time student, a non-resident, or someone incarcerated most of the year has NO eligible spouse and is priced as a single filer. Getting it wrong moves the CWB maximum, the phase-out base, and — in Quebec, where the four family categories are priced separately — the rate as well.",
    default: {
      value: false,
      rationale:
        "Assumed no eligible spouse absent contrary input — the s. 122.7(1) test is conjunctive and cannot be inferred from marital status",
    },
  },
  {
    id: "supportingPersonQualifyingWeeks",
    type: "int",
    min: "0",
    description:
      "Number of weeks in the year during which child care expenses were incurred and throughout which a supporting person of the child was, per ITA s. 63(2) element C: (A) a student in full-time attendance at a designated educational institution or secondary school in a program of at least 3 consecutive weeks requiring at least 10 hours per week; (B) certified in writing by a medical doctor or nurse practitioner as incapable of caring for children through mental or physical infirmity AND confined for at least 2 weeks to bed, a wheelchair, or as a patient in a hospital or similar institution, or as likely to be so incapable for a long, continuous and indefinite period; (C) confined to a prison or similar institution for at least 2 weeks; or (D) living separate and apart from the taxpayer at year end because of a breakdown of the marriage or common-law partnership. Reported on Form T778. Only relevant where the TAXPAYER has the higher income — s. 63(2) does not otherwise apply, so a lower-earning claimant is never asked.",
    default: {
      value: "0",
      rationale:
        "Assumed no weeks of supporting-person incapacity, schooling, confinement or separation absent contrary input",
    },
  },
  {
    id: "eiSpecialBenefits",
    type: "money",
    min: "0",
    description:
      "The portion of Employment Insurance benefits received that are SPECIAL benefits — sickness, maternity, parental, compassionate care and family caregiver benefits — in dollars. Employment Insurance Act s. 145(1)(a) excludes special benefits (and Part VII.1 benefits) from the base on which the benefit repayment is computed, so a claimant whose EI was entirely parental benefits repays nothing however high their income. This is a strict subset of eiBenefits and must not exceed it.",
    default: {
      value: "0",
      rationale:
        "Assumed no special benefits absent contrary input — the conservative direction, since special benefits REDUCE the repayment base",
    },
  },
  // ---- deferred federal features ----
  {
    id: "electedSplitPensionAmount",
    type: "money",
    min: "0",
    description:
      "The split-pension amount jointly elected with a spouse or common-law partner on Form T1032 (ITA s. 60.03), in dollars. Enter it POSITIVE. It is DEDUCTED by the pensioner (T1 line 21000) and INCLUDED by the transferee (line 11600) — so the same figure moves in opposite directions on the two returns, and `isPensionSplitTransferee` says which side this return is. s. 60.03 caps the election at 0.5 x eligible pension income x months married / months in the year; the corpus cannot verify the election against the OTHER return, so the amount is ATTESTED and only the 50% ceiling is enforced.",
    default: { value: "0", rationale: "Assumed no pension income split absent contrary input" },
  },
  {
    id: "isPensionSplitTransferee",
    type: "bool",
    description:
      "This return belongs to the pension TRANSFEREE — the spouse RECEIVING the split-pension amount, who includes it in income under ITA s. 56(1)(a.2) — rather than to the pensioner, who deducts it under s. 60(c). Without this the corpus cannot tell which side of the election it is looking at, and would move the money the wrong way.",
    default: { value: false, rationale: "Assumed this return is the pensioner's, who DEDUCTS the amount" },
  },
  {
    id: "movingExpenses",
    type: "money",
    min: "0",
    description:
      "Moving expenses paid for an eligible relocation (ITA s. 62), in dollars — T1 line 21900 via Form T1-M. s. 62(1)(c) caps the deduction at the income earned at the NEW work location, with the excess carried forward. Whether the relocation is 'eligible' — at least 40 km closer to the new work or school — is ATTESTED.",
    default: { value: "0", rationale: "Assumed no moving expenses absent contrary input" },
  },
  {
    id: "incomeAtNewWorkLocation",
    type: "money",
    min: "0",
    description:
      "Income from employment or business earned at the NEW work location after an eligible relocation, in dollars. ITA s. 62(1)(c)(i) limits the moving expense deduction to this amount; anything above it carries forward. Read only when movingExpenses is claimed.",
    default: { value: "0", rationale: "Not read unless moving expenses are claimed" },
  },
  {
    id: "minimumTaxCarryoverAvailable",
    type: "money",
    min: "0",
    description:
      "Unused additional tax from the alternative minimum tax of the SEVEN preceding taxation years, still available to deduct (ITA s. 120.2(1)(a)), in dollars — T1 line 40427. CRA tracks the balance; one tax year cannot reconstruct it, so it is ATTESTED. The s. 120.2(1)(b) cap — the excess of regular tax over this year's minimum amount — IS enforced, which is what stops a carryover being used to drop tax below the current year's floor.",
    default: { value: "0", rationale: "Assumed no minimum tax carryover available absent contrary input" },
  },
  {
    id: "nonCapitalLossesOtherYears",
    type: "money",
    min: "0",
    description:
      "Non-capital losses of other years claimed this year (ITA s. 111(1)(a)), in dollars, entered positive — T1 line 25200. Deductible in computing TAXABLE income against income from any source, unlike net capital losses. Carry-forward is 20 years and carry-back 3. The balance is ATTESTED; the corpus holds one year.",
    default: { value: "0", rationale: "Assumed no non-capital losses from other years absent contrary input" },
  },
  {
    id: "capitalGainsDeduction",
    type: "money",
    min: "0",
    description:
      "Capital gains deduction claimed under ITA s. 110.6 (the lifetime capital gains exemption), in dollars — T1 line 25400. Available on qualified small business corporation shares and qualified farm or fishing property. The LIFETIME limit is $1,250,000 of capital gains for 2025 dispositions, and the deduction is against the TAXABLE half. The lifetime balance is CRA-tracked and ATTESTED; the corpus enforces only that the claim cannot exceed the year's net taxable capital gains.",
    default: { value: "0", rationale: "Assumed no capital gains deduction claimed absent contrary input" },
  },
  {
    id: "foreignNonBusinessIncome",
    type: "money",
    min: "0",
    description:
      "Net foreign non-business income for the year, in dollars, on which non-business income tax was paid to a foreign country (ITA s. 126(1)). Included in total income as well — this fact identifies the PORTION that is foreign, for the credit's proportional limit.",
    default: { value: "0", rationale: "Assumed no foreign income absent contrary input" },
  },
  {
    id: "foreignNonBusinessTaxPaid",
    type: "money",
    min: "0",
    description:
      "Non-business income tax paid to a foreign country for the year, in dollars (ITA s. 126(1), (7)), net of any amount deductible under ss. 20(11) or 20(12) — T1 line 40500 via Form T2209.",
    default: { value: "0", rationale: "Assumed no foreign tax paid absent contrary input" },
  },

  {
    id: "advancedCwbReceived",
    type: "money",
    min: "0",
    description:
      "Advanced Canada Workers Benefit received during the year (ITA s. 122.72), in dollars — boxes 10 and 11 of all RC210 slips, reported at T1 line 41500. CRA pays up to half the prior year's CWB in advance, and the return reconciles: the ADVANCE is added back at line 41500 (increasing net federal tax) while the full year's entitlement is claimed at line 45300. So this is not a credit — it is the clawback half of a reconciliation, and omitting it UNDERSTATES net federal tax for anyone who received advances.",
    default: { value: "0", rationale: "Assumed no advanced CWB received absent contrary input" },
  },

  // ---- other refundable credits, T1 Step 6 ----
  {
    id: "eligibleEducatorSupplies",
    type: "money",
    min: "0",
    description:
      "Eligible supplies expense of an eligible educator for the year (ITA s. 122.9), in dollars — T1 line 46800. 'Teaching supplies' means consumable supplies and prescribed durable goods. The credit is 25% of the LEAST of $1,000 and this amount, so anything above $1,000 is wasted. Whether the claimant is an 'eligible educator' — employed in Canada as a teacher or early childhood educator and holding a valid provincial certificate — is ATTESTED, as is the s. 122.9(3) certificate from the employer.",
    default: { value: "0", rationale: "Assumed no eligible educator supplies absent contrary input" },
  },
  {
    id: "mhrtcQualifyingExpenditure",
    type: "money",
    min: "0",
    description:
      "Qualifying expenditure for a qualifying renovation that ended in the year, for the multigenerational home renovation tax credit (ITA s. 122.92), in dollars — T1 line 45355 via Schedule 12. The renovation must create a self-contained secondary unit for a qualifying individual (a senior or an adult eligible for the disability tax credit). The credit is the appropriate percentage of the least of $50,000 and this amount. Whether the renovation and the individual qualify is ATTESTED.",
    default: { value: "0", rationale: "Assumed no qualifying renovation absent contrary input" },
  },
  {
    id: "trainingAmountLimit",
    type: "money",
    min: "0",
    description:
      "The individual's Canada training credit limit for the year (ITA s. 122.91(2)), in dollars — a running balance CRA computes and reports on the notice of assessment. It accumulates $250 a year for those meeting the age and income conditions and is reduced by credits already claimed. The corpus holds one tax year and cannot reconstruct the balance, so it is ATTESTED; the s. 122.91(1) cap at 50% of eligible tuition IS enforced.",
    default: { value: "0", rationale: "Assumed no accumulated training credit limit absent contrary input" },
  },
  {
    id: "investmentTaxCreditRefund",
    type: "money",
    min: "0",
    description:
      "Refundable portion of the investment tax credit (ITA s. 127.1), in dollars — T1 line 45400, from Form T2038(IND). Attested: the underlying credit depends on qualified expenditures the corpus does not model.",
    default: { value: "0", rationale: "Assumed no refundable investment tax credit absent contrary input" },
  },
  {
    id: "partXII2TaxCredit",
    type: "money",
    min: "0",
    description:
      "Part XII.2 tax credit (ITA s. 210.2), in dollars — T1 line 45600, from box 38 of T3 slips and box 209 of T5013 slips. Attested from the slip.",
    default: { value: "0", rationale: "Assumed no Part XII.2 credit absent contrary input" },
  },
  {
    id: "employeeGstHstRebate",
    type: "money",
    min: "0",
    description:
      "Employee and partner GST/HST rebate (Excise Tax Act s. 253), in dollars — T1 line 45700, from Form GST370. Attested: it is computed on employment expenses under a different Act.",
    default: { value: "0", rationale: "Assumed no employee GST/HST rebate absent contrary input" },
  },
  {
    id: "journalismLabourTaxCredit",
    type: "money",
    min: "0",
    description:
      "Canadian journalism labour tax credit allocated to the individual (ITA s. 125.6), in dollars — T1 line 47555, from box 236 of T5013 slips. Attested from the slip.",
    default: { value: "0", rationale: "Assumed no journalism labour credit absent contrary input" },
  },
  {
    id: "fuelChargeProceedsToFarmers",
    type: "money",
    min: "0",
    description:
      "Return of fuel charge proceeds to farmers tax credit (ITA s. 127.42), in dollars — T1 line 47556, from Form T2043. Attested: it is a rate per dollar of eligible farming expenses, varying by province and year.",
    default: { value: "0", rationale: "Assumed no fuel charge proceeds credit absent contrary input" },
  },
  {
    id: "taxPaidByInstalments",
    type: "money",
    min: "0",
    description:
      "Tax paid by instalments during the year (ITA s. 156), in dollars — T1 line 47600. Attested: it is what the taxpayer actually remitted, which no computation can derive.",
    default: { value: "0", rationale: "Assumed no instalments paid absent contrary input" },
  },

  // ---- Canada Child Benefit (s. 122.6, 122.61) ----
  {
    id: "spouseWorkingIncome",
    type: "money",
    min: "0",
    description:
      "The eligible spouse's WORKING income for the Canada Workers Benefit (ITA s. 122.7(1)) — their employment and business income, Schedule 6 line 5 column 2 — in dollars. Distinct from spouseNetIncome, which is line 23600 and includes pensions, investment income and benefits. Both are needed: Schedule 6 line 14 picks the LOWER-earning spouse by comparing WORKING incomes, then exempts the lesser of that person's working income and their net income.",
    default: { value: "0", rationale: "Assumed no spousal working income absent contrary input" },
  },
  {
    id: "isYukonFirstNationsSettlementLandResident",
    type: "bool",
    description:
      "Citizen of a self-governing Yukon First Nation who resided on that First Nation's settlement land at the end of the year, and so may claim the Yukon First Nations income tax credit on Form YT432. NOTE: setting this REFUSES rather than computing — the credit abates both Yukon and federal tax under the self-government agreements, and this corpus models neither share.",
    default: { value: false, rationale: "Assumed not resident on Yukon settlement land absent contrary input" },
  },
  {
    id: "uccbIncome",
    type: "money",
    min: "0",
    description:
      "Universal child care benefit included in income under ITA s. 56(6), T1 line 11700, in dollars. TAXABLE, so it enters total income — but s. 122.6 'adjusted income' excludes it, which means it raises tax while NOT reducing the Canada Child Benefit, the GST/HST credit, the Canada Workers Benefit or the provincial low-income reductions. The UCCB was replaced by the CCB in 2016, so a 2025 amount here would be arrears or a reassessment.",
    default: { value: "0", rationale: "Assumed no universal child care benefit absent contrary input" },
  },
  {
    id: "rdspIncome",
    type: "money",
    min: "0",
    description:
      "Registered disability savings plan income included under ITA para. 56(1)(q.1), T1 line 12500, in dollars. Taxable, and excluded from s. 122.6 'adjusted income' on the same footing as the UCCB — so it raises tax without reducing the income-tested benefits.",
    default: { value: "0", rationale: "Assumed no RDSP income absent contrary input" },
  },
  {
    id: "politicalContributionsFederal",
    type: "money",
    min: "0",
    description:
      "Total contributions to a registered federal political party, a registered association or a candidate in a federal election, in dollars — T1 line 40900. The credit at line 41000 is computed from it: 75% of the first $400, 50% of the next $350 and 33.33% of the rest, capped at $650.",
    default: { value: "0", rationale: "Assumed no federal political contributions absent contrary input" },
  },
  {
    id: "provincialPoliticalContributionCredit",
    type: "money",
    min: "0",
    description:
      "The provincial or territorial political contribution TAX CREDIT from the filer's own Form 428 worksheet, in dollars — not the contributions themselves. ATTESTED because the tier thresholds and the maximum differ in every jurisdiction: the cap is $500 in BC, New Brunswick, PEI and the Northwest Territories, $650 in Saskatchewan and Yukon, $750 in Nova Scotia and $1,000 in Alberta and Manitoba. A Part C credit against tax, so it is worth its face value rather than the province's credit rate.",
    default: { value: "0", rationale: "Assumed no provincial political contributions absent contrary input" },
  },
  {
    id: "provincialLabourSponsoredCredit",
    type: "money",
    min: "0",
    description:
      "Labour-sponsored, venture capital, employee share ownership, stock savings or equivalent provincial investment TAX CREDIT claimed on Form 428, in dollars — Saskatchewan's T2C slip credit (maximum $875), Nova Scotia's Form NSLSV credit (maximum $2,000), BC's employee share ownership and venture capital credits, Manitoba's Form T1256-1 credit, and their equivalents elsewhere. ATTESTED: each rests on a slip or a provincial form that is not modelled here.",
    default: { value: "0", rationale: "Assumed no labour-sponsored or venture capital credit absent contrary input" },
  },
  {
    id: "provincialForeignTaxCredit",
    type: "money",
    min: "0",
    description:
      "Provincial or territorial foreign tax credit from Form T2036, in dollars. ATTESTED: T2036 apportions foreign non-business tax between the federal s. 126 credit and the province, and the provincial share depends on the federal credit already claimed, which makes it a form of its own rather than a parameter.",
    default: { value: "0", rationale: "Assumed no provincial foreign tax credit absent contrary input" },
  },
  {
    id: "provincialCaregiverAmount",
    type: "money",
    min: "0",
    description:
      "The provincial or territorial caregiver amount from the filer's own Form 428 worksheet, in dollars — Ontario line 58185, British Columbia line 58175, and line 58400 elsewhere. ATTESTED: every province computes it per dependant against that dependant's net income using its OWN base and maximum, none of which match the federal figures, and a per-dependant income list is not expressible here. Only one province's figure is ever needed, because a filer is resident in exactly one. Yukon takes the FEDERAL amounts instead and ignores this fact.",
    default: { value: "0", rationale: "Assumed no provincial caregiver amount absent contrary input" },
  },
  {
    id: "provincialInfirmDependantAmount",
    type: "money",
    min: "0",
    description:
      "Provincial or territorial amount for infirm dependants age 18 or older — Form 428 line 58200, in dollars. ATTESTED, per dependant, as for provincialCaregiverAmount. Ontario, British Columbia and Yukon have NO line 58200: Ontario and BC fold it into their single combined caregiver amount, and Yukon uses the federal lines, so the fact is ignored for those three.",
    default: { value: "0", rationale: "Assumed no infirm dependants 18 or older absent contrary input" },
  },
  {
    id: "provincialDisabilityTransferredAmount",
    type: "money",
    min: "0",
    description:
      "Disability amount transferred from a dependant on the provincial or territorial Form 428, line 58480, in dollars. ATTESTED: each province's worksheet uses its own base and supplement — Ontario $10,298 / $6,007, BC $9,699 / $5,659, Alberta $17,219 / $12,922 — so the federal figure cannot be reused. Every one of the twelve jurisdictions has this line.",
    default: { value: "0", rationale: "Assumed no disability amount transferred absent contrary input" },
  },
  {
    id: "provincialTuitionTransferredAmount",
    type: "money",
    min: "0",
    description:
      "Tuition amount transferred from a child or grandchild on the provincial or territorial Form 428, line 58600, in dollars. ATTESTED, as the federal equivalent is. NOTE: Ontario, Alberta and Saskatchewan have NO such line — their Forms 428 carry no tuition transfer from a child — so the fact is ignored for those three and claiming it there would be wrong.",
    default: { value: "0", rationale: "Assumed no tuition transferred from a child absent contrary input" },
  },
  {
    id: "provincialAmountsTransferredFromSpouse",
    type: "money",
    min: "0",
    description:
      "Amounts transferred from a spouse or common-law partner on the provincial or territorial Form 428, line 58640, via the province's Schedule (S2), in dollars. ATTESTED: the schedule works from the spouse's own return and uses provincial amounts throughout. Every one of the twelve jurisdictions has this line.",
    default: { value: "0", rationale: "Assumed no amounts transferred from a spouse absent contrary input" },
  },
  {
    id: "spouseIsDependentDueToInfirmity",
    type: "bool",
    description:
      "Spouse or common-law partner was dependent on the taxpayer by reason of MENTAL OR PHYSICAL INFIRMITY at any time in the year — element C of ITA para. 118(1)(a), worth an extra $2,687 in the line 30300 claim and opening the line 30425 Canada caregiver amount. Distinct from spouseHasDisabilityTaxCert: the caregiver test is dependency due to infirmity, which CRA may support with a medical practitioner's statement, not an approved Form T2201.",
    default: { value: false, rationale: "Assumed spouse not dependent by reason of infirmity absent contrary input" },
  },
  {
    id: "eligibleDependantIsInfirm",
    type: "bool",
    description:
      "The eligible dependant claimed at line 30400 was dependent on the taxpayer by reason of mental or physical infirmity — element D of ITA para. 118(1)(b), worth an extra $2,687 in the line 30400 claim.",
    default: { value: false, rationale: "Assumed eligible dependant not infirm absent contrary input" },
  },
  {
    id: "eligibleDependantIsAge18OrOlder",
    type: "bool",
    description:
      "The eligible dependant claimed at line 30400 was 18 or older at the end of the year. Gates the line 30425 Canada caregiver amount, which Schedule 5 allows for an eligible dependant only where they are 18 or older; a dependant under 18 gets $2,687 either in the line 30400 claim OR at line 30500, never both.",
    default: { value: false, rationale: "Assumed eligible dependant under 18 absent contrary input" },
  },
  {
    id: "numInfirmChildrenUnder18",
    type: "int",
    min: "0",
    description:
      "Number of the taxpayer's (or their spouse's) children UNDER 18 at the end of the year who, by reason of mental or physical infirmity, are likely to be dependent on others for significantly more assistance than children of the same age, for a long and continuous period of indefinite duration (ITA para. 118(1)(b.1)). T1 line 30500 claims $2,687 for each. Do NOT count a child already claimed at line 30400.",
    default: { value: "0", rationale: "Assumed no infirm children under 18 absent contrary input" },
  },
  {
    id: "canadaCaregiverAmountOtherDependants",
    type: "money",
    min: "0",
    description:
      "Total allowable Canada caregiver amount for infirm dependants 18 or older OTHER than a spouse or the eligible dependant claimed at line 30400 — T1 line 30450 via Schedule 5, in dollars. ATTESTED as a total rather than derived, because Schedule 5 computes it per dependant as the lesser of $8,601 and $28,798 minus THAT dependant's net income, and a per-dependant income list is not expressible in this fact catalogue. The single-dependant case is $8,601 where their net income is $20,197 or less.",
    default: { value: "0", rationale: "Assumed no other infirm dependants absent contrary input" },
  },
  {
    id: "disabilityAmountTransferredFromDependant",
    type: "money",
    min: "0",
    description:
      "Disability amount transferred from a dependant (ITA s. 118.3(2)), T1 line 31800, in dollars. ATTESTED: the Federal Worksheet computes it per dependant from a $10,138 base plus a $5,914 supplement for a dependant under 18, reduced by child care and attendant care expenses above $3,464 and by the dependant's own use of the credit, none of which is expressible here.",
    default: { value: "0", rationale: "Assumed no disability amount transferred absent contrary input" },
  },
  {
    id: "tuitionAmountTransferredFromChild",
    type: "money",
    min: "0",
    description:
      "Tuition amount transferred from a child or grandchild (ITA s. 118.9), T1 line 32400, in dollars. ATTESTED: it depends on the student's own return — the transfer is limited to $5,000 less the amount the student needs to reduce their own tax to nil.",
    default: { value: "0", rationale: "Assumed no tuition transferred from a child absent contrary input" },
  },
  {
    id: "amountsTransferredFromSpouse",
    type: "money",
    min: "0",
    description:
      "Amounts transferred from a spouse or common-law partner (ITA s. 118.8), T1 line 32600 via Schedule 2, in dollars. ATTESTED: Schedule 2 works from the spouse's own return — their unused age, pension, disability and tuition amounts after reducing their own tax to nil.",
    default: { value: "0", rationale: "Assumed no amounts transferred from a spouse absent contrary input" },
  },
  {
    id: "claimsHomeBuyersAmount",
    type: "bool",
    description:
      "Qualifies for the home buyers' amount (ITA s. 118.05) — acquired a qualifying home and neither the taxpayer nor their spouse lived in another owned home in the year or the four preceding years, OR the taxpayer is eligible for the disability tax credit and the home better suits their needs. T1 line 31270, a flat $10,000 claim.",
    default: { value: false, rationale: "Assumed no qualifying home purchase absent contrary input" },
  },
  {
    id: "homeAccessibilityExpenses",
    type: "money",
    min: "0",
    description:
      "Qualifying renovation expenditures for the home accessibility tax credit (ITA s. 118.041), T1 line 31285, in dollars. The claim is capped at $20,000 per eligible dwelling. Whether the individual and the renovation qualify is ATTESTED.",
    default: { value: "0", rationale: "Assumed no home accessibility expenses absent contrary input" },
  },
  {
    id: "adoptionExpenses",
    type: "money",
    min: "0",
    description:
      "The amount of eligible adoption expenses claimable for ALL eligible children, net of reimbursements and assistance — T1 line 31300, in dollars. Enter the figure CRA's line 31300 instruction asks for, which already has the per-child maximum applied: s. 118.01(2) caps the claim at $19,580 for EACH eligible child, not per return, and this catalogue cannot hold a per-child expense list. numAdoptedChildren then lets the engine enforce that cap as an upper bound.",
    default: { value: "0", rationale: "Assumed no adoption expenses absent contrary input" },
  },
  {
    id: "numAdoptedChildren",
    type: "int",
    min: "0",
    description:
      "Number of eligible children whose adoption period ENDED in the taxation year — the children the line 31300 claim covers. s. 118.01(2) applies its maximum per child, so this sets the ceiling on the claim. An eligible child is one under 18 when the adoption order is issued or recognized in Canada.",
    default: { value: "0", rationale: "Assumed no adoptions completed in the year absent contrary input" },
  },
  {
    id: "investmentTaxCreditNonRefundable",
    type: "money",
    min: "0",
    description:
      "Non-refundable investment tax credit, T1 line 41200 via Form T2038(IND), in dollars. ATTESTED as the credit itself: T2038 carries per-expenditure rates, an unused balance from prior years and a carryforward, none of which this corpus tracks. Distinct from investmentTaxCreditRefund, which is the REFUNDABLE portion at line 45400.",
    default: { value: "0", rationale: "Assumed no investment tax credit absent contrary input" },
  },
  {
    id: "labourSponsoredFundsTaxCredit",
    type: "money",
    min: "0",
    description:
      "Federal labour-sponsored funds tax credit, T1 line 41400, in dollars — the ALLOWABLE CREDIT, which is what the return asks for; line 41300 is the net cost of the shares and the T1 states no rate for converting one to the other. Available only for a provincially registered fund, the federally registered credit having been repealed.",
    default: { value: "0", rationale: "Assumed no labour-sponsored funds credit absent contrary input" },
  },
  {
    id: "netRentalIncome",
    type: "money",
    min: "0",
    description:
      "Net rental income after expenses, T1 line 12600 via Form T776, in dollars. The NET figure the form carries, not gross rents: T776 deducts mortgage interest, property tax, insurance, repairs and capital cost allowance, none of which this corpus models.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "limitedPartnershipIncome",
    type: "money",
    min: "0",
    description:
      "Net partnership income for a limited or non-active partner, T1 line 12200, in dollars. Active partners report through selfEmploymentIncome instead.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "supportPaymentsReceived",
    type: "money",
    min: "0",
    description:
      "TAXABLE support payments received, T1 line 12800, in dollars — the taxable portion only. Spousal support under a written agreement or court order is generally taxable; child support under any agreement made after April 1997 is NOT, and must be excluded here.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "fhsaIncome",
    type: "money",
    min: "0",
    description:
      "Taxable first home savings account income, T1 lines 12905 and 12906 combined, in dollars — withdrawals that were not qualifying withdrawals, per the T4FHSA slip.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "otherIncome",
    type: "money",
    min: "0",
    description:
      "Other income, T1 line 13000, in dollars — the catch-all for amounts with no line of their own, such as retiring allowances, death benefits above the exemption and certain lump sums.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "taxableScholarshipIncome",
    type: "money",
    min: "0",
    description:
      "TAXABLE scholarship, fellowship, bursary and artists' project grant income, T1 line 13010, in dollars — net of the s. 56(3) exemption, which fully exempts most post-secondary awards and which this corpus does not compute.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "registeredPensionPlanDeduction",
    type: "money",
    min: "0",
    description:
      "Registered pension plan contributions, T1 line 20700, in dollars — box 20 of the T4 slip.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "fhsaDeduction",
    type: "money",
    min: "0",
    description:
      "FHSA deduction, T1 line 20805 via Schedule 15, in dollars.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "prppEmployerContributions",
    type: "money",
    min: "0",
    description:
      "Pooled registered pension plan employer contributions, T1 line 20810, in dollars.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "disabilitySupportsDeduction",
    type: "money",
    min: "0",
    description:
      "Disability supports deduction, T1 line 21500 via Form T929, in dollars (ITA s. 64).",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "carryingChargesAndInterest",
    type: "money",
    min: "0",
    description:
      "Carrying charges, interest expense and other investment expenses, T1 line 22100, in dollars — para. 20(1)(c) interest on money borrowed to earn income, and investment counsel fees.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "explorationAndDevelopmentExpenses",
    type: "money",
    min: "0",
    description:
      "Exploration and development expenses, T1 line 22400 via Form T1229, in dollars.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "otherEmploymentExpenses",
    type: "money",
    min: "0",
    description:
      "Other employment expenses, T1 line 22900 via Form T777, in dollars — requires a signed T2200 from the employer.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "clergyResidenceDeduction",
    type: "money",
    min: "0",
    description:
      "Clergy residence deduction, T1 line 23100 via Form T1223, in dollars (ITA para. 8(1)(c)).",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "armedForcesAndPoliceDeduction",
    type: "money",
    min: "0",
    description:
      "Canadian Armed Forces personnel and police deduction, T1 line 24400, in dollars — box 43 of the T4 slip, for a high-risk or current moderate-risk international mission.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "securityOptionsDeductions",
    type: "money",
    min: "0",
    description:
      "Security options deductions, T1 line 24900, in dollars — paras. 110(1)(d), (d.1) and (d.01).",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "limitedPartnershipLossesOtherYears",
    type: "money",
    min: "0",
    description:
      "Limited partnership losses of other years, T1 line 25100, in dollars (ITA subpara. 111(1)(e)).",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "northernResidentsDeduction",
    type: "money",
    min: "0",
    description:
      "Northern residents deductions, T1 line 25500 via Form T2222, in dollars — the residency and travel deductions under s. 110.7.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "additionalDeductions",
    type: "money",
    min: "0",
    description:
      "Additional deductions, T1 line 25600, in dollars — the specify-your-own line: exempt foreign income under a treaty, vow of perpetual poverty, adult basic education tuition assistance and the like.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "capitalGainsDeductionQualifyingTransfers",
    type: "money",
    min: "0",
    description:
      "Capital gains deduction for qualifying business transfers, T1 line 25395, in dollars (ITA s. 110.61, employee ownership trusts).",
    default: { value: "0", rationale: "Assumed nil absent contrary input" },
  },
  {
    id: "workersCompensationBenefits",
    type: "money",
    min: "0",
    description:
      "Workers' compensation benefits, box 10 of the T5007 slip — T1 line 14400, in dollars. Included in TOTAL income at line 14700 and deducted again at line 25000 in computing TAXABLE income, so it changes no tax directly. It does raise NET income at line 23600, which is what the Canada Child Benefit, the GST/HST credit, the Canada Workers Benefit, the OAS recovery tax, the medical expense floor and the provincial low-income reductions all measure on.",
    default: { value: "0", rationale: "Assumed no workers' compensation benefits absent contrary input" },
  },
  {
    id: "socialAssistancePayments",
    type: "money",
    min: "0",
    description:
      "Social assistance payments, T1 line 14500, in dollars. Treated exactly as workers' compensation is: into total income at line 14700, out again at line 25000, and counted in net income throughout.",
    default: { value: "0", rationale: "Assumed no social assistance payments absent contrary input" },
  },
  {
    id: "netFederalSupplements",
    type: "money",
    min: "0",
    description:
      "Net federal supplements — the Guaranteed Income Supplement and Allowance, box 21 of the T4A(OAS) slip — T1 line 14600, in dollars. Same treatment as lines 14400 and 14500, with one exception noted in the rule: where a filer reports line 14600 AND has more than $93,454 of the Federal Worksheet's line 9 amount, the line 25000 deduction is reduced. That combination is close to impossible, since the GIS is itself income-tested far below that.",
    default: { value: "0", rationale: "Assumed no net federal supplements absent contrary input" },
  },
  {
    id: "splitIncome",
    type: "money",
    min: "0",
    description:
      "SPLIT INCOME of a specified individual for the year (ITA s. 120.4(1)), in dollars — the amount Form T1206 carries to T1 line 40424 and to line 61510 of the provincial Form 428. ATTESTED, and it has to be: whether an amount is split income turns on 'specified individual', 'related business', 'excluded business', 'excluded shares', 'safe harbour capital return' and 'reasonable return', which are relational and factual tests about a private corporation and the taxpayer's contributions to it — none of them derivable from a return. Taxed at the HIGHEST individual percentage rather than at the graduated rates, which is the whole point of s. 120.4. DO NOT ALSO REPORT IT AS INCOME: para. 20(1)(ww) deducts split income in computing income, so it never reaches taxable income and is taxed only by s. 120.4(2). Entering the same dividends here AND in eligibleDividends or nonEligibleDividends taxes them twice.",
    default: { value: "0", rationale: "Assumed no split income absent contrary input" },
  },
  {
    id: "creditsAttributableToSplitIncome",
    type: "money",
    min: "0",
    description:
      "Element D of the ITA s. 120.4(3) floor, in dollars: the total of the s. 121 dividend tax credit and s. 126 foreign tax credit that can reasonably be considered to be in respect of an amount included in the split income. ATTESTED — the corpus knows the TOTAL dividend tax credit but not how much of the underlying dividend was split income, and that split is a fact about the payer corporation. Most split income IS non-eligible dividends from a private corporation, so this is usually the s. 121 credit on them.",
    default: { value: "0", rationale: "Assumed no credits attributable to split income absent contrary input" },
  },
  {
    id: "eiPremiumsPayableOnSelfEmployment",
    type: "money",
    min: "0",
    description:
      "Employment insurance premiums payable on self-employment and other eligible earnings — T1 line 42120 via Schedule 13, in dollars. ATTESTED: these arise only where the self-employed individual has ENTERED INTO AN AGREEMENT with the Canada Employment Insurance Commission to participate in EI special benefits, which is an election CRA tracks and no fact here can derive. Nil for the overwhelming majority of self-employed filers, who are not registered.",
    default: { value: "0", rationale: "Assumed not registered for EI special benefits absent contrary input" },
  },
  {
    id: "boardingSchoolOrOvernightCampExpenses",
    type: "money",
    min: "0",
    description:
      "The portion of childcareExpenses paid for a BOARDING SCHOOL or OVERNIGHT CAMP, in dollars — a subset of childcareExpenses, not an addition to it. ITA s. 63(1) caps this portion separately at the weekly periodic amount per child ($275, $200 or $125 by band) times the number of weeks, because a residential placement covers lodging as well as care.",
    default: { value: "0", rationale: "Assumed no boarding school or overnight camp expenses absent contrary input" },
  },
  {
    id: "boardingSchoolOrOvernightCampWeeks",
    type: "int",
    min: "0",
    description:
      "Number of weeks of boarding school or overnight camp attendance in the year. Multiplied by the per-child periodic amounts to cap the boarding-school portion of the s. 63(1) claim.",
    default: { value: "0", rationale: "Assumed no boarding school or camp weeks absent contrary input" },
  },
  {
    id: "isUnder18ForDisabilityAmount",
    type: "bool",
    description:
      "The taxpayer claiming the disability amount for themselves was UNDER 18 at 31 December. Adds a supplement to T1 line 31600 and to line 58440 of the provincial Form 428 — federally up to $5,914 on top of the $10,138 base, giving the $16,052 maximum the worksheet states. Nil for the ordinary adult claimant, which is why the base alone was modelled until 2026-08-03.",
    default: { value: false, rationale: "Assumed the disability claimant is 18 or older absent contrary input" },
  },
  {
    id: "childCareAndAttendantCareExpensesClaimed",
    type: "money",
    min: "0",
    description:
      "Total child care and attendant care expenses claimed for the disability claimant, by anyone — in dollars. Reduces the under-18 disability SUPPLEMENT dollar for dollar above a threshold ($3,464 federally), because the same costs cannot both fund a deduction and enlarge the credit. Only consulted where isUnder18ForDisabilityAmount is true.",
    default: { value: "0", rationale: "Assumed no child care or attendant care expenses claimed absent contrary input" },
  },
  {
    id: "medicalExpensesOtherDependants",
    type: "money",
    min: "0",
    description:
      "ALLOWABLE amount of medical expenses for other dependants — T1 line 33199 and line 58729 of the provincial Form 428 — in dollars. ATTESTED as the allowable figure the worksheet produces, not the raw expenses: the floor is applied per dependant against THAT dependant's own net income, and this catalogue cannot hold a per-dependant income list. Enter the provincial figure where it differs; the two worksheets use different ceilings.",
    default: { value: "0", rationale: "Assumed no medical expenses for other dependants absent contrary input" },
  },
  {
    id: "provincialOtherTaxCredits",
    type: "money",
    min: "0",
    description:
      "Any remaining provincial or territorial Part C tax credit from Form 428 that has no line of its own in this corpus, in dollars — a single attested total. The jurisdictions that still have one: Ontario's community food program donation credit for farmers; British Columbia's logging tax credit (Form FIN 542S/542P) and farmers' food donation credit; Saskatchewan's farm and small business capital gains credit (Form T1237); Nova Scotia's food bank tax credit for farmers; and Newfoundland's direct equity (T1272) and resort property investment (T1297) credits. All reduce provincial tax and none is refundable. NOT for the political contribution, labour-sponsored/venture capital, foreign tax or minimum tax carryover credits — those have their own facts or are computed, and entering them here would double-count.",
    default: { value: "0", rationale: "Assumed no other provincial tax credits absent contrary input" },
  },
  {
    id: "provincialForm479Credits",
    type: "money",
    min: "0",
    description:
      "Refundable provincial or territorial credits from Form 479, T1 line 47900, in dollars. ATTESTED: Form 479 is a separate return schedule per jurisdiction carrying credits this corpus does not model — Ontario's sales tax and energy credits via the OTB, BC's climate action credit, Saskatchewan's low-income credit and their equivalents. They are REFUNDABLE and paid alongside the assessment, so omitting them understates a refund.",
    default: { value: "0", rationale: "Assumed no Form 479 credits absent contrary input" },
  },
  {
    id: "currentYearLossesFromOfficeEmploymentBusinessOrProperty",
    type: "money",
    min: "0",
    description:
      "Total CURRENT-YEAR loss from an office, employment, business or property, entered as a POSITIVE number — ITA para. 3(d). Enter losses here rather than as negative income: para. 3(a) totals only the sources that produced income, and para. 3(d) then subtracts the losses, which is why every income fact in this catalogue carries min 0. Excludes an allowable business investment loss, which para. 3(d) lists separately and which the corpus deducts at line 21700 from businessInvestmentLosses. Excludes losses of OTHER years, which are s. 111 carryovers and belong to nonCapitalLossesOtherYears in Division C.",
    default: { value: "0", rationale: "Assumed no current-year losses absent contrary input" },
  },
  {
    id: "nonSpouseSupportingPersonNetIncome",
    type: "money",
    min: "0",
    description:
      "Net income of a s. 63(3) SUPPORTING PERSON who is not the taxpayer's spouse or common-law partner, in dollars — enter the LOWEST such person's income where there is more than one, since s. 63(2) turns on whether the taxpayer out-earns a supporting person. s. 63(3) defines a supporting person as someone other than the taxpayer who is (a) a parent of the child, (b) the taxpayer's spouse or common-law partner, or (c) an individual who deducted an amount under s. 118 for the child — provided they resided with the taxpayer at any time in the year or within 60 days after it. Limb (b) is covered by spouseNetIncome; this fact covers (a) and (c). Leave hasNonSpouseSupportingPerson false if there is none.",
    default: { value: "0", rationale: "Assumed no non-spouse supporting person absent contrary input" },
  },
  {
    id: "hasNonSpouseSupportingPerson",
    type: "bool",
    description:
      "A s. 63(3) supporting person other than a spouse or common-law partner resided with the taxpayer at some time in the year or within 60 days after — a co-resident parent of the child under limb (a), or someone who claimed the child under s. 118 under limb (c). Asked separately because income alone cannot distinguish 'no such person' from 'such a person with nil income', and the two give opposite answers under s. 63(2).",
    default: { value: false, rationale: "Assumed no non-spouse supporting person absent contrary input" },
  },
  {
    id: "unusedTuitionCarryforward",
    type: "money",
    min: "0",
    description:
      "Unused federal tuition amount carried forward from prior years, as shown on the latest notice of assessment — Schedule 11 line 9, in dollars. ATTESTED, like every CRA-tracked balance in this corpus: s. 118.61(1) accumulates it across every year the individual has filed. Held as an AMOUNT, not a credit, which is how CRA's Schedule 11 tracks it. Pre-2017 education and textbook amounts are already folded into the assessed figure.",
    default: { value: "0", rationale: "Assumed no unused tuition carried forward absent contrary input" },
  },
  {
    id: "volunteerFirefighterHours",
    type: "int",
    min: "0",
    description:
      "Hours of ELIGIBLE VOLUNTEER FIREFIGHTING SERVICES performed in the year (ITA s. 118.06(1)). Asked as HOURS rather than as a yes/no qualification because s. 118.06(2)(a) counts hours of firefighting and of search and rescue TOGETHER toward its 200-hour threshold — so 120 hours here plus 90 hours of search and rescue qualifies, and no pair of booleans can say that.",
    default: { value: "0", rationale: "Assumed no volunteer firefighting hours absent contrary input" },
  },
  {
    id: "searchAndRescueVolunteerHours",
    type: "int",
    min: "0",
    description:
      "Hours of ELIGIBLE SEARCH AND RESCUE VOLUNTEER SERVICES performed in the year (ITA s. 118.07(1)), for an organization that is a member of the Search and Rescue Volunteer Association of Canada, the Civil Air Search and Rescue Association or the Canadian Coast Guard Auxiliary, or is recognized by a provincial, municipal or public authority. Counted together with volunteerFirefighterHours against the 200-hour threshold.",
    default: { value: "0", rationale: "Assumed no search and rescue volunteer hours absent contrary input" },
  },
  {
    id: "spouseHasDisabilityTaxCert",
    type: "bool",
    description:
      "Spouse or common-law partner has an approved Form T2201 disability tax credit certificate. Asked separately from the taxpayer's own hasDisabilityTaxCert because Manitoba's Schedule MB428-A line 6 claims $2,752 for the spouse's disability specifically, on top of any claim for the taxpayer.",
    default: { value: false, rationale: "Assumed no spousal disability certificate absent contrary input" },
  },
  {
    id: "numDisabledDependantsOver18",
    type: "int",
    min: "0",
    description:
      "Number of dependants OTHER than the spouse or common-law partner, born in 2007 or earlier (i.e. 19 or older at the end of TY2025), who have an approved disability tax credit certificate. Manitoba's Schedule MB428-A line 8 claims $2,752 for each. Distinct from numChildrenWithDisabilityCert, which counts s. 63(3) eligible children for the child care expense bands.",
    default: { value: "0", rationale: "Assumed no disabled adult dependants absent contrary input" },
  },
  {
    id: "numDependentChildrenUnder19",
    type: "int",
    min: "0",
    description:
      "Number of dependent children who were UNDER 19 at the end of the taxation year. Saskatchewan's Form SK428 line 18 states the test as 'born in 2007 or later', which for TY2025 is exactly this: a child born in 2007 is 18 at the end of 2025, and one born in 2006 is 19. Asked rather than derived from the CCB counts, which are keyed to the benefit-year age bands (under 6, 6 to 17) and would silently exclude an 18-year-old.",
    default: { value: "0", rationale: "Assumed no dependent children absent contrary input" },
  },
  {
    id: "numCcbChildrenUnder6",
    type: "int",
    min: "0",
    description:
      "Number of QUALIFIED DEPENDANTS under 6 at the beginning of the benefit month (ITA s. 122.61(1), element E paragraph (a)). s. 122.6 'qualified dependant' means a person who is UNDER 18, resides with the individual, and of whom the individual is the parent who primarily fulfils the responsibility for care and upbringing. Note the age ceiling is 18 here and 19 for the GST credit's own 'qualified dependant' (s. 122.5(1)) — different definitions in different sections, so the counts are separate facts.",
    default: { value: "0", rationale: "Assumed no children under 6 absent contrary input" },
  },
  {
    id: "numCcbChildren6to17",
    type: "int",
    min: "0",
    description:
      "Number of QUALIFIED DEPENDANTS aged 6 to 17 at the beginning of the benefit month (ITA s. 122.61(1), element E paragraph (b)). Same s. 122.6 definition as the under-6 count; the two bands carry different maximum amounts.",
    default: { value: "0", rationale: "Assumed no children aged 6 to 17 absent contrary input" },
  },
  {
    id: "numCcbChildrenWithDisabilityCert",
    type: "int",
    min: "0",
    description:
      "Number of qualified dependants for whom an amount may be deducted under ITA s. 118.3 (the disability tax credit) — element N of the s. 122.61(1) formula, which drives the Child Disability Benefit. A subset of the two age counts, not additional to them.",
    default: { value: "0", rationale: "Assumed no children with a disability certificate absent contrary input" },
  },

  // ---- GST/HST credit (s. 122.5) ----
  {
    id: "hasGstcQualifiedRelation",
    type: "bool",
    description:
      "The individual had a QUALIFIED RELATION for the GST/HST credit — a cohabiting spouse or common-law partner at the BEGINNING OF THE SPECIFIED MONTH (ITA s. 122.5(1)). This is deliberately separate from `maritalStatus`, which is measured at December 31: a TY2025 return drives payments from July 2026 to April 2027, so a couple that separates in the intervening months has a spouse on the return and no qualified relation for some or all of the payments. Conflating the two would give the wrong credit.",
    default: {
      value: false,
      rationale:
        "Assumed no qualified relation absent contrary input — it is measured at a different date from marital status and cannot be inferred from it",
    },
  },
  {
    id: "numGstcQualifiedDependants",
    type: "int",
    min: "0",
    description:
      "Number of QUALIFIED DEPENDANTS for the GST/HST credit (ITA s. 122.5(1)): a person who at the beginning of the specified month is the individual's child or dependent for support, resides with the individual, is UNDER 19, is not an eligible individual in their own right, and is not a qualified relation of anyone. Separate from `numDependantsUnder19` — that fact serves the CWB's s. 122.7(1) 'eligible dependant', a different test — and separate again from the Canada Child Benefit's s. 122.6 'qualified dependant', which is under 18. Three age tests, three definitions; reusing one for another is a silent defect.",
    default: {
      value: "0",
      rationale: "Assumed no qualified dependants absent contrary input",
    },
  },
  {
    id: "isSharedCustodyParent",
    type: "bool",
    description:
      "The individual is a SHARED-CUSTODY PARENT (ITA s. 122.6, as applied by ss. 122.5(3.06) and 122.61(1.1)) in respect of one or more qualified dependants — the child resides with the individual and another parent on an approximately equal basis, and both would otherwise be eligible individuals. Where it applies the entitlement is halved: s. 122.5(3.06) computes 0.5 x (A + B).",
    default: {
      value: false,
      rationale: "Assumed sole custody absent contrary input",
    },
  },

  // ---- capital losses (s. 38(b)-(c), s. 3(b), s. 111(1)(b)) ----
  {
    id: "capitalLosses",
    type: "money",
    min: "0",
    description:
      "Capital losses realized in the year BEFORE the inclusion rate (Schedule 3), in dollars, entered as a POSITIVE number. ITA s. 38(b) makes the allowable capital loss 1/2 of the capital loss, mirroring s. 38(a) on the gain side. Under s. 3(b) allowable capital losses are netted against taxable capital gains of the SAME year and against nothing else — they do not reduce employment or business income. Any excess becomes a net capital loss under s. 111(1)(b), deductible only against capital gains of other years.",
    default: {
      value: "0",
      rationale: "Assumed no capital losses absent contrary input",
    },
  },
  {
    id: "netCapitalLossesOtherYears",
    type: "money",
    min: "0",
    description:
      "Net capital losses of OTHER years claimed this year (T1 line 25300), in dollars, entered as a positive number. ITA s. 111(1)(b) allows net capital losses of any preceding year and the three following years to be deducted in computing taxable income, and s. 111(1.1) limits the deduction to the net taxable capital gains of the year — a net capital loss cannot create or increase a loss against other income. The corpus does not track a loss balance across years, so the amount claimed is ATTESTED; the s. 111(1.1) cap is enforced.",
    default: {
      value: "0",
      rationale: "Assumed no net capital losses carried from other years absent contrary input",
    },
  },
  {
    id: "businessInvestmentLosses",
    type: "money",
    min: "0",
    description:
      "Business investment losses for the year BEFORE the inclusion rate (ITA s. 39(1)(c)), in dollars, entered as a positive number. s. 38(c) makes the allowable business investment loss 1/2 of it. An ABIL is treated differently from an ordinary capital loss and that difference is the reason this fact exists separately: s. 3(b)(ii) REMOVES ABILs from the allowable capital losses netted against gains, because s. 3(d) allows them against income from ANY source. Modelling that second limb needs the s. 3(d) loss chain, which this corpus does not have — so a return claiming an ABIL refuses rather than being netted as if it were an ordinary capital loss.",
    default: {
      value: "0",
      rationale: "Assumed no business investment losses absent contrary input",
    },
  },
  {
    id: "paidRegularEiBenefitsInPriorTenYears",
    type: "bool",
    description:
      "The claimant was paid REGULAR Employment Insurance benefits for at least one week in the ten years before the taxation year. Employment Insurance Act s. 145(2) exempts from the benefit repayment entirely any claimant paid regular benefits for LESS than one week in that period — a first-time claimant repays nothing however high their income. s. 145(3) excludes weeks beginning before 30 June 1996 from that count. Special benefits (sickness, maternity, parental, compassionate care) are not regular benefits and do not count toward the ten-year test.",
    default: {
      value: true,
      rationale:
        "Assumed a prior regular-benefit claim absent contrary input — the non-exempt case, so the repayment applies. Defaulting the other way would exempt every claimant and understate tax.",
    },
  },
  {
    id: "pensionableEmploymentEarnings",
    type: "money",
    min: "0",
    description:
      "Pensionable employment earnings for CPP purposes (T4 box 26, or box 14 where box 26 is blank), in dollars. Needed only where the filer has BOTH employment and self-employment income: Schedule 8 apportions ONE set of ceilings — the year's maximum pensionable earnings and the second additional ceiling — across both, so self-employment contributions must be computed on the remaining room rather than from scratch. Without it the corpus cannot tell how much of the ceiling employment already consumed, which is why that case refused until 2026-08-01.",
    default: {
      value: "0",
      rationale:
        "Assumed no pensionable employment earnings absent contrary input (the employment-only and self-employment-only cases never need it)",
    },
  },
  {
    id: "hasPermanentEstablishmentOutsideProvince",
    type: "bool",
    description:
      "The filer had a permanent establishment (a business) outside their province or territory of residence at any time in the year, requiring income to be allocated across jurisdictions on Form T2203. ITA s. 120(2) prorates the refundable Quebec abatement by the ratio of income earned in the province to total income, and s. 120(4) defines 'income earned in the year in a province' by reference to prescribed rules (ITR Part XXVI). For a filer with no out-of-province establishment the ratio is 1 and the question never arises — which is the ordinary case, and why this defaults to false. The corpus assumed the ratio was ALWAYS 1 until 2026-08-01, which overstated the abatement for a Quebec resident carrying on business elsewhere.",
    default: {
      value: false,
      rationale:
        "Assumed all income earned in the province of residence absent contrary input — true for every filer without an out-of-province business",
    },
  },
  {
    id: "incomeEarnedInProvinceOfResidence",
    type: "money",
    min: "0",
    description:
      "Income earned in the province or territory of residence, in dollars, as allocated on Form T2203 under the ITR Part XXVI rules. Read ONLY where hasPermanentEstablishmentOutsideProvince is true; otherwise the whole of income is earned in the province of residence and this is ignored. Feeds the ITA s. 120(2) apportionment of the refundable Quebec abatement.",
    default: {
      value: "0",
      rationale:
        "Not read unless a permanent establishment outside the province of residence is reported",
    },
  },
  {
    id: "incomeTaxDeducted",
    type: "money",
    min: "0",
    description:
      "Total income tax deducted at source from all Canadian slips (T4 box 22 and equivalents), in dollars — T1 line 43700. Feeds total credits (line 48200) and therefore the refund (line 48400) or balance owing (line 48500). Not required for any tax computation: net federal tax, provincial tax and every credit are computed without it. Supply it only when asking what is actually owed or refunded.",
    default: {
      value: "0",
      rationale:
        "Assumed no tax deducted at source absent contrary input — a refund or balance-owing figure is only meaningful when this is supplied",
    },
  },
];
