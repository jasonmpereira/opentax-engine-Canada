import { FactValidationError } from "@opencantax/opentax-core";
import { MARITAL_STATUSES, PROVINCES } from "@opencantax/corpus-ca-federal";

/**
 * THE single source of truth for inline eval flags <-> corpus fact ids.
 * Option registration (index.ts), fact assembly (eval.ts), and error hints
 * all read this table, so a fact gains a flag in exactly one place.
 *
 * Retargeted to the Canadian T1 on 2026-08-01 (Phase 4). The previous table
 * was 1,940 lines mapping the US federal fact catalogue — filing status,
 * qualified tips under s. 224, FLSA overtime, occupation matching against the
 * Treasury tipped-occupation list, corporate and S-corp facts. None of that
 * has a Canadian meaning and none of it survives. The US version is preserved
 * in git history rather than deleted from it.
 *
 * The Canadian table is short because the fact catalogue is: 33 facts, each
 * with exactly one flag. `FLAG_EXEMPT_FACTS` is consequently EMPTY, which is
 * a property worth keeping — every fact this corpus can consume is reachable
 * from the command line, so `opentax eval` can express any return the corpus
 * can compute.
 */

export interface FactFlag {
  /** Corpus fact id this flag sets. */
  factId: string;
  /** Commander option declaration, e.g. "--employment <dollars>". */
  option: string;
  /** Commander's camelCased property name for this option. */
  key: string;
  /** Help text for --help. */
  help: string;
  /** true = presence flag (sets the fact to a boolean); false = takes a value. */
  boolean: boolean;
  /** For presence flags: the boolean the flag sets (default true). */
  setValue?: boolean;
  /** Help group heading (defaults to "Common situations:"). */
  group?: string;
}

/**
 * Plain-English marital-status aliases -> canonical corpus values.
 *
 * "Common-law partner" is a defined term (ITA s. 248(1)) and is NOT folded
 * into "married" here: several rules read the two separately, so collapsing
 * them at the CLI boundary would quietly change answers.
 */
const MARITAL_ALIASES: Record<string, string> = {
  single: "single",
  married: "married",
  spouse: "married",
  commonlaw: "common-law",
  commonlawpartner: "common-law",
  cl: "common-law",
  separated: "separated",
  divorced: "divorced",
  widowed: "widowed",
  widow: "widowed",
  widower: "widowed",
};

/** "Common-Law" / "common law" / "cl" all normalize to "common-law". */
export function normalizeMaritalStatus(raw: string): string {
  const key = raw.toLowerCase().replace(/[^a-z]/g, "");
  return MARITAL_ALIASES[key] ?? raw;
}

/** "on" / "ON" -> "ON". CRA two-letter codes only. */
export function normalizeProvince(raw: string): string {
  const up = raw.trim().toUpperCase();
  return (PROVINCES as readonly string[]).includes(up) ? up : raw;
}

const G_WHO = "Who is filing:";
const G_INCOME = "Income:";
const G_DEDUCT = "Deductions and credits:";
const G_FAMILY = "Family:";

const money = (
  factId: string,
  option: string,
  key: string,
  help: string,
  group = G_INCOME,
): FactFlag => ({ factId, option, key, help, boolean: false, group });

export const FACT_FLAGS: FactFlag[] = [
  // -- Who is filing --------------------------------------------------------
  {
    factId: "province",
    option: "--province <code>",
    key: "province",
    help: `province/territory of residence on Dec 31 — ${PROVINCES.join(", ")}`,
    boolean: false,
    group: G_WHO,
  },
  {
    factId: "maritalStatus",
    option: "--marital <status>",
    key: "marital",
    help: `marital status on Dec 31 — ${MARITAL_STATUSES.join(", ")}`,
    boolean: false,
    group: G_WHO,
  },
  {
    factId: "birthYear",
    option: "--birth-year <year>",
    key: "birthYear",
    help: "calendar year of birth (exact-age input; the CWB needs it)",
    boolean: false,
    group: G_WHO,
  },
  {
    factId: "isAge65OrOlder",
    option: "--age-65",
    key: "age65",
    help: "65 or older at year end (age amount, pension amount)",
    boolean: true,
    group: G_WHO,
  },
  {
    factId: "hasDisabilityTaxCert",
    option: "--disability-cert",
    key: "disabilityCert",
    help: "has an approved T2201 disability tax credit certificate",
    boolean: true,
    group: G_WHO,
  },

  // -- Family ---------------------------------------------------------------
  money("spouseNetIncome", "--spouse-income <dollars>", "spouseIncome", "spouse or common-law partner net income (line 23600)", G_FAMILY),
  {
    factId: "spouseIsAge65OrOlder",
    option: "--spouse-age-65",
    key: "spouseAge65",
    help: "spouse is 65 or older at year end",
    boolean: true,
    group: G_FAMILY,
  },
  {
    factId: "spouseWorkingIncome",
    option: "--spouse-working-income <dollars>",
    key: "spouseWorkingIncome",
    help: "eligible spouse's employment and business income for the CWB (Schedule 6 line 5)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "isYukonFirstNationsSettlementLandResident",
    option: "--yukon-first-nations-settlement-land",
    key: "yukonFirstNationsSettlementLand",
    help: "citizen of a self-governing Yukon First Nation resident on settlement land (Form YT432) — REFUSES",
    boolean: true,
    group: G_FAMILY,
  },
  {
    factId: "uccbIncome",
    option: "--uccb <dollars>",
    key: "uccb",
    help: "universal child care benefit, T1 line 11700 (taxable, but excluded from adjusted income)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "rdspIncome",
    option: "--rdsp-income <dollars>",
    key: "rdspIncome",
    help: "RDSP income, T1 line 12500 (taxable, but excluded from adjusted income)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "politicalContributionsFederal",
    option: "--federal-political-contributions <dollars>",
    key: "federalPoliticalContributions",
    help: "federal political contributions, T1 line 40900 (credit capped at $650)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "provincialPoliticalContributionCredit",
    option: "--prov-political-credit <dollars>",
    key: "provPoliticalCredit",
    help: "provincial political contribution TAX CREDIT from Form 428 (attested)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "provincialLabourSponsoredCredit",
    option: "--prov-labour-sponsored-credit <dollars>",
    key: "provLabourSponsoredCredit",
    help: "provincial labour-sponsored / venture capital tax credit (attested)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "provincialForeignTaxCredit",
    option: "--prov-foreign-tax-credit <dollars>",
    key: "provForeignTaxCredit",
    help: "provincial foreign tax credit from Form T2036 (attested)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "provincialCaregiverAmount",
    option: "--prov-caregiver <dollars>",
    key: "provCaregiver",
    help: "provincial caregiver amount, Form 428 line 58185/58175/58400 (attested)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "provincialInfirmDependantAmount",
    option: "--prov-infirm-dependants <dollars>",
    key: "provInfirmDependants",
    help: "provincial amount for infirm dependants 18+, line 58200 (attested; not ON/BC/YT)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "provincialDisabilityTransferredAmount",
    option: "--prov-disability-transferred <dollars>",
    key: "provDisabilityTransferred",
    help: "provincial disability amount transferred from a dependant, line 58480 (attested)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "provincialTuitionTransferredAmount",
    option: "--prov-tuition-transferred <dollars>",
    key: "provTuitionTransferred",
    help: "provincial tuition transferred from a child, line 58600 (attested; not ON/AB/SK)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "provincialAmountsTransferredFromSpouse",
    option: "--prov-transferred-from-spouse <dollars>",
    key: "provTransferredFromSpouse",
    help: "provincial amounts transferred from a spouse, line 58640 (attested)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "investmentTaxCreditNonRefundable",
    option: "--investment-tax-credit <dollars>",
    key: "investmentTaxCredit",
    help: "non-refundable investment tax credit, Form T2038(IND) (line 41200)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "labourSponsoredFundsTaxCredit",
    option: "--labour-sponsored-credit <dollars>",
    key: "labourSponsoredCredit",
    help: "federal labour-sponsored funds tax credit, allowable amount (line 41400)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "netRentalIncome",
    option: "--rental-income <dollars>",
    key: "rentalIncome",
    help: "net rental income after expenses, Form T776 (line 12600)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "limitedPartnershipIncome",
    option: "--partnership-income <dollars>",
    key: "partnershipIncome",
    help: "net limited/non-active partnership income (line 12200)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "supportPaymentsReceived",
    option: "--support-received <dollars>",
    key: "supportReceived",
    help: "TAXABLE support payments received (line 12800)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "fhsaIncome",
    option: "--fhsa-income <dollars>",
    key: "fhsaIncome",
    help: "taxable FHSA income, T4FHSA (lines 12905/12906)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "otherIncome",
    option: "--other-income <dollars>",
    key: "otherIncome",
    help: "other income with no line of its own (line 13000)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "taxableScholarshipIncome",
    option: "--scholarship-income <dollars>",
    key: "scholarshipIncome",
    help: "TAXABLE scholarship income net of the s. 56(3) exemption (line 13010)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "registeredPensionPlanDeduction",
    option: "--rpp-deduction <dollars>",
    key: "rppDeduction",
    help: "registered pension plan contributions, T4 box 20 (line 20700)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "fhsaDeduction",
    option: "--fhsa-deduction <dollars>",
    key: "fhsaDeduction",
    help: "FHSA deduction, Schedule 15 (line 20805)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "prppEmployerContributions",
    option: "--prpp-employer <dollars>",
    key: "prppEmployer",
    help: "PRPP employer contributions (line 20810)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "disabilitySupportsDeduction",
    option: "--disability-supports <dollars>",
    key: "disabilitySupports",
    help: "disability supports deduction, Form T929 (line 21500)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "carryingChargesAndInterest",
    option: "--carrying-charges <dollars>",
    key: "carryingCharges",
    help: "carrying charges and investment interest (line 22100)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "explorationAndDevelopmentExpenses",
    option: "--exploration-expenses <dollars>",
    key: "explorationExpenses",
    help: "exploration and development expenses, T1229 (line 22400)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "otherEmploymentExpenses",
    option: "--other-employment-expenses <dollars>",
    key: "otherEmploymentExpenses",
    help: "other employment expenses, Form T777 (line 22900)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "clergyResidenceDeduction",
    option: "--clergy-residence <dollars>",
    key: "clergyResidence",
    help: "clergy residence deduction, Form T1223 (line 23100)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "armedForcesAndPoliceDeduction",
    option: "--armed-forces-deduction <dollars>",
    key: "armedForcesDeduction",
    help: "Armed Forces and police deduction, T4 box 43 (line 24400)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "securityOptionsDeductions",
    option: "--security-options-deduction <dollars>",
    key: "securityOptionsDeduction",
    help: "security options deductions, s. 110(1)(d) (line 24900)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "limitedPartnershipLossesOtherYears",
    option: "--limited-partnership-losses <dollars>",
    key: "limitedPartnershipLosses",
    help: "limited partnership losses of other years (line 25100)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "northernResidentsDeduction",
    option: "--northern-residents <dollars>",
    key: "northernResidents",
    help: "northern residents deductions, Form T2222 (line 25500)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "additionalDeductions",
    option: "--additional-deductions <dollars>",
    key: "additionalDeductions",
    help: "additional deductions, the specify-your-own line (line 25600)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "capitalGainsDeductionQualifyingTransfers",
    option: "--qbt-capital-gains-deduction <dollars>",
    key: "qbtCapitalGainsDeduction",
    help: "capital gains deduction for qualifying business transfers (line 25395)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "workersCompensationBenefits",
    option: "--workers-compensation <dollars>",
    key: "workersCompensation",
    help: "workers' compensation benefits, T5007 box 10 (line 14400)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "socialAssistancePayments",
    option: "--social-assistance <dollars>",
    key: "socialAssistance",
    help: "social assistance payments (line 14500)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "netFederalSupplements",
    option: "--net-federal-supplements <dollars>",
    key: "netFederalSupplements",
    help: "GIS and Allowance, T4A(OAS) box 21 (line 14600)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "splitIncome",
    option: "--split-income <dollars>",
    key: "splitIncome",
    help: "split income of a specified individual, Form T1206 (s. 120.4; taxed at the top rate)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "creditsAttributableToSplitIncome",
    option: "--credits-on-split-income <dollars>",
    key: "creditsOnSplitIncome",
    help: "s. 121/126 credits attributable to the split income (element D of the s. 120.4(3) floor)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "eiPremiumsPayableOnSelfEmployment",
    option: "--ei-payable-self-employment <dollars>",
    key: "eiPayableSelfEmployment",
    help: "EI premiums payable on self-employment, Schedule 13 (line 42120; registered filers only)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "boardingSchoolOrOvernightCampExpenses",
    option: "--boarding-school-camp <dollars>",
    key: "boardingSchoolCamp",
    help: "portion of child care that is boarding school or overnight camp (s. 63(1) weekly cap)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "boardingSchoolOrOvernightCampWeeks",
    option: "--boarding-school-camp-weeks <n>",
    key: "boardingSchoolCampWeeks",
    help: "weeks of boarding school or overnight camp attendance",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "isUnder18ForDisabilityAmount",
    option: "--disability-claimant-under-18",
    key: "disabilityClaimantUnder18",
    help: "the disability claimant was under 18 at year end (adds the line 31600/58440 supplement)",
    boolean: true,
    group: G_FAMILY,
  },
  {
    factId: "childCareAndAttendantCareExpensesClaimed",
    option: "--care-expenses-claimed <dollars>",
    key: "careExpensesClaimed",
    help: "child care and attendant care claimed for the disability claimant (reduces the supplement)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "medicalExpensesOtherDependants",
    option: "--medical-other-dependants <dollars>",
    key: "medicalOtherDependants",
    help: "allowable medical expenses for other dependants, line 33199/58729 (attested)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "provincialOtherTaxCredits",
    option: "--prov-other-credits <dollars>",
    key: "provOtherCredits",
    help: "remaining provincial Part C credits — logging, farm donation, T1237, direct equity (attested)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "provincialForm479Credits",
    option: "--form-479-credits <dollars>",
    key: "form479Credits",
    help: "refundable provincial credits from Form 479 (line 47900)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "currentYearLossesFromOfficeEmploymentBusinessOrProperty",
    option: "--current-year-losses <dollars>",
    key: "currentYearLosses",
    help: "current-year loss from an office, employment, business or property (para. 3(d), positive)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "hasNonSpouseSupportingPerson",
    option: "--non-spouse-supporting-person",
    key: "nonSpouseSupportingPerson",
    help: "a s. 63(3) supporting person other than a spouse resided with you (limbs (a) or (c))",
    boolean: true,
    group: G_FAMILY,
  },
  {
    factId: "nonSpouseSupportingPersonNetIncome",
    option: "--supporting-person-income <dollars>",
    key: "supportingPersonIncome",
    help: "net income of the lowest-earning non-spouse s. 63(3) supporting person",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "unusedTuitionCarryforward",
    option: "--unused-tuition-carryforward <dollars>",
    key: "unusedTuitionCarryforward",
    help: "unused federal tuition from your notice of assessment (Schedule 11 line 9)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "volunteerFirefighterHours",
    option: "--volunteer-firefighter-hours <n>",
    key: "volunteerFirefighterHours",
    help: "hours of eligible volunteer firefighting (s. 118.06; added to search-and-rescue hours)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "searchAndRescueVolunteerHours",
    option: "--search-rescue-hours <n>",
    key: "searchRescueHours",
    help: "hours of eligible search and rescue volunteering (s. 118.07; 200 combined qualifies)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "spouseIsDependentDueToInfirmity",
    option: "--spouse-infirm",
    key: "spouseInfirm",
    help: "spouse dependent by reason of infirmity (s. 118(1)(a) element C, +$2,687)",
    boolean: true,
    group: G_FAMILY,
  },
  {
    factId: "eligibleDependantIsInfirm",
    option: "--eligible-dependant-infirm",
    key: "eligibleDependantInfirm",
    help: "eligible dependant dependent by reason of infirmity (s. 118(1)(b) element D)",
    boolean: true,
    group: G_FAMILY,
  },
  {
    factId: "eligibleDependantIsAge18OrOlder",
    option: "--eligible-dependant-18-or-older",
    key: "eligibleDependant18OrOlder",
    help: "eligible dependant was 18 or older at year end (gates line 30425)",
    boolean: true,
    group: G_FAMILY,
  },
  {
    factId: "numInfirmChildrenUnder18",
    option: "--infirm-children-under-18 <n>",
    key: "infirmChildrenUnder18",
    help: "infirm children under 18 for the line 30500 caregiver amount (s. 118(1)(b.1))",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "canadaCaregiverAmountOtherDependants",
    option: "--caregiver-other-dependants <dollars>",
    key: "caregiverOtherDependants",
    help: "total Canada caregiver amount for other infirm dependants 18+ (line 30450, attested)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "disabilityAmountTransferredFromDependant",
    option: "--disability-transferred <dollars>",
    key: "disabilityTransferred",
    help: "disability amount transferred from a dependant (line 31800, attested)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "tuitionAmountTransferredFromChild",
    option: "--tuition-transferred <dollars>",
    key: "tuitionTransferred",
    help: "tuition transferred from a child or grandchild (line 32400, attested)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "amountsTransferredFromSpouse",
    option: "--transferred-from-spouse <dollars>",
    key: "transferredFromSpouse",
    help: "amounts transferred from a spouse, Schedule 2 (line 32600, attested)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "claimsHomeBuyersAmount",
    option: "--home-buyers",
    key: "homeBuyers",
    help: "qualifies for the home buyers' amount (s. 118.05, flat $10,000)",
    boolean: true,
    group: G_FAMILY,
  },
  {
    factId: "homeAccessibilityExpenses",
    option: "--home-accessibility <dollars>",
    key: "homeAccessibility",
    help: "home accessibility renovation expenses (s. 118.041, capped at $20,000)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "numAdoptedChildren",
    option: "--adopted-children <n>",
    key: "adoptedChildren",
    help: "eligible children whose adoption period ended in the year (caps line 31300 at $19,580 each)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "adoptionExpenses",
    option: "--adoption-expenses <dollars>",
    key: "adoptionExpenses",
    help: "eligible adoption expenses net of reimbursements (s. 118.01) — REFUSES, indexed cap not pinned",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "spouseHasDisabilityTaxCert",
    option: "--spouse-disability",
    key: "spouseDisability",
    help: "spouse has an approved T2201 disability certificate (Manitoba Schedule MB428-A line 6)",
    boolean: true,
    group: G_FAMILY,
  },
  {
    factId: "numDependentChildrenUnder19",
    option: "--dependent-children-under-19 <n>",
    key: "dependentChildrenUnder19",
    help: "dependent children under 19 at year end (Saskatchewan and Nova Scotia per-child amounts)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "numDisabledDependantsOver18",
    option: "--disabled-dependants-over-18 <n>",
    key: "disabledDependantsOver18",
    help: "dependants 19 or older with a disability certificate (Manitoba Schedule MB428-A line 8)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "hasEligibleDependant",
    option: "--eligible-dependant",
    key: "eligibleDependant",
    help: "claiming the amount for an eligible dependant (line 30400)",
    boolean: true,
    group: G_FAMILY,
  },
  money("eligibleDependantNetIncome", "--dependant-income <dollars>", "dependantIncome", "eligible dependant net income", G_FAMILY),
  {
    factId: "numChildrenUnder7",
    option: "--children-under-7 <n>",
    key: "childrenUnder7",
    help: "children under 7 at year end (s. 63 child care, $8,000 each)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "numOtherEligibleChildren",
    option: "--other-children <n>",
    key: "otherChildren",
    help: "other eligible children for child care (s. 63, $5,000 each)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "numChildrenWithDisabilityCert",
    option: "--children-with-dtc <n>",
    key: "childrenWithDtc",
    help: "children with a disability certificate (s. 63, $11,000 each)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "numDependantsUnder19",
    option: "--dependants-under-19 <n>",
    key: "dependantsUnder19",
    help: "dependants under 19 at year end",
    boolean: false,
    group: G_FAMILY,
  },

  // -- Income ---------------------------------------------------------------
  money("employmentIncome", "--employment <dollars>", "employment", "employment income, T4 box 14 (line 10100)"),
  money("selfEmploymentIncome", "--self-employment <dollars>", "selfEmployment", "net self-employment income (lines 13500-14300)"),
  money("interestIncome", "--interest <dollars>", "interest", "interest and other investment income (line 12100)"),
  money("eligibleDividends", "--eligible-dividends <dollars>", "eligibleDividends", "ACTUAL eligible dividends received — the 38% gross-up is applied"),
  money("nonEligibleDividends", "--non-eligible-dividends <dollars>", "nonEligibleDividends", "ACTUAL non-eligible dividends — the 15% gross-up is applied"),
  money("capitalGains", "--capital-gains <dollars>", "capitalGains", "capital gains before the 1/2 inclusion (Schedule 3); losses refuse"),
  money("taxablePensionIncome", "--pension <dollars>", "pension", "taxable pension and superannuation income (line 11500)"),
  money("rrspWithdrawals", "--rrsp-withdrawals <dollars>", "rrspWithdrawals", "RRSP withdrawals included in income (line 12900)"),
  money("cppQppBenefits", "--cpp-benefits <dollars>", "cppBenefits", "CPP or QPP benefits received (line 11400)"),
  money("oasBenefits", "--oas <dollars>", "oas", "Old Age Security pension received (line 11300)"),
  money("eiBenefits", "--ei-benefits <dollars>", "eiBenefits", "Employment Insurance benefits received (line 11900)"),

  // -- Deductions and credits ----------------------------------------------
  money("rrspDeduction", "--rrsp <dollars>", "rrsp", "RRSP deduction claimed (line 20800); room is attested, not checked", G_DEDUCT),
  money("unionDues", "--union-dues <dollars>", "unionDues", "annual union and professional dues (line 21200)", G_DEDUCT),
  money("childcareExpenses", "--childcare <dollars>", "childcare", "child care expenses paid (line 21400)", G_DEDUCT),
  money("tuitionFees", "--tuition <dollars>", "tuition", "eligible tuition fees, T2202 (line 32300)", G_DEDUCT),
  money("medicalExpenses", "--medical <dollars>", "medical", "eligible medical expenses (line 33099)", G_DEDUCT),
  money("charitableDonations", "--donations <dollars>", "donations", "charitable donations and gifts (Schedule 9)", G_DEDUCT),
  money("studentLoanInterest", "--student-loan-interest <dollars>", "studentLoanInterest", "interest paid on student loans (line 31900)", G_DEDUCT),
  money("cppContributionsPaid", "--cpp-paid <dollars>", "cppPaid", "CPP/QPP contributions through employment (T4 boxes 16/17)", G_DEDUCT),
  money("eiPremiumsPaid", "--ei-paid <dollars>", "eiPaid", "EI premiums through employment (T4 box 18)", G_DEDUCT),

  // -- Conditional qualification: asked only when they apply ----------------
  // These exist because a rule turned on a condition the catalogue could not
  // see, and the rule refused or approximated in consequence. Each defaults to
  // the value that makes it a NON-question for a filer it does not concern.
  {
    factId: "spouseIsEligibleIndividualForCwb",
    option: "--spouse-cwb-eligible",
    key: "spouseCwbEligible",
    help: "spouse independently qualifies as a CWB eligible individual (s. 122.7(1))",
    boolean: true,
    group: G_FAMILY,
  },
  {
    factId: "supportingPersonQualifyingWeeks",
    option: "--supporting-person-weeks <n>",
    key: "supportingPersonWeeks",
    help: "weeks a supporting person was at school, infirm, confined or separated (s. 63(2), Form T778)",
    boolean: false,
    group: G_FAMILY,
  },
  money("eiSpecialBenefits", "--ei-special <dollars>", "eiSpecial", "of the EI received, the SPECIAL portion — sickness, maternity, parental, compassionate (EI Act s. 145(1)(a) excludes it from the repayment base)"),
  money("electedSplitPensionAmount", "--split-pension <dollars>", "splitPension", "elected split-pension amount, Form T1032 (s. 60.03)", G_DEDUCT),
  {
    factId: "isPensionSplitTransferee",
    option: "--pension-transferee",
    key: "pensionTransferee",
    help: "this return RECEIVES the split pension (includes it) rather than transfers it",
    boolean: true,
    group: G_DEDUCT,
  },
  money("movingExpenses", "--moving <dollars>", "moving", "moving expenses for an eligible relocation (s. 62, line 21900)", G_DEDUCT),
  money("incomeAtNewWorkLocation", "--income-at-new-location <dollars>", "incomeAtNewLocation", "income earned at the new work location — caps the moving deduction", G_DEDUCT),
  money("minimumTaxCarryoverAvailable", "--amt-carryover <dollars>", "amtCarryover", "unused AMT from the 7 prior years (s. 120.2, line 40427)", G_DEDUCT),
  money("nonCapitalLossesOtherYears", "--non-capital-losses <dollars>", "nonCapitalLosses", "non-capital losses of other years claimed (s. 111(1)(a), line 25200)", G_DEDUCT),
  money("capitalGainsDeduction", "--capital-gains-deduction <dollars>", "capitalGainsDeduction", "lifetime capital gains exemption claimed (s. 110.6, line 25400)", G_DEDUCT),
  money("foreignNonBusinessIncome", "--foreign-income <dollars>", "foreignIncome", "net foreign non-business income (s. 126(1))"),
  money("foreignNonBusinessTaxPaid", "--foreign-tax <dollars>", "foreignTax", "non-business income tax paid to a foreign country (line 40500)", G_DEDUCT),
  money("advancedCwbReceived", "--acwb-received <dollars>", "acwbReceived", "advanced CWB received, RC210 boxes 10 + 11 (line 41500)", G_DEDUCT),
  money("eligibleEducatorSupplies", "--educator-supplies <dollars>", "educatorSupplies", "eligible educator teaching supplies, max $1,000 counts (s. 122.9)", G_DEDUCT),
  money("mhrtcQualifyingExpenditure", "--mhrtc-expenditure <dollars>", "mhrtcExpenditure", "multigenerational home renovation qualifying expenditure (s. 122.92)", G_DEDUCT),
  money("trainingAmountLimit", "--training-limit <dollars>", "trainingLimit", "Canada training credit limit from your notice of assessment (s. 122.91)", G_DEDUCT),
  money("investmentTaxCreditRefund", "--itc-refund <dollars>", "itcRefund", "refundable investment tax credit, Form T2038(IND) (line 45400)", G_DEDUCT),
  money("partXII2TaxCredit", "--part-xii2-credit <dollars>", "partXii2Credit", "Part XII.2 tax credit, T3 box 38 / T5013 box 209 (line 45600)", G_DEDUCT),
  money("employeeGstHstRebate", "--gst-rebate <dollars>", "gstRebate", "employee and partner GST/HST rebate, Form GST370 (line 45700)", G_DEDUCT),
  money("journalismLabourTaxCredit", "--journalism-credit <dollars>", "journalismCredit", "Canadian journalism labour tax credit, T5013 box 236 (line 47555)", G_DEDUCT),
  money("fuelChargeProceedsToFarmers", "--fuel-charge-credit <dollars>", "fuelChargeCredit", "return of fuel charge proceeds to farmers, Form T2043 (line 47556)", G_DEDUCT),
  money("taxPaidByInstalments", "--instalments <dollars>", "instalments", "tax paid by instalments (line 47600)", G_DEDUCT),
  {
    factId: "numCcbChildrenUnder6",
    option: "--ccb-children-under-6 <n>",
    key: "ccbChildrenUnder6",
    help: "qualified dependants under 6 for the Canada Child Benefit (s. 122.6)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "numCcbChildren6to17",
    option: "--ccb-children-6-17 <n>",
    key: "ccbChildren6to17",
    help: "qualified dependants aged 6 to 17 for the Canada Child Benefit",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "numCcbChildrenWithDisabilityCert",
    option: "--ccb-children-with-dtc <n>",
    key: "ccbChildrenWithDtc",
    help: "qualified dependants eligible for the disability tax credit (Child Disability Benefit)",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "hasGstcQualifiedRelation",
    option: "--gstc-spouse",
    key: "gstcSpouse",
    help: "had a cohabiting spouse at the START of the benefit month (GST credit; not Dec 31)",
    boolean: true,
    group: G_FAMILY,
  },
  {
    factId: "numGstcQualifiedDependants",
    option: "--gstc-dependants <n>",
    key: "gstcDependants",
    help: "qualified dependants under 19 for the GST credit (s. 122.5(1))",
    boolean: false,
    group: G_FAMILY,
  },
  {
    factId: "isSharedCustodyParent",
    option: "--shared-custody",
    key: "sharedCustody",
    help: "shared-custody parent — benefits are halved (s. 122.5(3.06))",
    boolean: true,
    group: G_FAMILY,
  },
  money("capitalLosses", "--capital-losses <dollars>", "capitalLosses", "capital losses before the 1/2 inclusion (Schedule 3), as a positive number"),
  money("netCapitalLossesOtherYears", "--net-capital-losses-other-years <dollars>", "netCapitalLossesOtherYears", "net capital losses of other years claimed (line 25300)", G_DEDUCT),
  money("businessInvestmentLosses", "--business-investment-losses <dollars>", "businessInvestmentLosses", "business investment losses before the 1/2 inclusion (s. 39(1)(c))"),
  {
    factId: "paidRegularEiBenefitsInPriorTenYears",
    option: "--no-prior-ei",
    key: "noPriorEi",
    help: "paid regular EI for LESS than one week in the prior ten years — exempt from the s. 145 repayment",
    boolean: true,
    setValue: false,
    group: G_DEDUCT,
  },
  money("pensionableEmploymentEarnings", "--pensionable-earnings <dollars>", "pensionableEarnings", "pensionable employment earnings, T4 box 26 — needed only with BOTH employment and self-employment income", G_DEDUCT),
  {
    factId: "hasPermanentEstablishmentOutsideProvince",
    option: "--pe-outside-province",
    key: "peOutsideProvince",
    help: "had a business establishment outside the province of residence (Form T2203)",
    boolean: true,
    group: G_WHO,
  },
  money("incomeEarnedInProvinceOfResidence", "--income-in-province <dollars>", "incomeInProvince", "income allocated to the province of residence — read only with --pe-outside-province", G_WHO),
  money("incomeTaxDeducted", "--tax-deducted <dollars>", "taxDeducted", "income tax deducted at source, T4 box 22 (line 43700) — only needed to ask what is owed or refunded", G_DEDUCT),
];

/**
 * Facts with no flag.
 *
 * EMPTY, and worth keeping that way: every fact in the Canadian catalogue is
 * settable from the command line, so `opentax eval` can express any return
 * this corpus can compute. The US table needed 45 exemptions because its
 * catalogue carried dependant-qualification, corporate and S-corp facts no
 * sane CLI would surface.
 */
export const FLAG_EXEMPT_FACTS = new Set<string>([]);

// first flag per fact wins (a fact may have paired true/false flags — hints
// show the primary one)
const BY_FACT = new Map<string, FactFlag>();
for (const f of FACT_FLAGS) {
  if (!BY_FACT.has(f.factId)) BY_FACT.set(f.factId, f);
}

/** "--province <code>"-style hint for a fact id, if a flag exists. */
export function flagFor(factId: string): string | undefined {
  return BY_FACT.get(factId)?.option;
}

/** Assemble facts from parsed commander options, using the table. */
export function factsFromOptions(
  opts: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of FACT_FLAGS) {
    const v = opts[f.key];
    if (f.boolean) {
      if (v === true) out[f.factId] = f.setValue ?? true;
    } else if (v !== undefined) {
      let value = v;
      if (typeof v === "string") {
        if (f.factId === "maritalStatus") {
          value = normalizeMaritalStatus(v);
          if (!(MARITAL_STATUSES as readonly string[]).includes(value as string)) {
            throw new FactValidationError(
              `"${v}" is not a marital status — use one of ${MARITAL_STATUSES.join(", ")}`,
            );
          }
        }
        if (f.factId === "province") {
          value = normalizeProvince(v);
          if (!(PROVINCES as readonly string[]).includes(value as string)) {
            throw new FactValidationError(
              `"${v}" is not a province or territory — use a CRA two-letter code: ${PROVINCES.join(", ")}`,
            );
          }
        }
      }
      out[f.factId] = value;
    }
  }
  return out;
}
