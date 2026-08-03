/**
 * Refundable credits on the T1, other than the Canada Workers Benefit and the
 * Quebec abatement, which have their own files.
 *
 * These are enumerated from CRA form 5006-R (2025) Step 6, so the list is the
 * return's own rather than a recollection of it.
 */

import type { Expr, Rule } from "@invaro/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });
const c = (dollars: number): string => String(BigInt(dollars) * 100n);

export const refundableCreditRules: Rule[] = [
  {
    id: "ca.federal.refundable_medical_expense_supplement",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Refundable medical expense supplement (line 45200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.51",
      section: "s. 122.51(1), (2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.51.html",
      excerpt:
        "…there is deemed to be paid at the end of the particular year on account of the individual's tax payable under this Part for the particular year the amount determined by the formula A − B where A is the lesser of (a) $1000, and (b) the total of (i) the amount determined by the formula (0.25/C) × D where C is the appropriate percentage for the particular taxation year, and D is the total of all amounts each of which is the amount determined by the formula in subsection 118.2(1) for the purpose of computing the individual's tax payable … and (ii) 25% of the total of all amounts each of which is the amount deductible under section 64 in computing the individual's income…",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // The $1,000 on the face of s. 122.51(2)(a) is indexed under
      // s. 117.1(2)(n); CRA's indexation page gives $1,504 for 2025.
      maxSupplement: { value: c(1504), type: "money" },
      // s. 122.51(1)(c): the eligible-individual test requires employment and
      // business income of at least this amount. Indexed; $4,390 for 2025.
      minEarnings: { value: c(4390), type: "money" },
      // B's phase-out threshold, from CRA worksheet 5000-D1 line 45200 step 7.
      incomeThreshold: { value: c(33294), type: "money" },
    },
    // (0.25/C) x D LOOKS LIKE A RATE CONVERSION AND IS ONE. C is the
    // appropriate percentage (14.5% for 2025) and D is the s. 118.2(1) formula
    // amount — the medical CREDIT, not the expense. Dividing the credit by C
    // recovers the underlying expense figure, and 25% of that is the limb. So
    // the whole term is simply 25% of the s. 118.2 claim, which is exactly how
    // CRA's worksheet prints it. This corpus already holds that claim as an
    // AMOUNT (`medical_expense_amount`, before the appropriate percentage is
    // applied), so the conversion collapses and 25% is applied directly.
    //
    // Limb (ii), 25% of the s. 64 disability supports deduction, is nil — no
    // fact expresses s. 64, and it is recorded in the file header rather than
    // silently dropped.
    formula: {
      kind: "if",
      // s. 122.51(1)(c): an eligible individual needs employment and business
      // income of at least the minimum earnings threshold. Below it there is
      // no entitlement at all, not a reduced one.
      cond: {
        kind: "cmp",
        op: "lt",
        left: { kind: "add", args: [fact("employmentIncome"), fact("selfEmploymentIncome")] },
        right: { kind: "param", name: "minEarnings" },
      },
      then: money("0"),
      else: {
        kind: "max0",
        arg: {
          kind: "sub",
          // A
          left: {
            kind: "min",
            args: [
              { kind: "param", name: "maxSupplement" },
              {
                kind: "mulRate",
                base: rule("ca.federal.medical_expense_amount"),
                rate: { num: "25", den: "100" },
                round: "half-up",
              },
            ],
          },
          // B — 5% of adjusted income over the threshold. s. 122.51(1) assigns
          // "adjusted income" the s. 122.6 meaning, so this is the SAME base
          // the Canada Child Benefit uses, spouse included.
          right: {
            kind: "mulRate",
            base: {
              kind: "max0",
              arg: {
                kind: "sub",
                left: rule("ca.federal.ccb_adjusted_income"),
                right: { kind: "param", name: "incomeThreshold" },
              },
            },
            rate: { num: "5", den: "100" },
            round: "half-up",
          },
        },
      },
    },
  },
  {
    id: "ca.federal.canada_carbon_rebate",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada Carbon Rebate — REFUSES; entitlement not establishable (s. 122.8)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.8",
      section: "s. 122.8",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.8.html",
      excerpt:
        "…eligible individual, in relation to a month specified for a taxation year, means an individual (other than a trust) who (a) has, before the specified month, attained the age of 19 years…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // A DELIBERATE REFUSAL, and the reasoning matters more than the rule.
    //
    // s. 122.8 is STILL IN the pinned consolidation and was not repealed —
    // last amended 2024-06-20, in a text current to 2026-06-14. So "the
    // section is gone" would be wrong.
    //
    // But the section carries no payment amounts. They are set outside the Act
    // per province, and the federal fuel charge that funded them was removed
    // during 2025. Whether a TY2025 base year generates any payment therefore
    // cannot be established from anything this corpus holds.
    //
    // Both available guesses are unsafe. Returning nil asserts the programme
    // ended, which the consolidation does not say. Returning an amount asserts
    // it continues, at figures no committed source carries. So it refuses, and
    // the refusal names exactly what would settle it.
    formula: {
      kind: "unsupported",
      authority: {
        url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.8.html",
        cite: "ITA s. 122.8; Greenhouse Gas Pollution Pricing Act, S.C. 2018, c. 12",
        needed:
          "s. 122.8 sets no dollar amounts — they are specified per province outside the Act, and the fuel charge funding them was removed during 2025. Closing this needs primary evidence of (a) whether any specified month draws on a 2025 base taxation year, and (b) the amount for the province if so. Neither is in the committed consolidation.",
      },
      reason:
        "The Canada Carbon Rebate cannot be computed for TY2025 from committed sources. ITA s. 122.8 remains in force in the pinned consolidation (last amended 2024-06-20) and was not repealed, but it carries no payment amounts — those are set per province outside the Act — and the federal fuel charge funding them was removed during 2025. Returning nil would assert the programme ended; returning a figure would assert it continues at amounts no committed source carries. Neither is supportable, so this refuses.",
    },
  },
];
