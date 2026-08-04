/**
 * Refundable credits on the T1, other than the Canada Workers Benefit and the
 * Quebec abatement, which have their own files.
 *
 * These are enumerated from CRA form 5006-R (2025) Step 6, so the list is the
 * return's own rather than a recollection of it.
 *
 * THE TRAINING CREDIT INTERACTION IS MODELLED as of 2026-08-03.
 * s. 118.5(1.2) reduces the tuition credit by the appropriate percentage times
 * the amount deemed paid under s. 122.91(1), so `ca.federal.tuition_amount`
 * now subtracts this credit before the ladder multiplies. It was the only
 * approximation in this corpus that erred toward too LITTLE tax.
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
  {
    id: "ca.federal.canada_training_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada training credit (line 45350)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.91",
      section: "s. 122.91(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.91.html",
      excerpt:
        "An individual who is resident in Canada throughout a taxation year, files a return of income for the taxation year and makes a claim under this subsection is deemed to have paid, at the end of the taxation year, on account of tax payable under this Part for the taxation year, an amount claimed by the individual that does not exceed the lesser of (a) the training amount limit of the individual for the taxation year, and (b) 50% of the amount that would be deductible under paragraph 118.5(1)(a) or (d) in computing the individual's tax payable…",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The LIMIT is a running balance CRA maintains — $250 accrues each year on
    // meeting age and income conditions, less credits already claimed — and it
    // is reported on the notice of assessment. One tax year cannot reconstruct
    // it, so it is attested. The 50%-of-tuition cap is enforced here.
    //
    // Claiming the credit also REDUCES the tuition available for the s. 118.5
    // non-refundable credit. That interaction is not modelled: `tuitionFees`
    // feeds the s. 118.5 amount at its full value, so a filer claiming both
    // would be over-credited. Recorded in the file header.
    formula: {
      kind: "min",
      args: [
        fact("trainingAmountLimit"),
        {
          kind: "mulRate",
          base: fact("tuitionFees"),
          rate: { num: "1", den: "2" },
          round: "half-up",
        },
      ],
    },
  },
  {
    id: "ca.federal.educator_school_supply_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Eligible educator school supply tax credit (line 46900)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.9",
      section: "s. 122.9(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.9.html",
      excerpt:
        "…deemed to have paid, at the end of the year, on account of tax payable under this Part for the year, an amount equal to 25% of the least of (a) $1,000; (b) the total of all amounts each of which is an eligible supplies expense of the eligible educator for the year; and (c) if the eligible educator fails to provide the certificate referred to in subsection (3) in respect of the year, as and when requested by the Minister, nil.",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    parameters: {
      // $1,000 on the face of s. 122.9(2)(a). NOT indexed — it is absent from
      // the s. 117.1(2) list and CRA's return prints it unchanged.
      supplyCap: { value: c(1000), type: "money" },
    },
    // 25% of the LEAST of the cap and the expense, so spending beyond $1,000
    // buys nothing. Limb (c) — nil where the employer certificate is not
    // produced on request — is an administrative condition the corpus cannot
    // observe and is treated as satisfied, which the fact description states.
    formula: {
      kind: "mulRate",
      base: {
        kind: "min",
        args: [{ kind: "param", name: "supplyCap" }, fact("eligibleEducatorSupplies")],
      },
      rate: { num: "25", den: "100" },
      round: "half-up",
    },
  },
  {
    id: "ca.federal.mhrtc",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Multigenerational home renovation tax credit (line 45355)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.92",
      section: "s. 122.92(3)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.92.html",
      excerpt:
        "…deemed to have paid, at the end of the taxation year, on account of tax payable under this Part for the taxation year, an amount equal to the amount determined by the formula A × B where A is the appropriate percentage for the taxation year; and B is the least of (a) $50,000, (b) the total of all amounts, each of which is a qualifying expenditure of the individual in respect of a qualifying renovation that ended in the taxation year…",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      expenditureCap: { value: c(50000), type: "money" },
    },
    // A is the APPROPRIATE PERCENTAGE — so this credit inherits the TY2025
    // blended 14.5%, exactly as the s. 118 family does, and not the 15% a
    // reader of the pre-Bill-C-4 statute would expect. That is the same trap
    // the non-refundable credits carry, in a refundable credit.
    formula: {
      kind: "mulRate",
      base: {
        kind: "min",
        args: [{ kind: "param", name: "expenditureCap" }, fact("mhrtcQualifyingExpenditure")],
      },
      rate: { num: "145", den: "1000" },
      round: "half-up",
    },
  },
  {
    id: "ca.federal.cpp_overpayment",
    version: 1,
    jurisdiction: "ca.federal",
    title: "CPP or QPP overpayment (line 44800)",
    citation: {
      source: "Canada Pension Plan, R.S.C. 1985, c. C-8, s. 38(1); CRA form 5006-R (2025) Step 6",
      section: "CPP s. 38(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/C-8/section-38.html",
      excerpt:
        "CPP or QPP overpayment [T1 line 44800 — the excess of employee contributions withheld over the maximum required for the year]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // Maximum EMPLOYEE contribution for 2025: 0.0595 x $67,800 = $4,034.10,
      // from T4127 Table 8.24, pinned in docs/parameters/cpp-ei-t4127.json.
      maxEmployeeContribution: { value: "403410", type: "money" },
    },
    // Over-withholding happens when someone works for more than one employer:
    // each applies the basic exemption and the ceiling independently, so the
    // combined total can exceed the annual maximum. The excess is refunded.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: fact("cppContributionsPaid"),
        right: { kind: "param", name: "maxEmployeeContribution" },
      },
    },
  },
  {
    id: "ca.federal.ei_overpayment",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Employment Insurance overpayment (line 45000)",
    citation: {
      source: "Employment Insurance Act, S.C. 1996, c. 23, s. 96; CRA form 5006-R (2025) Step 6",
      section: "EI Act s. 96",
      url: "https://laws-lois.justice.gc.ca/eng/acts/E-5.6/section-96.html",
      excerpt:
        "Employment insurance (EI) overpayment [T1 line 45000 — the excess of premiums withheld over the maximum for the year]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // Maximum employee premium for 2025: 0.0164 x $65,700 = $1,077.48, from
      // T4127 Table 8.28.
      maxEmployeePremium: { value: "107748", type: "money" },
    },
    // Same multiple-employer mechanism as the CPP overpayment above.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: fact("eiPremiumsPaid"),
        right: { kind: "param", name: "maxEmployeePremium" },
      },
    },
  },
  {
    id: "ca.federal.total_refundable_credits",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Total refundable credits on the return (toward line 48200)",
    citation: {
      source: "CRA form 5006-R (2025) Step 6, lines 44000-47900",
      section: "T1 Step 6",
      url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package.html",
      excerpt:
        "Total credits: Add lines 150 to 165. [5006-R (2025) p. 8, line 48200 — the total subtracted from line 43500 to give a refund or balance owing]",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Line 48200 also includes line 43700, income tax deducted at source. That
    // is deliberately NOT here: this rule totals the CREDITS, and withholding
    // is not a credit. Jason's instruction is that tax payable and the refund
    // are computed only when asked for with withholding supplied, so the two
    // stay separate and this rule is answerable without it.
    //
    // The Canada Carbon Rebate is absent because it REFUSES — including it
    // would make this whole total refuse for every filer, which would be the
    // refusal spreading rather than being contained.
    formula: {
      kind: "add",
      args: [
        rule("ca.federal.quebec_abatement"),
        rule("ca.federal.cpp_overpayment"),
        rule("ca.federal.ei_overpayment"),
        rule("ca.federal.refundable_medical_expense_supplement"),
        rule("ca.federal.cwb"),
        rule("ca.federal.canada_training_credit"),
        rule("ca.federal.mhrtc"),
        rule("ca.federal.educator_school_supply_credit"),
        fact("investmentTaxCreditRefund"),
        fact("partXII2TaxCredit"),
        fact("employeeGstHstRebate"),
        fact("journalismLabourTaxCredit"),
        fact("fuelChargeProceedsToFarmers"),
        fact("taxPaidByInstalments"),
      ],
    },
  },
];
