/**
 * MCP input schema — GENERATED from the corpus fact registry.
 *
 * The corpus is the single source of truth: a fact added there can never be
 * silently absent here (schema.test.ts pins a full PARTITION — every fact
 * belongs to exactly one domain tool and, within the individual domain, to
 * exactly one group), and tool inputs are validated STRICTLY — an unknown
 * key is an error naming the key, never a silent strip. A confident answer
 * computed from silently dropped facts is exactly the failure mode this
 * engine exists to prevent.
 *
 * Context economy (the tiered design):
 *  - calculate_tax advertises the INDIVIDUAL facts, nested into groups
 *    (filing, income, retirement, credits, …) so agents fill related fields
 *    together instead of navigating a 170-key wall.
 *  - Business-entity, fiduciary, and dependent-determination facts live on
 *    their own tools with flat, fully-described schemas.
 *  - The other fact-taking tools (verify_tax_claim, find_tax_cliffs,
 *    compare_filing_statuses) advertise one compact `facts` object param,
 *    runtime-validated by the same strict validator over ALL domains —
 *    identical strictness, advertised once.
 *
 * Every fact is optional at the schema level: the engine demands the facts
 * the requested target actually needs and names any that are missing.
 */

import { z } from "zod";
import { coerceFacts } from "@invaro/opentax-core";
import type { TypedValueJSON } from "@invaro/opentax-core";
// PHASE 4, NOT YET RETARGETED. This server still runs the US corpus, and
// unlike the CLI that is not an import swap. The domain partition below
// groups the US fact catalogue, and documents.ts is a transcription compiler
// for US information slips (1099-R, SSA-1099, Form 8606). Canada needs the
// equivalent for T4 / T4A / T5 / T2202, which does not exist yet. Pointing
// the schema at the Canadian corpus while the partition and slip compiler
// stay American would validate Canadian facts against US groupings — worse
// than either state. Tracked as an open Phase 4 item; the CLI is retargeted.
import { DEFAULT_TARGET, getCorpus } from "@opencantax/corpus-ca-federal";
import { compileDocuments, documentsShape } from "./documents.js";

export const corpus = getCorpus();

export const money = z
  .union([z.number(), z.string()])
  .describe('dollars, e.g. 50000 or "1234.56"');

type FactDef = (typeof corpus.facts)[number];

function zodForFact(f: FactDef): z.ZodTypeAny {
  // occupation stays free text — fuzzy-matched to the Treasury Tipped
  // Occupation list in buildFacts so agents can pass "bartender" verbatim
  if (f.id === "occupation") {
    return z
      .string()
      .describe(
        'tipped occupation, fuzzy-matched to the Treasury Tipped Occupation list (Treas. Reg. § 1.224-1) — e.g. "bartender", "nanny" — or "other" if genuinely unlisted. Only needed when qualifiedTips > 0.',
      );
  }
  switch (f.type) {
    case "money":
      return money.describe(f.description);
    case "bool":
      return z.boolean().describe(f.description);
    case "int":
      return z.union([z.number().int(), z.string()]).describe(f.description);
    case "enum":
      return z.enum(f.enumValues as [string, ...string[]]).describe(f.description);
    default:
      return z.string().describe(f.description);
  }
}

const targetParam = (defaultLabel: string, determinations?: string) =>
  z
    .string()
    .optional()
    .describe(`rule to derive (default: ${defaultLabel}).${determinations ? ` ${determinations}` : ""}`);

const asOfParam = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional()
  .describe(
    'REQUIRED for computation: the law-in-force date — use the intended tax year\'s year-end (e.g. "2025-12-31" for TY2025). Omitting it is an error, never a default.',
  );

// ---------------------------------------------------------------------------
// domain partition: business / fiduciary / dependent by prefix + explicit
// sets; everything remaining is INDIVIDUAL and must be claimed by exactly
// one group below (the partition test enforces both directions)
// ---------------------------------------------------------------------------

/**
 * Every Canadian fact is an INDIVIDUAL fact. The US corpus partitioned facts
 * across individual, business, fiduciary and s. 152 dependent domains because
 * it carried four separate returns; this corpus carries the T1 only, so the
 * function is retained for the callers that still ask and always answers
 * "individual".
 */
export function domainOf(_id: string): "individual" {
  return "individual";
}

/**
 * Individual facts, grouped for the nested calculate_tax schema — by the T1's
 * own structure rather than a US form layout. The partition test asserts every
 * corpus fact lands in exactly one group, so a new fact cannot be added
 * without being placed here.
 */
export const INDIVIDUAL_GROUPS: Record<string, readonly string[]> = {
  identification: [
    "province",
    "maritalStatus",
    "birthYear",
    "isAge65OrOlder",
    "hasDisabilityTaxCert",
    "isUnder18ForDisabilityAmount",
    "childCareAndAttendantCareExpensesClaimed",
    "hasPermanentEstablishmentOutsideProvince",
    "incomeEarnedInProvinceOfResidence",
    "isYukonFirstNationsSettlementLandResident",
  ],
  family: [
    "spouseNetIncome",
    "spouseWorkingIncome",
    "spouseIsAge65OrOlder",
    "spouseHasDisabilityTaxCert",
    "spouseIsDependentDueToInfirmity",
    "spouseIsEligibleIndividualForCwb",
    "hasEligibleDependant",
    "eligibleDependantNetIncome",
    "eligibleDependantIsInfirm",
    "eligibleDependantIsAge18OrOlder",
    "numInfirmChildrenUnder18",
    "numDisabledDependantsOver18",
    "numDependentChildrenUnder19",
    "numDependantsUnder19",
    "hasNonSpouseSupportingPerson",
    "nonSpouseSupportingPersonNetIncome",
  ],
  income: [
    "employmentIncome",
    "selfEmploymentIncome",
    "eligibleDividends",
    "nonEligibleDividends",
    "interestIncome",
    "capitalGains",
    "capitalLosses",
    "businessInvestmentLosses",
    "taxablePensionIncome",
    "rrspWithdrawals",
    "cppQppBenefits",
    "oasBenefits",
    "eiBenefits",
    "uccbIncome",
    "rdspIncome",
    "foreignNonBusinessIncome",
    "foreignNonBusinessTaxPaid",
    "currentYearLossesFromOfficeEmploymentBusinessOrProperty",
    "splitIncome",
    "workersCompensationBenefits",
    "netRentalIncome",
    "limitedPartnershipIncome",
    "supportPaymentsReceived",
    "fhsaIncome",
    "otherIncome",
    "taxableScholarshipIncome",
    "socialAssistancePayments",
    "netFederalSupplements",
    "pensionableEmploymentEarnings",
  ],
  deductions: [
    "rrspDeduction",
    "unionDues",
    "childcareExpenses",
    "numChildrenUnder7",
    "numOtherEligibleChildren",
    "numChildrenWithDisabilityCert",
    "supportingPersonQualifyingWeeks",
    "boardingSchoolOrOvernightCampExpenses",
    "boardingSchoolOrOvernightCampWeeks",
    "movingExpenses",
    "registeredPensionPlanDeduction",
    "fhsaDeduction",
    "prppEmployerContributions",
    "disabilitySupportsDeduction",
    "carryingChargesAndInterest",
    "explorationAndDevelopmentExpenses",
    "otherEmploymentExpenses",
    "clergyResidenceDeduction",
    "armedForcesAndPoliceDeduction",
    "securityOptionsDeductions",
    "limitedPartnershipLossesOtherYears",
    "northernResidentsDeduction",
    "additionalDeductions",
    "capitalGainsDeductionQualifyingTransfers",
    "incomeAtNewWorkLocation",
    "electedSplitPensionAmount",
    "isPensionSplitTransferee",
  ],
  credits: [
    "tuitionFees",
    "unusedTuitionCarryforward",
    "tuitionAmountTransferredFromChild",
    "studentLoanInterest",
    "medicalExpenses",
    "charitableDonations",
    "cppContributionsPaid",
    "eiPremiumsPaid",
    "canadaCaregiverAmountOtherDependants",
    "disabilityAmountTransferredFromDependant",
    "amountsTransferredFromSpouse",
    "claimsHomeBuyersAmount",
    "homeAccessibilityExpenses",
    "adoptionExpenses",
    "numAdoptedChildren",
    "volunteerFirefighterHours",
    "searchAndRescueVolunteerHours",
    "politicalContributionsFederal",
    "investmentTaxCreditNonRefundable",
    "labourSponsoredFundsTaxCredit",
    "creditsAttributableToSplitIncome",
  ],
  provincial: [
    "provincialCaregiverAmount",
    "provincialInfirmDependantAmount",
    "provincialDisabilityTransferredAmount",
    "provincialTuitionTransferredAmount",
    "provincialAmountsTransferredFromSpouse",
    "provincialPoliticalContributionCredit",
    "provincialLabourSponsoredCredit",
    "provincialForeignTaxCredit",
    "provincialForm479Credits",
    "provincialOtherTaxCredits",
    "medicalExpensesOtherDependants",
  ],
  benefits: [
    "numCcbChildrenUnder6",
    "numCcbChildren6to17",
    "numCcbChildrenWithDisabilityCert",
    "isSharedCustodyParent",
    "hasGstcQualifiedRelation",
    "numGstcQualifiedDependants",
    "advancedCwbReceived",
    "eiSpecialBenefits",
    "paidRegularEiBenefitsInPriorTenYears",
  ],
  carryforwards: [
    "minimumTaxCarryoverAvailable",
    "nonCapitalLossesOtherYears",
    "netCapitalLossesOtherYears",
    "capitalGainsDeduction",
    "trainingAmountLimit",
  ],
  refundable_and_payments: [
    "incomeTaxDeducted",
    "taxPaidByInstalments",
    "eligibleEducatorSupplies",
    "mhrtcQualifyingExpenditure",
    "investmentTaxCreditRefund",
    "partXII2TaxCredit",
    "employeeGstHstRebate",
    "journalismLabourTaxCredit",
    "fuelChargeProceedsToFarmers",
    "eiPremiumsPayableOnSelfEmployment",
  ],
};

const GROUP_NAMES = new Set(Object.keys(INDIVIDUAL_GROUPS));
const factById = new Map(corpus.facts.map((f) => [f.id, f]));

function shapeFor(ids: readonly string[]): Record<string, z.ZodTypeAny> {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const id of ids) {
    const f = factById.get(id);
    if (!f) continue; // partition test fails loudly on stale group entries
    shape[id] = zodForFact(f).optional();
  }
  return shape;
}

export function factIdsForDomain(_domain: "individual" = "individual"): string[] {
  return corpus.facts.map((f) => f.id);
}

// --- advertised schemas ------------------------------------------------------

const GROUP_DESCRIPTIONS: Record<string, string> = {
  identification:
    "province of residence at 31 December (drives Form 428), marital status, age and disability certificate",
  family:
    "spouse and dependant facts — incomes, ages, infirmity and the eligibility flags the credits turn on",
  income:
    "T1 Step 2: employment, self-employment, investment, pension and benefit income, plus current-year losses",
  deductions:
    "T1 Step 3: RRSP, union dues, child care (s. 63), moving expenses and pension splitting",
  credits:
    "T1 Step 5 Part B non-refundable amounts — tuition, medical, donations, caregiver and the transfers in",
  provincial:
    "Form 428 amounts computed on the province's own worksheet, and its Part C credits",
  benefits:
    "CCB, GST/HST credit and Canada Workers Benefit eligibility counts and flags",
  carryforwards:
    "CRA-tracked balances from prior years — attested, not derived, because CRA maintains them",
  refundable_and_payments:
    "T1 Step 6: tax withheld, instalments, and the refundable credits",
};

/** Nested individual schema advertised on calculate_tax. */
export const individualNestedShape: Record<string, z.ZodTypeAny> = (() => {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const [group, ids] of Object.entries(INDIVIDUAL_GROUPS)) {
    shape[group] = z
      .object(shapeFor(ids))
      .strict()
      .optional()
      .describe(GROUP_DESCRIPTIONS[group] ?? group);
  }
  // NO `documents` BLOCK. The compiler in documents.ts transcribes US slips —
  // W-2, the 1099 family, SSA-1099, 1095-A — and emits US fact names (wages,
  // federalTaxWithheld, medicareWages) that do not exist in this corpus. It is
  // left on disk, tested in isolation, and ready to be rewritten for T4/T4A/
  // T5/T3 slips; it is simply not advertised, because a caller who used it
  // would have every derived fact rejected by name.
  shape.target = targetParam(
    "net federal tax (T1 line 42000); refund or balance owing when refundable_and_payments.incomeTaxDeducted is given",
    "Other useful targets: ca.provincial_tax (line 42800, dispatches on the province), ca.federal.total_payable (43500), ca.federal.refund (48400), ca.federal.balance_owing (48500), ca.federal.ccb, ca.federal.gst_credit, ca.federal.cwb",
  );
  shape.asOf = asOfParam;
  return shape;
})();

// --- runtime validation (shared by every fact-taking tool) -------------------

/** Flat validator over ALL facts + target/asOf — the single strict backstop. */
export const FACT_SHAPE: Record<string, z.ZodTypeAny> = (() => {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of corpus.facts) shape[f.id] = zodForFact(f).optional();
  shape.target = targetParam("net tax");
  shape.asOf = asOfParam;
  return shape;
})();

const STRICT_FLAT = z.object(FACT_SHAPE).strict();

export const factsObjectParam = z
  .record(z.unknown())
  .describe(
    "facts for the computation: either flat corpus fact ids (see list_input_facts) or the same group objects calculate_tax accepts (filing, income, retirement, …), plus optional target and asOf. Business/fiduciary/dependent facts are accepted flat. Unknown keys are rejected by name — nothing is ever silently dropped.",
  );

/** Accepts grouped, flat, or mixed input; returns one flat fact record. */
export function flattenFactsArg(input: Record<string, unknown>): Record<string, unknown> {
  const flat: Record<string, unknown> = {};
  const put = (key: string, value: unknown, from: string) => {
    if (value === undefined) return;
    if (key in flat)
      throw new Error(`fact "${key}" given more than once (via ${from}) — remove the duplicate`);
    flat[key] = value;
  };
  for (const [k, v] of Object.entries(input)) {
    if (GROUP_NAMES.has(k)) {
      if (v === undefined || v === null) continue;
      if (typeof v !== "object" || Array.isArray(v))
        throw new Error(`group "${k}" must be an object of facts`);
      for (const [fk, fv] of Object.entries(v as Record<string, unknown>)) put(fk, fv, `group ${k}`);
    } else {
      put(k, v, "top level");
    }
  }
  return flat;
}

const INT_FACTS = new Set(corpus.facts.filter((f) => f.type === "int").map((f) => f.id));

export function buildFacts(
  args: Record<string, unknown>,
  defaultTarget: string = DEFAULT_TARGET,
): {
  facts: Record<string, TypedValueJSON>;
  asOf: string;
  target: string;
} {
  const plain: Record<string, unknown> = {};
  for (const f of corpus.facts) {
    let v = args[f.id];
    if (v === undefined) continue;
    if (INT_FACTS.has(f.id) && typeof v === "number") {
      v = String(v);
    }
    plain[f.id] = v;
  }
  if (typeof args.asOf !== "string") {
    throw new Error(
      'asOf is required — pass the year-end date of the intended tax year (e.g. "2025-12-31" for TY2025). This tool refuses to default to today: a 2025 return computed under 2026 parameters is a silent wrong answer.',
    );
  }
  return {
    facts: coerceFacts(corpus, plain),
    asOf: args.asOf,
    target:
      (args.target as string | undefined) ??
      // Asking for net federal tax while ALSO supplying withholding almost
      // always means "what do I owe" — so the target moves to the bottom line
      // of the return. Jason's rule: do not report tax payable unless asked
      // for it and given the tax withheld. This is where the second half of
      // that is honoured.
      (defaultTarget === DEFAULT_TARGET && args.incomeTaxDeducted !== undefined
        ? "ca.federal.refund_or_balance_owing"
        : defaultTarget),
  };
}

/**
 * Strict-validate a facts input (grouped, flat, or mixed), then build engine
 * facts. Unknown keys error by name — identical strictness on every tool.
 */
export function buildFactsValidated(
  factsArg: unknown,
  defaultTarget?: string,
): ReturnType<typeof buildFacts> & { documentNotes: string[]; w2Box1Cents?: bigint } {
  const input =
    factsArg && typeof factsArg === "object" && !Array.isArray(factsArg)
      ? { ...(factsArg as Record<string, unknown>) }
      : {};
  let documentNotes: string[] = [];
  let w2Box1Cents: bigint | undefined;
  const docsRaw = input.documents;
  delete input.documents;
  const flat = flattenFactsArg(input);
  if (docsRaw !== undefined) {
    // Not advertised, and refused by name if passed anyway. The compiler in
    // documents.ts reads US slips (W-2, the 1099 family, SSA-1099) and emits
    // US fact names this corpus does not have, so compiling it would produce
    // a block of facts that all fail validation a moment later.
    throw new Error(
      "the documents block is not available on the Canadian corpus — its compiler reads US slips (W-2, 1099, SSA-1099) and produces US fact names. Pass the facts directly; list_input_facts names every one this corpus accepts.",
    );
  }
  const parsed = STRICT_FLAT.safeParse(flat);
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((i) => (i.path.length ? `${i.path.join(".")}: ${i.message}` : i.message))
      .join("; ");
    throw new Error(
      `invalid facts object — ${detail}. Every valid fact id is listed by list_input_facts; calculate_tax's parameters show the grouped form.`,
    );
  }
  return {
    ...buildFacts(parsed.data as Record<string, unknown>, defaultTarget),
    documentNotes,
    ...(w2Box1Cents !== undefined ? { w2Box1Cents } : {}),
  };
}
