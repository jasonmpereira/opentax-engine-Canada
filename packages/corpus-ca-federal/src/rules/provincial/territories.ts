/**
 * The three territories — Northwest Territories (NT428, 5012-C), Nunavut
 * (NU428, 5014-C) and Yukon (YT428, 5011-C), all at T1 line 42800.
 *
 * They share a shape: no surtax, no health premium, no low-income tax
 * reduction. What they have instead are very large basic personal amounts
 * against very low bottom rates — Nunavut taxes the first $54,707 at 4%, the
 * lowest rate in Canada, and gives a $19,274 basic amount and a $12,303 age
 * amount against it.
 *
 * YUKON IS DIFFERENT FROM EVERY OTHER JURISDICTION IN THIS CORPUS. Its Part B
 * does not state its own amounts at all — each line reads "amount from line
 * 30000 of your return", "line 30100", "line 30300", "line 31400", subject to
 * a maximum. Yukon therefore INHERITS the federal amounts, including the
 * s. 118(1.1) basic-personal-amount phase-out and the s. 118(2) age phase-out,
 * rather than running its own. It is the only province or territory that
 * cannot use the shared Part B builder, which takes flat dollar figures.
 *
 * Nunavut also carries a flat $722 credit for volunteer firefighters and
 * search and rescue volunteers, claimed in Part C against tax rather than as
 * a Part B amount.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";
import { c, excess, hasSpouse, partB, partCCredits, taxOnSplitIncome } from "./part-b.js";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });

const NT428 = {
  source: "Income Tax Act, R.S.N.W.T. 1988, c. I-1; CRA form NT428 (5012-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/northwest-territories.html",
};
const NU428 = {
  source: "Nunavut Income Tax Act, S.Nu. 2001, c. 15; CRA form NU428 (5014-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/nunavut.html",
};
const YT428 = {
  source: "Income Tax Act, R.S.Y. 2002, c. 118; CRA form YT428 (5011-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/yukon.html",
};

export const territoryRules: Rule[] = [
  // ── Northwest Territories ────────────────────────────────────────────────
  {
    id: "ca.nt.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.nt",
    title: "Northwest Territories tax on taxable income (NT428 Part A)",
    citation: { ...NT428, section: "NWT Income Tax Act s. 2.1", excerpt: "Northwest Territories tax on taxable income [NT428 Part A — 5.9%, 8.6%, 12.2% and 14.05%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "59", den: "1000" } },
        { threshold: c(51964), rate: { num: "86", den: "1000" } },
        { threshold: c(103930), rate: { num: "122", den: "1000" } },
        { threshold: c(168967), rate: { num: "1405", den: "10000" } },
      ],
    },
  },
  {
    id: "ca.nt.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.nt",
    title: "Northwest Territories non-refundable tax credits (NT428 Part B, line 61500)",
    citation: { ...NT428, section: "NWT Income Tax Act s. 2.2", excerpt: "Northwest Territories non-refundable tax credits [NT428 Part B — amounts multiplied by the 5.9% rate at line 46; donations at 5.9% and 14.05%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: partB({
      basicPersonal: 17842,
      ageMax: 8727,
      ageThreshold: 45522,
      spouseBase: 17842,
      pensionMax: 1000,
      disability: 14469,
      disabilitySupplement: 5914,
      disabilityCareThreshold: 3464,
      medicalCeiling: 2834,
      creditRate: { num: "59", den: "1000" },
      donationTopRate: { num: "1405", den: "10000" },
    }),
  },
  {
    id: "ca.nt.provincial_tax",
    version: 1,
    jurisdiction: "ca.nt",
    title: "Northwest Territories tax (NT428, T1 line 42800)",
    citation: { ...NT428, section: "NWT Income Tax Act s. 2.1", excerpt: "Northwest Territories tax. Enter this amount on line 42800 of your return. [NT428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // NWT dividend tax credit: 11.5% eligible, 6% non-eligible.
    // The political contribution and provincial foreign tax credits are
    // ATTESTED through partCCredits; the minimum tax carryover is COMPUTED at
    // 45%.
    //
    // Still not modelled: the NWT cost of living tax credit.
    formula: excess({
        kind: "add",
        // Line 61510 joins tax on taxable income BEFORE the credits come off,
        // which is how eleven of the twelve forms order it.
        args: [rule("ca.nt.tax_on_taxable_income"), taxOnSplitIncome({ num: "281", den: "2000" })],
      }, {
      kind: "add",
      args: [
        rule("ca.nt.non_refundable_credits"),
        { kind: "mulRate", base: rule("ca.federal.taxable_eligible_dividends"), rate: { num: "115", den: "1000" }, round: "half-up" },
        { kind: "mulRate", base: rule("ca.federal.taxable_non_eligible_dividends"), rate: { num: "6", den: "100" }, round: "half-up" },
        // Part C: the minimum tax carryover at this jurisdiction's own
        // percentage of federal line 40427, plus the attested political,
        // labour-sponsored and provincial foreign tax credits.
        partCCredits({ num: "45", den: "100" }),
      ],
    }),
  },

  // ── Nunavut ──────────────────────────────────────────────────────────────
  {
    id: "ca.nu.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.nu",
    title: "Nunavut tax on taxable income (NU428 Part A)",
    citation: { ...NU428, section: "Nunavut Income Tax Act s. 2", excerpt: "Nunavut tax on taxable income [NU428 Part A — 4%, 7%, 9% and 11.5%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "4", den: "100" } },
        { threshold: c(54707), rate: { num: "7", den: "100" } },
        { threshold: c(109413), rate: { num: "9", den: "100" } },
        { threshold: c(177881), rate: { num: "115", den: "1000" } },
      ],
    },
  },
  {
    id: "ca.nu.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.nu",
    title: "Nunavut non-refundable tax credits (NU428 Part B, line 61500)",
    citation: { ...NU428, section: "Nunavut Income Tax Act s. 3", excerpt: "Nunavut non-refundable tax credits [NU428 Part B — amounts multiplied by the 4% rate at line 47; donations at 4% and 11.5%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: partB({
      basicPersonal: 19274,
      ageMax: 12303,
      ageThreshold: 45522,
      spouseBase: 19274,
      pensionMax: 2000,
      disability: 16405,
      disabilitySupplement: 5914,
      disabilityCareThreshold: 3464,
      medicalCeiling: 2834,
      creditRate: { num: "4", den: "100" },
      donationTopRate: { num: "115", den: "1000" },
    }),
  },
  {
    id: "ca.nu.provincial_tax",
    version: 1,
    jurisdiction: "ca.nu",
    title: "Nunavut tax (NU428, T1 line 42800)",
    citation: { ...NU428, section: "Nunavut Income Tax Act s. 2", excerpt: "Tax credit for volunteer firefighters and search and rescue volunteers Claim $722 … Nunavut tax. Enter this amount on line 42800 of your return. [NU428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Nunavut dividend tax credit: 5.51% eligible, 2.61% non-eligible.
    //
    // The $722 volunteer firefighter and search-and-rescue credit is claimed
    // in PART C against tax, not as a Part B amount, so it is worth its full
    // face value rather than 4% of it.
    //
    // All three are now handled: the political contribution and provincial
    // foreign tax credits are ATTESTED through partCCredits, and the minimum
    // tax carryover is COMPUTED at Nunavut's 45%.
    formula: excess(
      excess({
        kind: "add",
        // Line 61510 joins tax on taxable income BEFORE the credits come
        // off, which is how eleven of the twelve forms order it.
        args: [rule("ca.nu.tax_on_taxable_income"), taxOnSplitIncome({ num: "23", den: "200" })],
      }, {
        kind: "add",
        args: [
          rule("ca.nu.non_refundable_credits"),
          { kind: "mulRate", base: rule("ca.federal.taxable_eligible_dividends"), rate: { num: "551", den: "10000" }, round: "half-up" },
          { kind: "mulRate", base: rule("ca.federal.taxable_non_eligible_dividends"), rate: { num: "261", den: "10000" }, round: "half-up" },
          // Part C: the minimum tax carryover at this jurisdiction's own
          // percentage of federal line 40427, plus the attested political,
          // labour-sponsored and provincial foreign tax credits.
          partCCredits({ num: "45", den: "100" }),
        ],
      }),
      // Same 200-hour test as the federal credit, and for the same reason the
      // hours of the two kinds are ADDED rather than tested separately.
      {
        kind: "if",
        cond: {
          kind: "cmp",
          op: "ge",
          left: { kind: "add", args: [fact("volunteerFirefighterHours"), fact("searchAndRescueVolunteerHours")] },
          right: { kind: "int", value: "200" },
        },
        then: money(c(722)),
        else: money("0"),
      },
    ),
  },

  // ── Yukon ────────────────────────────────────────────────────────────────
  {
    id: "ca.yt.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.yt",
    title: "Yukon tax on taxable income (YT428 Part A)",
    citation: { ...YT428, section: "Yukon Income Tax Act s. 4", excerpt: "Yukon tax on taxable income [YT428 Part A — 6.4%, 9%, 10.9%, 12.8% and 15%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "64", den: "1000" } },
        { threshold: c(57375), rate: { num: "9", den: "100" } },
        { threshold: c(114750), rate: { num: "109", den: "1000" } },
        { threshold: c(177882), rate: { num: "128", den: "1000" } },
        { threshold: c(500000), rate: { num: "15", den: "100" } },
      ],
    },
  },
  {
    id: "ca.yt.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.yt",
    title: "Yukon non-refundable tax credits (YT428 Part B, line 61500)",
    citation: { ...YT428, section: "Yukon Income Tax Act s. 6", excerpt: "Basic personal amount (amount from line 30000 of your return) (maximum $16,129) … Age amount (amount from line 30100 of your return) (maximum $9,028) … Spouse or common-law partner amount (amount from line 30300 of your return) … Pension income amount (amount from line 31400 of your return) (maximum $2,000) [YT428 Part B]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // NOT the shared builder. Yukon states no amounts of its own — every line
    // reads "amount from line NNNNN of your return", so the FEDERAL amounts
    // carry across, including the s. 118(1.1) basic-personal-amount phase-out
    // and the s. 118(2) age phase-out. The stated maxima are exactly the
    // federal maxima, so they bind only if a federal amount ever exceeds them.
    formula: {
      kind: "add",
      args: [
        {
          kind: "mulRate",
          base: {
            kind: "add",
            args: [
              { kind: "min", args: [money(c(16129)), rule("ca.federal.basic_personal_amount")] },
              { kind: "min", args: [money(c(9028)), rule("ca.federal.age_amount")] },
              { kind: "if", cond: hasSpouse, then: rule("ca.federal.spouse_amount"), else: money("0") },
              // Line 58160 "amount from line 30400 of your return" — Yukon
              // takes the federal eligible dependant amount too, which
              // already carries its own no-spouse gate.
              rule("ca.federal.eligible_dependant_amount"),
              { kind: "min", args: [money(c(2000)), rule("ca.federal.pension_income_amount")] },
              rule("ca.federal.disability_amount"),
              rule("ca.federal.cpp_ei_premium_amount"),
              // Lines 58170, 58180 and 58189 read "amount from line 30425 /
              // 30450 / 30500 of your return", so Yukon takes the FEDERAL
              // caregiver amounts rather than computing its own — which is
              // why it ignores the attested provincial caregiver facts the
              // other eleven jurisdictions use.
              rule("ca.federal.canada_caregiver_amount_spouse_or_dependant"),
              rule("ca.federal.canada_caregiver_amount_other_dependants"),
              rule("ca.federal.canada_caregiver_amount_infirm_children"),
              // 58480, 58600, 58640 — these Yukon states in its own right,
              // so they use the provincial attested facts like everywhere else.
              fact("provincialDisabilityTransferredAmount"),
              fact("provincialTuitionTransferredAmount"),
              fact("provincialAmountsTransferredFromSpouse"),
              // Line 21. THE ONLY 428 IN CANADA THAT CARRIES THE CANADA
              // EMPLOYMENT AMOUNT. Every other province's Part B omits it,
              // which is exactly why it was missed here first: the shared
              // builder has no such line. Worth $94.14 of Yukon tax to any
              // employee, at every income.
              rule("ca.federal.canada_employment_amount"),
              rule("ca.federal.student_loan_interest_amount"),
              rule("ca.federal.tuition_amount"),
              excess(fact("medicalExpenses"), {
                kind: "min",
                args: [
                  money(c(2834)),
                  { kind: "mulRate", base: rule("ca.federal.net_income"), rate: { num: "3", den: "100" }, round: "half-up" },
                ],
              }),
            ],
          },
          rate: { num: "64", den: "1000" },
          round: "half-up",
        },
        {
          kind: "mulRate",
          base: { kind: "min", args: [money(c(200)), rule("ca.federal.total_gifts")] },
          rate: { num: "64", den: "1000" },
          round: "half-up",
        },
        {
          kind: "mulRate",
          base: excess(rule("ca.federal.total_gifts"), money(c(200))),
          rate: { num: "128", den: "1000" },
          round: "half-up",
        },
      ],
    },
  },
  {
    id: "ca.yt.provincial_tax",
    version: 1,
    jurisdiction: "ca.yt",
    title: "Yukon tax (YT428, T1 line 42800)",
    citation: { ...YT428, section: "Yukon Income Tax Act s. 4", excerpt: "Yukon tax. Enter this amount on line 42800 of your return. [YT428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Yukon dividend tax credit: 12.02% eligible, 0.67% non-eligible.
    //
    // Not modelled: the Yukon First Nations income tax credit (Form YT432),
    // which can be substantial for a resident of a self-governing First
    // Nation's settlement land; the political contribution credit; the
    // small business investment and research credits; the children's fitness
    // and arts credits. The provincial foreign tax credit, the political
    // contribution credit and the minimum tax carryover ARE now modelled —
    // the carryover at 44.14%, which is Yukon's line 40427 percentage. The
    // 43.9% that appears elsewhere on the form is the T691 additional tax for
    // minimum tax purposes, a different line.
    // CONDITIONAL REFUSAL for a settlement-land resident. Form YT432 abates
    // BOTH Yukon and federal tax under the Yukon First Nations self-government
    // and personal income tax agreements, as a SHARE of tax rather than a
    // fixed amount, and this corpus models neither share. The credit can be a
    // large fraction of the whole liability, so reporting a Yukon figure
    // computed as though it did not exist would be a plausible wrong number of
    // exactly the kind this engine refuses to emit.
    //
    // Fires only for a filer who says they qualify; no ordinary Yukon return
    // is affected.
    formula: {
      kind: "if",
      cond: fact("isYukonFirstNationsSettlementLandResident"),
      then: {
        kind: "unsupported",
        reason:
          "A citizen of a self-governing Yukon First Nation who resides on that First Nation's settlement land claims the Yukon First Nations income tax credit at line 63860 of Form YT428, computed on Form YT432. The credit implements the personal income tax sharing arrangements in the First Nation's self-government agreement and abates a share of BOTH Yukon and federal tax; this corpus models neither share, and the amount can be a large fraction of the total liability rather than a marginal credit.",
        authority: {
          url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/forms/yt432.html",
          cite: "CRA Form YT432, Yukon First Nations Income Tax Credit",
          needed:
            "Read Form YT432 and pin the shares PER FIRST NATION. CRA describes the form as computing \"the part of your federal and territorial tax that is transferred to the self-governing Yukon First Nation government responsible for the Settlement Land where you resided\" — a reallocation between governments, which raises the possibility that TOTAL payable is unchanged and only the split differs. That is not a licence to compute it: whether line 63860 leaves total payable unchanged is itself unverified, and the shares are set in each First Nation's own self-government personal income tax agreement, of which there are eleven. CRA's YT432 pages return HTTP 403 from this environment, so the form has not been read.",
        },
      },
      else: excess({
        kind: "add",
        // Line 61510 joins tax on taxable income BEFORE the credits come
        // off, which is how eleven of the twelve forms order it.
        args: [rule("ca.yt.tax_on_taxable_income"), taxOnSplitIncome({ num: "3", den: "20" })],
      }, {
        kind: "add",
        args: [
          rule("ca.yt.non_refundable_credits"),
          { kind: "mulRate", base: rule("ca.federal.taxable_eligible_dividends"), rate: { num: "1202", den: "10000" }, round: "half-up" },
          { kind: "mulRate", base: rule("ca.federal.taxable_non_eligible_dividends"), rate: { num: "67", den: "10000" }, round: "half-up" },
          // Part C: the minimum tax carryover at this jurisdiction's own
          // percentage of federal line 40427, plus the attested political,
          // labour-sponsored and provincial foreign tax credits.
          partCCredits({ num: "4414", den: "10000" }),
        ],
      }),
    },
  },
];
