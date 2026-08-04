/**
 * Canada Workers Benefit — ITA s. 122.7, CRA Schedule 6. T1 line 45300.
 * REFUNDABLE, so it is not part of net federal tax (line 42000).
 *
 * ── FOUR JURISDICTIONS, NOT ONE ──
 * Alberta, Quebec and Nunavut have reconfigured amounts under ITA s. 122.71:
 *
 *   "The Minister of Finance may enter into an agreement with the government
 *    of a province whereby the amounts determined under subsections 122.7(2)
 *    and (3) ... shall ... be replaced by amounts determined in accordance
 *    with the agreement."
 *
 * That is an AGREEMENT power, not a regulation-making power. There is no
 * "prescribed", no delegation to the Income Tax Regulations, and the
 * substituted amounts are therefore never registered as a statutory
 * instrument. Confirmed negatively: the ITR contains zero occurrences of
 * 122.7 or 122.71, in our committed copy and in the Justice Canada mirror's.
 * NO FUTURE CONSOLIDATION WILL EVER CARRY THESE FIGURES.
 *
 * These three branches therefore rest on CRA's forms and nothing else —
 * 5009-S6 (AB), 5014-S6 (NU) and 5005-S6 (QC), extracted to
 * docs/parameters/ty2025-cwb-provincial.json. They refused outright until
 * 2026-08-01, when the forms were obtained. The refusal was never a
 * placeholder: it cited the provision explaining why the number could not be
 * had, and silently applying the standard amounts to an Alberta filer would
 * have been a wrong answer with a confident citation.
 *
 * ── QUEBEC HAS FOUR FAMILY CATEGORIES ──
 * Every other jurisdiction asks one question: is there an eligible spouse OR
 * an eligible dependant? Quebec asks two, and prices all four answers
 * differently — different maxima, different phase-out bases, and a rate that
 * takes three distinct values. A spouse-only filer and a dependant-only filer
 * are treated as far apart as either is from a filer with neither. The
 * `HAS_FAMILY` predicate the other three share cannot express this, which is
 * why Quebec gets its own builder below rather than a parameter swap.
 *
 * Nunavut is a milder version of the same divergence: its phase-out RATE
 * varies by family status (4% single, 8% family) where the standard form and
 * Alberta use a single rate for both. That is why CRA leaves Nunavut's line 26
 * blank as a pre-filled field and states it in prose instead.
 *
 * ── THE FORMS SELF-VALIDATE ──
 * Each Schedule 6 prints, on page 3, the adjusted family net income at which
 * entitlement reaches nil. That figure is redundant — it must equal the
 * phase-out base plus the maximum divided by the phase-out rate — so it checks
 * the other three parameters. All four jurisdictions reconcile in every family
 * category, for both the basic benefit and the disability supplement. See
 * test/cwb-params.test.ts, which enforces all 24.
 *
 * ── APPROXIMATIONS, STATED ──
 * Two s. 122.7(1) defined terms are approximated, because no fact expresses
 * them exactly:
 *   "working income"        — modelled as employment + business income. The
 *                             definition also reaches certain s. 56 amounts.
 *   "adjusted net income"   — modelled as net income (line 23600). The
 *                             definition adjusts for split income and certain
 *                             deductions the corpus cannot see.
 * Both are exact for an ordinary employment or self-employment return.
 *
 * The "eligible spouse" test is NO LONGER approximated: as of 2026-08-01 the
 * corpus asks (`spouseIsEligibleIndividualForCwb`) rather than inferring it
 * from marital status. See HAS_SPOUSE below.
 *
 * ADJUSTED FAMILY NET INCOME LANDED 2026-08-03, and closing it fixed a real
 * defect in the opposite direction from the one that was documented here.
 *
 * The phase-out used to measure on `ca.federal.net_income` — the TAXPAYER's
 * income alone. Schedule 6 line 13 adds line 12 from BOTH columns, so for a
 * filer with an eligible spouse the base was too low and the benefit was
 * OVERSTATED. That is the dangerous direction for a refundable credit, and it
 * had been hidden behind the note about the secondary earner exemption, which
 * errs the other way.
 *
 * The exemption (line 14) is now modelled too. It takes the LOWER-EARNING
 * spouse, chosen by comparing WORKING incomes, and exempts the lesser of that
 * person's working income and their own adjusted net income, capped at
 * $16,386. So the two corrections partly offset for a two-earner couple and
 * do not offset at all for a one-earner couple, where the exemption is nil
 * (the lower earner has no working income) but the spouse's net income still
 * enters the base.
 */

import type { Expr, RateLit, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });

const CITE = {
  source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.7",
  section: "s. 122.7(2)-(3)",
  url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.7.html",
};

/** s. 122.71 — the agreement power under which AB, QC and NU differ. */
const AGREEMENT_CITE = {
  source:
    "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 122.7, 122.71; amounts from the CRA form named in the rule title",
  section: "s. 122.71",
  url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.71.html",
  excerpt:
    "The Minister of Finance may enter into an agreement with the government of a province whereby the amounts determined under subsections 122.7(2) and (3) in respect of an individual resident in the province at the end of a taxation year shall, for that taxation year, be replaced by amounts determined in accordance with the agreement.",
};

/**
 * An ELIGIBLE SPOUSE, which is not the same thing as being married.
 *
 * s. 122.7(1) defines "eligible spouse" as a person who was the individual's
 * cohabiting spouse or common-law partner at year end AND who is an eligible
 * individual in their own right — resident throughout the year, 19 or older
 * (or with a spouse or child), not a full-time student for more than 13 weeks
 * without an eligible dependant, and not confined to a prison for 90 days or
 * more. That is a conjunctive test, and marital status establishes only the
 * first limb.
 *
 * Until 2026-08-01 this read marital status alone, which silently overstated
 * the benefit for anyone married to a full-time student, a non-resident or
 * someone incarcerated most of the year. Those filers have NO eligible spouse
 * and are priced as single — and in Quebec, where the four family categories
 * carry different RATES rather than just different maxima, the error moved
 * more than the ceiling.
 */
const HAS_SPOUSE: Expr = {
  kind: "and",
  args: [
    {
      kind: "or",
      args: [
        { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "married" } },
        { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "common-law" } },
      ],
    },
    fact("spouseIsEligibleIndividualForCwb"),
  ],
};

const HAS_DEPENDANT: Expr = fact("hasEligibleDependant");

/** The two-category test the standard form, Alberta and Nunavut all use. */
const HAS_FAMILY: Expr = { kind: "or", args: [HAS_SPOUSE, HAS_DEPENDANT] };

/**
 * Adjusted family net income — Schedule 6 line 15, the base every phase-out
 * measures on.
 *
 *   line 13  your adjusted net income + your eligible spouse's
 *   line 14  less the secondary earner exemption
 *
 * Stated approximation, unchanged from before: none of the four items s.
 * 122.7(1) strips out of "adjusted net income" is modelled or expressible, so
 * line 23600 stands in for line 12 in both columns.
 */
const SECONDARY_EARNER_MAX = "1638600"; // $16,386 — Schedule 6 line 14, all jurisdictions

const CWB_ADJUSTED_FAMILY_NET_INCOME: Expr = {
  kind: "max0",
  arg: {
    kind: "sub",
    left: {
      kind: "add",
      args: [
        { kind: "rule", ruleId: "ca.federal.adjusted_income_for_benefits" },
        { kind: "if", cond: HAS_SPOUSE, then: fact("spouseNetIncome"), else: { kind: "money", cents: "0" } },
      ],
    },
    right: { kind: "rule", ruleId: "ca.federal.cwb_secondary_earner_exemption" },
  },
};

/** Working income (Schedule 6 line 5) minus a base, floored at nil. */
const excess = (left: Expr, right: Expr): Expr => ({
  kind: "max0",
  arg: { kind: "sub", left, right },
});

const at = (base: Expr, rate: RateLit): Expr => ({
  kind: "mulRate",
  base,
  rate,
  round: "half-up",
});

const pick = (cond: Expr, then: Expr, otherwise: Expr): Expr => ({
  kind: "if",
  cond,
  then,
  else: otherwise,
});

/**
 * The Schedule 6 shape, common to all four jurisdictions:
 *
 *   min( maximum, rate x (working income − base) )      Step 2 lines 16-22
 *   − reductionRate x (adjusted net income − base)      Step 2 lines 23-27
 *   floored at nil                                      Step 2 line 28
 *
 * Only the parameter SELECTION differs between jurisdictions, so the arithmetic
 * lives here once and the four builders below choose what to feed it.
 */
function schedule6Step(opts: {
  incomeBase: Expr;
  rate: Expr;
  maximum: Expr;
  reduction: Expr;
}): Expr {
  return {
    kind: "max0",
    arg: {
      kind: "sub",
      left: { kind: "min", args: [opts.maximum, opts.rate] },
      right: opts.reduction,
    },
  };
}

// ---------------------------------------------------------------------------
// Two-category jurisdictions: the standard form, Alberta, Nunavut
// ---------------------------------------------------------------------------

interface TwoCat {
  single: string;
  family: string;
}

interface TwoCatConfig {
  code: string;
  form: string;
  /** Schedule 6 line 17 / line 30 base amount. */
  incomeBase: string;
  /** Line 19 / line 32 rate. */
  rate: RateLit;
  /** Line 21 maximum benefit / line 34 maximum supplement. */
  maximum: TwoCat | string;
  /** Line 24 / line 36 phase-out base. */
  reductionBase: TwoCat;
  /** Line 26 / line 38 phase-out rate — one rate, or one per category. */
  reductionRate: RateLit | { single: RateLit; family: RateLit };
}

function twoCatFormula(cfg: TwoCatConfig, workingIncome: Expr): Expr {
  const maximum =
    typeof cfg.maximum === "string"
      ? money(cfg.maximum)
      : pick(HAS_FAMILY, money(cfg.maximum.family), money(cfg.maximum.single));

  // Schedule 6 line 15, NOT line 23600. Measuring on the taxpayer's own net
  // income overstated the benefit for every filer with an eligible spouse.
  const reductionExcess = excess(
    rule("ca.federal.cwb_adjusted_family_net_income"),
    pick(HAS_FAMILY, money(cfg.reductionBase.family), money(cfg.reductionBase.single)),
  );

  // A rate cannot be selected by an expression — `mulRate` takes a literal —
  // so a category-varying rate branches over the whole multiplication.
  const reduction =
    "num" in cfg.reductionRate
      ? at(reductionExcess, cfg.reductionRate)
      : pick(
          HAS_FAMILY,
          at(reductionExcess, cfg.reductionRate.family),
          at(reductionExcess, cfg.reductionRate.single),
        );

  return schedule6Step({
    incomeBase: money(cfg.incomeBase),
    rate: at(excess(workingIncome, money(cfg.incomeBase)), cfg.rate),
    maximum,
    reduction,
  });
}

// ---------------------------------------------------------------------------
// Quebec: four categories
// ---------------------------------------------------------------------------

interface QcCat<T> {
  neither: T;
  spouseOnly: T;
  dependantOnly: T;
  both: T;
}

/** Select among Quebec's four categories. Order: both, spouse, dependant, neither. */
function qcPick<T>(v: QcCat<T>, lift: (t: T) => Expr): Expr {
  return pick(
    HAS_SPOUSE,
    pick(HAS_DEPENDANT, lift(v.both), lift(v.spouseOnly)),
    pick(HAS_DEPENDANT, lift(v.dependantOnly), lift(v.neither)),
  );
}

// ---------------------------------------------------------------------------
// Parameter tables — docs/parameters/ty2025-cwb-provincial.json
// ---------------------------------------------------------------------------

const R = (num: string, den: string): RateLit => ({ num, den });

const BASIC: Record<string, TwoCatConfig> = {
  standard: {
    code: "standard",
    form: "5000-S6",
    incomeBase: "300000", // $3,000 — line 17, a fixed statutory constant
    rate: R("27", "100"),
    maximum: { single: "163300", family: "281300" },
    reductionBase: { single: "2685500", family: "3063900" },
    reductionRate: R("15", "100"),
  },
  AB: {
    code: "AB",
    form: "5009-S6",
    incomeBase: "276000", // $2,760
    rate: R("21", "100"),
    maximum: { single: "175000", family: "261900" },
    reductionBase: { single: "2615900", family: "3277200" },
    reductionRate: R("15", "100"),
  },
  NU: {
    code: "NU",
    form: "5014-S6",
    incomeBase: "600000", // $6,000
    rate: R("14", "100"),
    maximum: { single: "162100", family: "243500" },
    reductionBase: { single: "2683200", family: "3692700" },
    // The only jurisdiction whose phase-out rate varies by family status.
    reductionRate: { single: R("4", "100"), family: R("8", "100") },
  },
};

const DISABILITY: Record<string, TwoCatConfig> = {
  standard: {
    code: "standard",
    form: "5000-S6",
    incomeBase: "115000", // $1,150 — not indexed
    rate: R("27", "100"),
    maximum: "84300",
    reductionBase: { single: "3774000", family: "4938900" },
    reductionRate: R("15", "100"),
  },
  AB: {
    code: "AB",
    form: "5009-S6",
    incomeBase: "91000", // $910
    rate: R("26", "100"),
    maximum: "84300",
    reductionBase: { single: "3782600", family: "5023200" },
    reductionRate: R("15", "100"),
  },
  NU: {
    code: "NU",
    form: "5014-S6",
    incomeBase: "480000", // $4,800
    rate: R("26", "100"),
    maximum: "93600", // $936, not the standard $843
    reductionBase: { single: "6735700", family: "6736500" },
    reductionRate: R("12", "100"), // not the standard 15%
  },
};

const QC_BASIC = {
  incomeBase: { neither: "240000", spouseOnly: "360000", dependantOnly: "240000", both: "360000" },
  rate: {
    neither: R("373", "1000"),
    spouseOnly: R("373", "1000"),
    dependantOnly: R("20", "100"),
    both: R("239", "1000"),
  },
  maximum: { neither: "381206", spouseOnly: "594338", dependantOnly: "204400", both: "380823" },
  reductionBase: {
    neither: "1417005",
    spouseOnly: "2178719",
    dependantOnly: "1434156",
    both: "2200775",
  },
  reductionRate: R("20", "100"),
};

const QC_DISABILITY = {
  incomeBase: "120000", // $1,200
  rateWithSpouse: R("20", "100"),
  rateWithoutSpouse: R("40", "100"),
  maximum: "85131", // $851.31
  reductionBase: {
    neither: "3323035",
    spouseOnly: "5150409",
    dependantOnly: "2456156",
    both: "4104890",
  },
  reductionRate: R("20", "100"),
};

function qcBasicFormula(workingIncome: Expr): Expr {
  // The rate varies four ways, so the whole multiplication branches.
  const rateTerm = qcPick(QC_BASIC.rate, (r) =>
    at(excess(workingIncome, qcPick(QC_BASIC.incomeBase, money)), r),
  );
  return schedule6Step({
    incomeBase: qcPick(QC_BASIC.incomeBase, money),
    rate: rateTerm,
    maximum: qcPick(QC_BASIC.maximum, money),
    reduction: at(
      excess(rule("ca.federal.cwb_adjusted_family_net_income"), qcPick(QC_BASIC.reductionBase, money)),
      QC_BASIC.reductionRate,
    ),
  });
}

function qcDisabilityFormula(workingIncome: Expr): Expr {
  const gained = excess(workingIncome, money(QC_DISABILITY.incomeBase));
  return schedule6Step({
    incomeBase: money(QC_DISABILITY.incomeBase),
    // Line 32: 20% with an eligible spouse, 40% without.
    rate: pick(
      HAS_SPOUSE,
      at(gained, QC_DISABILITY.rateWithSpouse),
      at(gained, QC_DISABILITY.rateWithoutSpouse),
    ),
    maximum: money(QC_DISABILITY.maximum),
    reduction: at(
      excess(rule("ca.federal.cwb_adjusted_family_net_income"), qcPick(QC_DISABILITY.reductionBase, money)),
      QC_DISABILITY.reductionRate,
    ),
  });
}

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

const WORKING_INCOME = rule("ca.federal.cwb_working_income");

/** Build the four per-jurisdiction rules for one Schedule 6 step. */
function jurisdictionRules(
  step: "basic" | "disability_supplement",
  title: string,
  step2Excerpt: string,
  table: Record<string, TwoCatConfig>,
  qcFormula: (wi: Expr) => Expr,
): Rule[] {
  const mk = (code: string, form: string, formula: Expr): Rule => ({
    id: `ca.federal.cwb_${step}_${code.toLowerCase()}`,
    version: 1,
    jurisdiction: "ca.federal",
    title: `${title} — ${code === "standard" ? "standard amounts" : code} (${form})`,
    citation:
      code === "standard"
        ? { ...CITE, excerpt: step2Excerpt }
        : { ...AGREEMENT_CITE, section: "s. 122.71" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" as const },
    formula,
  });

  return [
    mk("standard", table.standard.form, twoCatFormula(table.standard, WORKING_INCOME)),
    mk("AB", table.AB.form, twoCatFormula(table.AB, WORKING_INCOME)),
    mk("NU", table.NU.form, twoCatFormula(table.NU, WORKING_INCOME)),
    mk("QC", step === "basic" ? "5005-S6" : "5005-S6", qcFormula(WORKING_INCOME)),
  ];
}

/** Route to the jurisdiction's own rule. Lazy: only the matching one evaluates. */
const byProvince = (step: string): Expr => ({
  kind: "match",
  on: fact("province"),
  cases: [
    { when: "AB", value: rule(`ca.federal.cwb_${step}_ab`) },
    { when: "NU", value: rule(`ca.federal.cwb_${step}_nu`) },
    { when: "QC", value: rule(`ca.federal.cwb_${step}_qc`) },
  ],
  else: rule(`ca.federal.cwb_${step}_standard`),
});

export const cwbRules: Rule[] = [
  {
    id: "ca.federal.cwb_secondary_earner_exemption",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Secondary earner exemption (Schedule 6 line 14)",
    citation: {
      ...CITE,
      section: "s. 122.7(1)",
      excerpt:
        "Secondary earner exemption: If your working income (line 5) is less than your eligible spouse's working income, enter whichever is less from column 1: amount from line 5 or line 12. If your working income (line 5) is equal to or more than your eligible spouse's working income, enter whichever is less from column 2: amount from line 5 or line 12. (maximum $16,386) [CRA Schedule 6, line 14]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Takes the LOWER EARNER, chosen by comparing WORKING incomes, and exempts
    // the lesser of that person's working income and their own adjusted net
    // income — so a spouse with $20,000 of working income but only $12,000 of
    // net income after deductions exempts $12,000, not $20,000.
    //
    // Nil without an eligible spouse: the form says "if you had an eligible
    // spouse, continue at line 14; if not, continue at line 15".
    //
    // $16,386 is the same in every jurisdiction, including the three whose
    // other amounts are set by federal-provincial agreement rather than
    // legislation.
    formula: {
      kind: "if",
      cond: HAS_SPOUSE,
      then: {
        kind: "min",
        args: [
          money(SECONDARY_EARNER_MAX),
          {
            kind: "if",
            cond: {
              kind: "cmp",
              op: "lt",
              left: rule("ca.federal.cwb_working_income"),
              right: fact("spouseWorkingIncome"),
            },
            then: { kind: "min", args: [rule("ca.federal.cwb_working_income"), rule("ca.federal.adjusted_income_for_benefits")] },
            else: { kind: "min", args: [fact("spouseWorkingIncome"), fact("spouseNetIncome")] },
          },
        ],
      },
      else: money("0"),
    },
  },
  {
    id: "ca.federal.cwb_adjusted_family_net_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Adjusted family net income for the CWB (Schedule 6 line 15)",
    citation: {
      ...CITE,
      section: "s. 122.7(1)",
      excerpt:
        "Add the amounts from line 12 in columns 1 and 2. If you had an eligible spouse, continue at line 14; if not, continue at line 15. … Adjusted family net income: Line 13 minus line 14 [CRA Schedule 6, lines 13 to 15]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: CWB_ADJUSTED_FAMILY_NET_INCOME,
  },
  {
    id: "ca.federal.cwb_working_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Working income for the CWB (Schedule 6 line 5)",
    citation: {
      ...CITE,
      section: "s. 122.7(1)",
      excerpt:
        "working income of an individual for a taxation year means the total of all amounts each of which is … the individual's income for the year from an office or employment … or from a business carried on by the individual…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: { kind: "add", args: [fact("employmentIncome"), fact("selfEmploymentIncome")] },
  },

  ...jurisdictionRules(
    "basic",
    "Canada Workers Benefit, basic amount (Schedule 6 Step 2)",
    "…the amount determined by the formula A − B where A is (a) if the individual has neither an eligible spouse nor an eligible dependant for the taxation year, the lesser of $1,395 and 27% of the amount, if any, by which the individual's working income for the taxation year exceeds $3,000 … and B is (a) … 15% of the amount, if any, by which the individual's adjusted net income for the taxation year exceeds $22,944 … [2019 base amounts; the indexed TY2025 figures are on CRA Schedule 6 lines 21 and 24]",
    BASIC,
    qcBasicFormula,
  ),

  {
    id: "ca.federal.cwb_basic",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Canada Workers Benefit, basic amount (line 45300, Step 2)",
    citation: {
      ...CITE,
      excerpt:
        "…the amount determined by the formula A − B … [s. 122.7(2); for Alberta, Quebec and Nunavut the amounts are replaced under s. 122.71 by agreement, and are taken from CRA forms 5009-S6, 5005-S6 and 5014-S6 respectively]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: byProvince("basic"),
  },

  ...jurisdictionRules(
    "disability_supplement",
    "Canada Workers Benefit, disability supplement (Schedule 6 Step 3)",
    "…the amount determined by the formula C − D where C is the lesser of $720 and 27% of the amount, if any, by which the individual's working income for the taxation year exceeds $1,150, and D is (a) … 15% of the amount, if any, by which the individual's adjusted net income for the taxation year exceeds $32,244 … [2019 base amounts; indexed TY2025 figures on CRA Schedule 6 lines 34 and 36]",
    DISABILITY,
    qcDisabilityFormula,
  ),

  {
    id: "ca.federal.cwb_disability_supplement",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Canada Workers Benefit, disability supplement (line 45300, Step 3)",
    citation: {
      ...CITE,
      excerpt:
        "…the amount determined by the formula C − D … [s. 122.7(3); replaced for Alberta, Quebec and Nunavut under s. 122.71]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Schedule 6 Step 3 is completed only by a filer eligible for the DTC.
    //
    // Line 38 halves the phase-out rate where an eligible SPOUSE is also
    // DTC-entitled, because each spouse then claims a supplement on their own
    // Schedule 6. No fact expresses the spouse's DTC status, so the full rate
    // is used — the conservative direction, since a larger reduction would
    // understate the supplement.
    formula: {
      kind: "if",
      cond: fact("hasDisabilityTaxCert"),
      then: byProvince("disability_supplement"),
      else: money("0"),
    },
  },

  {
    id: "ca.federal.cwb",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada Workers Benefit, total (line 45300)",
    citation: {
      ...CITE,
      excerpt:
        "…is deemed to have paid at the end of the year on account of the individual's tax payable under this Part for the taxation year [s. 122.7(2), (3) — a REFUNDABLE amount, reported at T1 line 45300 and not part of net federal tax at line 42000]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [rule("ca.federal.cwb_basic"), rule("ca.federal.cwb_disability_supplement")],
    },
  },
  {
    id: "ca.federal.advanced_cwb_repayment",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Advanced Canada Workers Benefit, added back (line 41500)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.72; CRA form 5006-R (2025) Step 5 Part C, line 41500",
      section: "s. 122.72",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.72.html",
      excerpt:
        "Advanced Canada workers benefit (ACWB) (complete Schedule 6) [T1 line 41500, ADDED in computing net federal tax at line 42000]",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // It is ADDED to tax, which reads backwards until the reconciliation is
    // clear. CRA pays up to half the prior year's CWB in advance during the
    // year; the return then adds those advances back at line 41500 and claims
    // the FULL year's entitlement at line 45300. Net of the two the filer
    // keeps exactly the year's benefit, and the advance is neither taxed nor
    // double-counted.
    //
    // Attested from boxes 10 and 11 of the RC210 slip — the corpus cannot
    // derive what CRA chose to advance.
    formula: fact("advancedCwbReceived"),
  },
];
