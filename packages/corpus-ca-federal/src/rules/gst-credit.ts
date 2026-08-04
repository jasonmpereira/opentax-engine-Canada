/**
 * GST/HST credit — ITA s. 122.5. Paid quarterly, outside the return.
 *
 * ── WHICH SUBSECTION APPLIES, AND WHY IT IS NOT s. 122.5(3) ──
 * The ordinary credit lives in s. 122.5(3). It is NOT what a TY2025 return
 * produces. s. 122.5(3.005), added by 2026, c. 1, s. 3 (in force 2026-02-12),
 * deems a larger amount for twenty specified months, and s. 122.5(4.6) then
 * deems the s. 122.5(3) amount to be NIL for exactly those months. So (3.005)
 * REPLACES (3) rather than topping it up — unlike ss. (3.002) to (3.004),
 * which each subtract a C term for the s. (3) amount. (3.005) has no C.
 *
 * ── "CANADA GROCERIES AND ESSENTIALS BENEFIT" IS NOT A STATUTORY TERM ──
 * CRA's indexation page describes the credit being "increased by 25% for five
 * years starting in July 2026" under that name. The word "groceries" appears
 * ZERO times in the pinned consolidation. s. 122.5(3.005)'s marginal note is
 * the neutral "Additional deemed payment — July 2026 to April 2031". The name
 * is a program label with no statutory footing, so this rule cites the
 * subsection. The 25% is arithmetically consistent — 445/1.25 = 356 and
 * 234/1.25 = 187.2 — but that is inference from the figures, not text.
 *
 * ── THE AMOUNTS ARE NOT INDEXED YET, AND THAT IS WHY THIS IS BUILDABLE ──
 * s. 117.1(2)(m.1) indexes "each of the amounts expressed in dollars in
 * subsection 122.5(3.005)" only "for a taxation year that begins after 2026".
 * Every figure below is therefore LITERAL in the committed consolidation for
 * base taxation years 2025 and 2026 — no CRA parameter document is needed, and
 * none exists. First indexation applies to base TY2027, i.e. payments from
 * July 2028.
 *
 * ── WHICH PAYMENTS A TY2025 RETURN DRIVES ──
 * s. 122.5(4.5) lists the twenty specified months and says that where the
 * month is July or October the base is the immediately preceding taxation
 * year, and where it is January or April the second preceding. A TY2025 return
 * therefore drives exactly four payments — July 2026, October 2026, January
 * 2027 and April 2027 — and the amount is IDENTICAL across all four, because
 * (3.005) does not vary by month. That is why this rule needs no benefit-month
 * fact: `asOf` stays the tax year, as Jason settled, and the quarterly figure
 * is well defined without one.
 *
 * ── APPROXIMATION, STATED ──
 * "Adjusted income" (s. 122.5(1)) is the individual's income plus the
 * qualified relation's, each computed without paras. 56(1)(q.1), 56(6), the
 * s. 79 and s. 40(3.21) gains, and without deductions under paras. 20(1)(ww)
 * or 60(y)/(z). None of those is modelled and no fact expresses any of them,
 * so net income (line 23600) is an exact proxy on every return this corpus can
 * express — the same position rules/cwb.ts takes for its own adjusted income.
 *
 * NOTE the adjustment list does NOT exclude para. 60(w), so the OAS recovery
 * tax deduction DOES reduce adjusted income here. That falls out correctly
 * from reading net income rather than line 23400.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });
const c = (dollars: number): string => String(BigInt(dollars) * 100n);

const CITE = {
  source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.5",
  section: "s. 122.5(3.005)",
  url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.5.html",
};

const HAS_RELATION: Expr = fact("hasGstcQualifiedRelation");
const HAS_DEPENDANT: Expr = {
  kind: "cmp",
  op: "gt",
  left: fact("numGstcQualifiedDependants"),
  right: { kind: "int", value: "0" },
};

export const gstCreditRules: Rule[] = [
  {
    id: "ca.federal.gstc_adjusted_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Adjusted income for the GST/HST credit (s. 122.5(1))",
    citation: {
      ...CITE,
      section: "s. 122.5(1)",
      excerpt:
        "adjusted income, of an individual for a taxation year in relation to a month specified for the taxation year, means the total of the individual's income for the taxation year and the income for the taxation year of the individual's qualified relation, if any, in relation to the specified month, both calculated as if in computing that income no amount were (a) included (i) under paragraph 56(1)(q.1) or subsection 56(6), (ii) in respect of any gain from a disposition of property to which section 79 applies, or (iii) in respect of a gain described in subsection 40(3.21); or (b) deductible under paragraph 20(1)(ww) or 60(y) or (z).",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The spouse's income is added only where there IS a qualified relation —
    // which is tested at the beginning of the specified month, not at year end.
    formula: {
      kind: "add",
      args: [
        rule("ca.federal.adjusted_income_for_benefits"),
        {
          kind: "if",
          cond: HAS_RELATION,
          then: fact("spouseNetIncome"),
          else: money("0"),
        },
      ],
    },
  },
  {
    id: "ca.federal.gst_credit_annual",
    version: 1,
    jurisdiction: "ca.federal",
    title: "GST/HST credit, annual entitlement (s. 122.5(3.005) A − B)",
    citation: {
      ...CITE,
      excerpt:
        "An eligible individual in relation to a month specified for a taxation year who files a return of income for the taxation year is deemed to have paid during the specified month on account of their tax payable under this Part for the taxation year an amount equal to 1/4 of the amount, if any, determined by the formula A − B where A is the total of (a) $445, (b) $445 for the qualified relation, if any, of the individual in relation to the specified month, (c) if the individual has no qualified relation … and is entitled to deduct an amount for the taxation year under subsection 118(1) because of paragraph (b) of the description of B in that subsection in respect of a qualified dependant …, $445, (d) $234 times the number of qualified dependants … other than a qualified dependant in respect of whom an amount is included under paragraph (c) …, (e) if the individual has no qualified relation and has one or more qualified dependants …, $234, and (f) if the individual has no qualified relation and no qualified dependant …, the lesser of $234 and 2% of the amount, if any, by which the individual's income for the taxation year exceeds $11,564; and B is 5% of the amount, if any, by which the individual's adjusted income for the taxation year in relation to the specified month exceeds $46,432.",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      base: { value: c(445), type: "money" }, // paras. (a), (b), (c)
      perDependant: { value: c(234), type: "money" }, // paras. (d), (e), (f)
      singleSupplementFloor: { value: c(11564), type: "money" }, // para. (f)
      phaseOutThreshold: { value: c(46432), type: "money" }, // B
    },
    // A CAUTION ON $46,432: it is also the TY2026 age-amount threshold in
    // indexation-2025-2026.json. They coincide in 2026 and differ by a dollar
    // in 2025 (the GSTC figure here is statutory; the age amount is $45,522).
    // Never reuse one for the other.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        // ── A ──────────────────────────────────────────────────────────────
        left: {
          kind: "add",
          args: [
            // (a) the individual
            { kind: "param", name: "base" },
            // (b) the qualified relation
            {
              kind: "if",
              cond: HAS_RELATION,
              then: { kind: "param", name: "base" },
              else: money("0"),
            },
            // (c) a single filer claiming the s. 118(1)(b) eligible-dependant
            //     credit gets a THIRD $445, standing in for the missing
            //     relation. (d) then excludes that child from the $234 count.
            // (d) $234 for each other qualified dependant.
            // (e) a further $234 where there is no relation but at least one
            //     dependant.
            {
              kind: "if",
              cond: HAS_RELATION,
              // With a relation: (c) and (e) do not apply, so every dependant
              // counts at $234 under (d).
              then: {
                kind: "mulInt",
                base: { kind: "param", name: "perDependant" },
                count: fact("numGstcQualifiedDependants"),
              },
              else: {
                kind: "if",
                cond: HAS_DEPENDANT,
                // No relation, at least one dependant: $445 under (c) for the
                // first, $234 each for the rest under (d), plus $234 under (e).
                then: {
                  kind: "add",
                  args: [
                    { kind: "param", name: "base" },
                    {
                      kind: "mulInt",
                      base: { kind: "param", name: "perDependant" },
                      count: {
                        kind: "sub",
                        left: fact("numGstcQualifiedDependants"),
                        right: { kind: "int", value: "1" },
                      },
                    },
                    { kind: "param", name: "perDependant" },
                  ],
                },
                // (f) No relation and no dependant: the lesser of $234 and 2%
                //     of income over $11,564. Note this limb reads INCOME, not
                //     adjusted income — the statute distinguishes them here.
                else: {
                  kind: "min",
                  args: [
                    { kind: "param", name: "perDependant" },
                    {
                      kind: "mulRate",
                      base: {
                        kind: "max0",
                        arg: {
                          kind: "sub",
                          left: rule("ca.federal.adjusted_income_for_benefits"),
                          right: { kind: "param", name: "singleSupplementFloor" },
                        },
                      },
                      rate: { num: "2", den: "100" },
                      round: "half-up",
                    },
                  ],
                },
              },
            },
          ],
        },
        // ── B ── 5% of adjusted income over $46,432 ────────────────────────
        right: {
          kind: "mulRate",
          base: {
            kind: "max0",
            arg: {
              kind: "sub",
              left: rule("ca.federal.gstc_adjusted_income"),
              right: { kind: "param", name: "phaseOutThreshold" },
            },
          },
          rate: { num: "5", den: "100" },
          round: "half-up",
        },
      },
    },
  },
  {
    id: "ca.federal.gst_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "GST/HST credit, quarterly payment (s. 122.5(3.005), (3.06))",
    citation: {
      ...CITE,
      excerpt:
        "…deemed to have paid during the specified month … an amount equal to 1/4 of the amount, if any, determined by the formula A − B … (3.06) Notwithstanding subsection (3.005), if an eligible individual is a shared-custody parent … the amount deemed by subsection (3.005) to have been paid during the specified month is equal to the amount determined by the formula 0.5 × (A + B)…",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // ONE quarterly payment. A TY2025 return drives four of them — July 2026,
    // October 2026, January 2027, April 2027 (s. 122.5(4.5)) — all equal.
    //
    // s. 122.5(3.06) halves the entitlement for a shared-custody parent. Its
    // formula reads 0.5 x (A + B) where A and B are the amounts that would be
    // determined for this individual and for the other parent respectively;
    // where both are computed on the same facts that is simply half.
    formula: {
      kind: "if",
      cond: fact("isSharedCustodyParent"),
      then: {
        kind: "mulRate",
        base: rule("ca.federal.gst_credit_annual"),
        rate: { num: "1", den: "8" },
        round: "half-up",
      },
      else: {
        kind: "mulRate",
        base: rule("ca.federal.gst_credit_annual"),
        rate: { num: "1", den: "4" },
        round: "half-up",
      },
    },
  },
];
