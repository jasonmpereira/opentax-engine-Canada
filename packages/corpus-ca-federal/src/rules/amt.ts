/**
 * Alternative minimum tax — ITA Division E.1, ss. 127.5–127.55. CRA Form T691.
 *
 * AMT is a floor, not a surcharge. s. 127.5 replaces the ordinary computation
 * when it produces less than the minimum amount; below that point AMT is
 * simply absent. It was the last unmodelled ADDITIVE component of line 42000,
 * and it is the gating dependency for the Quebec abatement — see
 * `ca.federal.tax_otherwise_payable` at the bottom of this file.
 *
 * ── THE EXEMPTION IS NOT A CONSTANT ──
 * s. 127.51 makes element C "the first dollar amount for the year referred to
 * in paragraph 117(2)(d)" — the fourth bracket threshold. For TY2025 that is
 * $177,882: s. 117(2)(d) reads $177,882 in the pinned consolidation, T691 line
 * 94 prints $177,882, and CRA form 5006-R Step 5 Part A gives the same figure
 * as the bracket threshold. Those agree, but they are not three independent
 * facts — the exemption IS the threshold. A TY2026 version must take $181,440
 * from the 2026 bracket table and must NOT index $177,882 on its own. CRA's
 * indexation page carries no AMT row at all, which is the expected consequence
 * of the exemption being derived rather than indexed.
 *
 * ── WHAT ADJUSTED TAXABLE INCOME MODELS, AND WHAT IT CANNOT ──
 * s. 127.52(1) defines adjusted taxable income as what taxable income would be
 * "if it were computed on the assumption that" some forty things. Three of
 * them reach the returns this corpus can express:
 *
 *   (d)(i)  the ½ in s. 38(a) is "read as a reference to '1/1'" — capital
 *           gains are fully included, so the untaxed half is added back
 *   (f)     "subsection 82(1) were read without reference to paragraph
 *           82(1)(b)" — the dividend gross-up is removed
 *   (j)     only 1/2 of the amounts deducted under "paragraphs 8(1)(c) to (e),
 *           (g) to (l.2) and (p) to (t) … paragraphs 60(e), (e.1) and (g) …
 *           subsections 63(1) and (2.2)" are deducted — which is exactly union
 *           and professional dues (s. 8(1)(i)), the Schedule 8 CPP deduction
 *           (paras. 60(e), (e.1)) and child care (s. 63)
 *
 * The RRSP deduction (s. 146(5)) is absent from para. (j)'s list and is
 * therefore allowed in FULL against AMT. That is easy to get wrong by analogy
 * with the other deductions, so it is stated rather than left implicit.
 *
 * Everything else in s. 127.52 is out of reach because no fact expresses it,
 * not because it is disregarded: rental and leasing CCA and tax-shelter losses
 * (paras. (b), (c), (c.1)), resource property and flow-through shares, the
 * lifetime capital gains exemption (s. 110.6, para. (h)(ii) at 7/5), security
 * options deductions, gifts of publicly listed securities, limited-partnership
 * and loss carryovers (para. (i)), moving expenses (s. 62), disability
 * supports (s. 64) and northern residents (s. 110.7, para. (h)(iv)). A filer
 * cannot supply any of these to this corpus, so none is being silently dropped
 * from something the caller provided — the fact catalogue simply has no place
 * to put them. This is the honest boundary, and it is why AMT here is exact
 * for an ordinary employment, self-employment, investment or pension return
 * and understates for a return built on tax shelters or loss carryovers.
 *
 * ── WHERE THE REFUSALS COME FROM ──
 * They are inherited rather than restated, which keeps them CONDITIONAL for
 * free. Child care refuses when claimed and is nil otherwise, so an AMT
 * computation for a filer claiming child care refuses through the reference to
 * `ca.federal.child_care_expenses` without this file needing its own guard.
 * The same holds for the Schedule 8 shared-ceiling guard.
 *
 * ── WHAT IS DELIBERATELY NIL ──
 * The special foreign tax credit (s. 127.54), the s. 119 former-resident
 * credit and the federal logging tax credit have no fact and evaluate to nil.
 * Each REDUCES tax, so treating it as nil is conservative — it can overstate
 * the minimum amount, never understate it.
 *
 * The minimum tax CARRYOVER (s. 120.2) is no longer among them: it landed on
 * 2026-08-01 in rules/deferred-features.ts. It forced `basic_federal_tax` to
 * split in two, because s. 120.2(1)(b)(i) measures the carryover against tax
 * computed "but for this section" — so the carryover reads
 * `basic_federal_tax_before_carryover` and `basic_federal_tax` then subtracts
 * it. Another statute breaking its own cycle, like s. 63(2) and s. 180.2(1).
 */

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });

const ITA = "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-127.5.html";

/** Half of an amount — s. 127.52(1)(j)'s "1/2 of the amount deducted". */
const half = (arg: Expr): Expr => ({
  kind: "mulRate",
  base: arg,
  rate: { num: "1", den: "2" },
  round: "half-up",
});

export const amtRules: Rule[] = [
  {
    id: "ca.federal.basic_federal_tax_before_carryover",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Basic federal tax before the minimum tax carryover (line 42900 less 40427)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), Division E; CRA form 5006-R (2025) Step 5 Part C; CRA form T691 (2025) Part 2",
      section: "Division E",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-117.html",
      excerpt:
        "Basic federal tax: Line 121 minus line 125 [line 121 being federal tax on taxable income plus tax on split income, and line 125 the total of line 35000 non-refundable credits, line 40425 dividend tax credit and line 40427 minimum tax carryover] (if negative, enter \"0\") [5006-R (2025) p. 7, line 126]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Line 42900 is a NAMED LINE this corpus previously had no rule for, even
    // though it was computing the same number inside net_tax. It is broken out
    // here because two things need it by name: T691 Part 2, and the Quebec
    // abatement, whose base ITA s. 120(4) defines in terms of it.
    //
    // Numerically identical to net_tax today, and that is a coincidence of
    // what is modelled rather than an identity: between line 42900 and line
    // 42000 sit the surtax on income earned outside Canada, the federal
    // foreign tax credit (line 40500), the recapture of investment tax credit,
    // the logging tax credit, the political contribution credit (41000), the
    // investment tax credit (41200) and the labour-sponsored funds credit
    // (41400). None has a fact, so all are nil. They will diverge as soon as
    // any one of them is modelled.
    //
    // Line 40427, the minimum tax carryover, is NOT subtracted here — that is
    // the point of this rule existing separately. s. 120.2(1)(b)(i) measures
    // the carryover against "the amount that, but for this section, would be
    // the individual\'s tax payable", so the carryover needs a figure computed
    // WITHOUT it. The statute breaks its own cycle and this follows, exactly
    // as s. 63(2) and s. 180.2(1) do elsewhere in this corpus.
    formula: {
      // THE s. 120.4(3) FLOOR IS APPLIED HERE, not bolted on afterwards.
      // "Notwithstanding any other provision of this Act, ... tax payable ...
      // shall not be less than (A + B) - (C + D)" — so the ordinary
      // credit-subtraction happens first and the floor then overrides it. Only
      // the disability, dividend and foreign tax credits attributable to the
      // split income survive against that portion; everything else is barred
      // from reducing it.
      //
      // Nil split income makes the floor nil, so an ordinary return is
      // untouched by the max().
      kind: "max",
      args: [
        rule("ca.federal.split_income_minimum_tax"),
        {
          kind: "max0",
          arg: {
            kind: "sub",
            // Line 40400 = line 119 plus line 120: tax on taxable income PLUS
            // the s. 120.4(2) tax on split income. TOSI is added BEFORE the
            // credits come off, exactly as the T1 orders it.
            left: {
              kind: "add",
              args: [rule("ca.federal.tax_before_credits"), rule("ca.federal.tax_on_split_income")],
            },
            right: {
              kind: "add",
              args: [
                rule("ca.federal.non_refundable_credits"),
                rule("ca.federal.donations_credit"),
                rule("ca.federal.topup_tax_credit"),
                rule("ca.federal.dividend_tax_credit"),
              ],
            },
          },
        },
      ],
    },
  },

  {
    id: "ca.federal.basic_federal_tax",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Basic federal tax (line 42900)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), Division E, s. 120.2; CRA form 5006-R (2025) Step 5 Part C",
      section: "Division E; s. 120.2",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-120.2.html",
      excerpt:
        "Basic federal tax: Line 121 minus line 125 [line 125 being the total of line 35000 non-refundable credits, line 40425 dividend tax credit and line 40427 minimum tax carryover] (if negative, enter \"0\") [5006-R (2025) p. 7, line 126]",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Line 42900 proper: the pre-carryover figure less the s. 120.2 carryover
    // applied at line 40427.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule("ca.federal.basic_federal_tax_before_carryover"),
        right: rule("ca.federal.minimum_tax_carryover"),
      },
    },
  },
  {
    id: "ca.federal.amt_adjusted_taxable_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Adjusted taxable income for minimum tax (T691 Part 1, line 93)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 127.52(1)",
      section: "s. 127.52(1)(d), (f), (j)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-127.52.html",
      excerpt:
        "an individual's adjusted taxable income for a taxation year is the amount that would be the individual's taxable income for the year … if it were computed on the assumption that … (d) … (i) the references to the fraction applicable to the individual for the year in each of paragraphs 38(a) and (b) and section 41 were read as a reference to “1/1” … (f) subsection 82(1) were read without reference to paragraph 82(1)(b) … (j) in computing the individual's income for the year, the individual deducted 1/2 of the amount deducted for the year under (i) paragraphs 8(1)(c) to (e), (g) to (l.2) and (p) to (t) … (iii) paragraphs 60(e), (e.1) and (g), (iv) subsections 62(1) and (2), (v) subsections 63(1) and (2.2), and (vi) section 64",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [
        rule("ca.federal.taxable_income"),

        // s. 127.52(1)(d)(i) — s. 38(a)'s "½" is read as "1/1". Expressed as
        // the difference between the whole gain and the half already in
        // taxable income, so it stays exact whatever rounding s. 38(a) applied.
        {
          kind: "sub",
          left: fact("capitalGains"),
          right: rule("ca.federal.taxable_capital_gains"),
        },

        // s. 127.52(1)(j) — half of each restricted deduction comes back.
        // RRSP (s. 146(5)) is NOT in para. (j)'s list and stays fully deducted.
        half(rule("ca.federal.union_and_professional_dues")),
        half(rule("ca.federal.child_care_expenses")),
        half(rule("ca.federal.cpp_self_employment_deduction")),

        // s. 127.52(1)(f) — s. 82(1) read without para. (b) removes the
        // gross-up. Taking (grossed-up − actual) is the statute's own
        // subtraction and is EXACT; T691 lines 84-85 reach the same place with
        // rounded percentages (13.0435% and 27.5362%, being 0.15/1.15 and
        // 0.38/1.38), which is the form's arithmetic convenience, not the law.
        {
          kind: "sub",
          left: fact("eligibleDividends"),
          right: rule("ca.federal.taxable_eligible_dividends"),
        },
        {
          kind: "sub",
          left: fact("nonEligibleDividends"),
          right: rule("ca.federal.taxable_non_eligible_dividends"),
        },
      ],
    },
  },

  {
    id: "ca.federal.amt_basic_minimum_tax_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Basic minimum tax credit (T691 Part 1, line 102)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 127.531",
      section: "s. 127.531",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-127.531.html",
      excerpt:
        "An individual's basic minimum tax credit for a taxation year is the total of all amounts each of which is (a) 1/2 of an amount deducted under any of subsections 118(1), (2), (3) and (10), sections 118.01 to 118.07, subsections 118.3(1), (2) and (3) and sections 118.5 to 118.9 in computing the individual's tax payable for the year under this Part; (b) 1/2 of the amount that was claimed under section 118.2 …; (c) 4/5 of the amount that was claimed under section 118.1 …; and (d) an amount deducted under section 119 or subsection 127(1) …",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Paras. (a) and (b) both give 1/2 — (a) for the s. 118 family and (b) for
    // medical under s. 118.2 — so the whole of line 33800 halves together.
    // Para. (c) gives 4/5 for gifts, matching T691 line 99's 80%.
    //
    // The TOP-UP TAX CREDIT (line 34990, new for 2025) is NOT here. s. 127.531
    // does not list it, and T691 line 98 draws on line 33800 specifically
    // rather than line 35000, which excludes it. Read from the form rather
    // than inferred: line 34990 sits between 34900 and 35000 on the return, so
    // an inattentive reading of "net non-refundable tax credits" would sweep it
    // in. Excluding it is the less generous reading and is what CRA prints.
    //
    // Para. (d) — the s. 119 former-resident credit and the s. 127(1) logging
    // tax credit — has no fact and is nil.
    formula: {
      kind: "add",
      args: [
        half(rule("ca.federal.non_refundable_credits")),
        {
          kind: "mulRate",
          base: rule("ca.federal.donations_credit"),
          rate: { num: "4", den: "5" },
          round: "half-up",
        },
      ],
    },
  },

  {
    id: "ca.federal.amt_minimum_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Minimum amount (T691 Part 1, line 103)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 127.51",
      section: "s. 127.51",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-127.51.html",
      excerpt:
        "An individual's minimum amount for a taxation year is the amount determined by the formula A(B - C) - D where A is 20.5%; B is the individual's adjusted taxable income for the year determined under section 127.52; C is (a) the first dollar amount for the year referred to in paragraph 117(2)(d), in the case of an individual (other than a trust) or a qualified disability trust (as defined in subsection 122(3)); and (b) nil, in any other case; and D is the individual's basic minimum tax credit for the year determined under section 127.531.",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // Element C. NOT an independent constant — see the file header. This is
      // the s. 117(2)(d) first dollar amount, identical to the fourth bracket
      // threshold in rules/tax-brackets.ts. T691 line 94 confirms it.
      exemption: { value: "17788200", type: "money" },
    },
    // Element A, 20.5%, is the literal in the mulRate below rather than a
    // parameter: `mulRate` takes a RateLit, and RuleParameter carries only
    // money/int/bool/enum, so a rate cannot be a named parameter here.
    // Both floors are on the form: line 95 enters "0" if adjusted taxable
    // income is under the exemption ("If line 95 is '0', you are not subject
    // to alternative minimum tax"), and line 103 floors again after credits.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "mulRate",
          base: {
            kind: "max0",
            arg: {
              kind: "sub",
              left: rule("ca.federal.amt_adjusted_taxable_income"),
              right: { kind: "param", name: "exemption" },
            },
          },
          rate: { num: "41", den: "200" },
          round: "half-up",
        },
        right: rule("ca.federal.amt_basic_minimum_tax_credit"),
      },
    },
  },

  {
    id: "ca.federal.amt_additional_tax",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Additional tax under alternative minimum tax (T691 Part 5, line 11)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 127.5; CRA form T691 (2025) Part 5",
      section: "s. 127.5",
      url: ITA,
      excerpt:
        "Notwithstanding any other provision of this Act but subject to subsection 120.4(3) and section 127.55, where the amount that, but for section 120, would be determined under Division E to be an individual's tax payable for a taxation year is less than the amount determined under paragraph (a) in respect of the individual for the year, the individual's tax payable under this Part for the year is the total of (a) the amount, if any, by which (i) the individual's minimum amount for the year determined under section 127.51 exceeds (ii) the individual's special foreign tax credit determined under section 127.54 for the year, and (b) the amount, if any, required by section 120 to be added to the individual's tax otherwise payable under this Part for the year.",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // s. 127.5 REPLACES the ordinary computation rather than adding to it. The
    // amount by which it does so is what line 42000 needs, so this rule states
    // the excess: nil unless the minimum amount exceeds regular tax, which is
    // the whole of the "AMT is a floor" behaviour in one expression.
    //
    // T691 Part 5 measures against Part 3 line 15 (regular NET federal tax,
    // after the political, investment and labour-sponsored credits) while Part
    // 6 line 5 measures against Part 2 line 7 (basic federal tax, before them).
    // Those three credits have no fact here, so both readings give basic
    // federal tax and the asymmetry cannot bite. Recorded because it WILL bite
    // once any of the three is modelled.
    //
    // The special foreign tax credit (s. 127.54) is nil — no fact.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule("ca.federal.amt_minimum_amount"),
        right: rule("ca.federal.basic_federal_tax"),
      },
    },
  },

  {
    id: "ca.federal.tax_otherwise_payable",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Tax otherwise payable — the Quebec abatement base (s. 120(4); T691 Part 6, line 7)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 120(4); CRA form T691 (2025) Part 6, footnote 14",
      section: "s. 120(4)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-120.html",
      excerpt:
        "tax otherwise payable under this Part by an individual for a taxation year means the total of (a) the greater of (i) the individual's minimum amount for the year determined under section 127.51, and (ii) the amount that, but for this section, would be the individual's tax payable under this Part for the year if this Part were read without reference to (A) subsection 117(2.1), section 119, subsection 120.4(2) and sections 126, 127, 127.4 and 127.41 …",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // This is the rule the Quebec abatement was waiting on. s. 120(2) computes
    // the abatement as a proportion of "tax otherwise payable", and s. 120(4)
    // defines that as the GREATER of the s. 127.51 minimum amount and regular
    // tax — so the abatement could not be computed until AMT could be.
    //
    // CRA states the same thing operationally at T691 Part 6 footnote 14: "Use
    // the amount on line 7 as your basic federal tax (instead of line 42900 of
    // your return) when you calculate any refundable Quebec or Yukon First
    // Nations abatement." Part 6 line 7 is precisely this maximum.
    //
    // Para. (b) of the definition applies only to a "specified individual" and
    // concerns split income under s. 120.4 (Form T1206). No fact expresses
    // split income, so it is nil.
    //
    // The para. (a)(ii) exclusions (ss. 119, 126, 127, 127.4, 127.41 and
    // s. 117(2.1)) are all unmodelled and nil, so regular tax as computed here
    // already satisfies "read without reference to" them.
    formula: {
      kind: "max",
      args: [rule("ca.federal.basic_federal_tax"), rule("ca.federal.amt_minimum_amount")],
    },
  },
];
