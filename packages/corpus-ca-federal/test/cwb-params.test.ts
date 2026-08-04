/**
 * Canada Workers Benefit — the reconfigured Alberta, Quebec and Nunavut
 * amounts, checked against CRA's own redundancy.
 *
 * These figures exist in no legal instrument. ITA s. 122.71 lets the Minister
 * of Finance replace the s. 122.7(2) and (3) amounts by AGREEMENT with a
 * province, and an agreement is not a statutory instrument: the substituted
 * amounts are never registered, appear in no consolidation, and the Income Tax
 * Regulations do not mention s. 122.7 at all. CRA's provincial Schedule 6
 * forms are the only published source there will ever be.
 *
 * That makes independent verification unusually important, and CRA supplies
 * it. Page 3 of every Schedule 6 prints the adjusted family net income at
 * which entitlement reaches nil — a figure derivable from the other three
 * parameters, and therefore a check on them:
 *
 *     nil-entitlement income = phase-out base + maximum / phase-out rate
 *
 * Feeding that income into the rule must produce exactly nil, and a dollar
 * less must produce something positive. Twenty such checkpoints are tested
 * below against the RULES; all twenty-five are checked arithmetically against
 * the pinned parameters. This is the same species of evidence as the federal
 * bracket table's printed cumulative tax, and it is the strongest available
 * short of a differential oracle.
 *
 * The four not tested behaviourally are the "you and your eligible spouse are
 * both eligible for the DTC" column, which halves the phase-out rate. No fact
 * expresses a spouse's DTC status, so the corpus does not model it.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { coerceFacts, evaluate } from "@opencantax/opentax-core";
import { describe, expect, it } from "vitest";
import { getCorpus } from "../src/index.js";

const TY2025 = "2025-06-15";

function cents(facts: Record<string, unknown>, target: string): bigint {
  const corpus = getCorpus();
  const r = evaluate(corpus, coerceFacts(corpus, facts), { asOf: TY2025, target });
  if (r.value.type !== "money") throw new Error(`${target} is not money`);
  return r.value.cents;
}

/** Family shapes, as the corpus expresses them. */
const SINGLE = { maritalStatus: "single", hasEligibleDependant: false } as const;
const DEPENDANT_ONLY = { maritalStatus: "single", hasEligibleDependant: true } as const;
// An ELIGIBLE spouse, not merely a spouse. s. 122.7(1) requires the partner to
// be an eligible individual in their own right, and as of 2026-08-01 the
// corpus asks rather than inferring it from marital status — so these
// fixtures must say so explicitly. A fixture that only said "married" is now
// priced as SINGLE, which is correct and is what these four tests caught.
//
// The spouse's income is stated as nil so these fixtures keep reproducing
// CRA's chart after adjusted family net income landed on 2026-08-03. The
// chart is keyed to line 15 — the FAMILY figure — so putting all the income
// on the taxpayer and none on the spouse leaves line 15 equal to the
// taxpayer's own net income, exactly as before. It also makes the secondary
// earner exemption nil: the spouse is the lower earner and exempts the lesser
// of their working income and net income, both zero.
const SPOUSE_ONLY = {
  maritalStatus: "married",
  spouseIsEligibleIndividualForCwb: true,
  hasEligibleDependant: false,
  spouseNetIncome: 0,
  spouseWorkingIncome: 0,
} as const;
const BOTH = {
  maritalStatus: "married",
  spouseIsEligibleIndividualForCwb: true,
  hasEligibleDependant: true,
  spouseNetIncome: 0,
  spouseWorkingIncome: 0,
} as const;

/**
 * [province, family shape, label, nil-entitlement income in CENTS] from page 3
 * of each form's "Adjusted family net income limits" chart.
 *
 * Held in cents and passed to the engine as a decimal STRING. The engine
 * rejects a non-integer dollar amount given as a JS number, which is the right
 * call — $33,230.35 as a float is not $33,230.35 — and these Quebec figures are
 * exactly the case that rule exists for.
 */
const money = (c: number) => (c / 100).toFixed(2);

const BASIC_LIMITS: [string, Record<string, unknown>, string, number][] = [
  ["ON", SINGLE, "standard, no spouse or dependant", 3774200],
  ["ON", DEPENDANT_ONLY, "standard, with a dependant", 4939300],
  ["AB", SINGLE, "Alberta, no spouse or dependant", 3782600],
  ["AB", DEPENDANT_ONLY, "Alberta, with a dependant", 5023200],
  ["NU", SINGLE, "Nunavut, no spouse or dependant", 6735700],
  ["NU", DEPENDANT_ONLY, "Nunavut, with a dependant", 6736500],
  // Quebec prices all four combinations separately, and to the cent.
  ["QC", SINGLE, "Quebec, neither", 3323035],
  ["QC", SPOUSE_ONLY, "Quebec, spouse only", 5150409],
  ["QC", DEPENDANT_ONLY, "Quebec, dependant only", 2456156],
  ["QC", BOTH, "Quebec, spouse and dependant", 4104890],
];

const DISABILITY_LIMITS: [string, Record<string, unknown>, string, number][] = [
  ["ON", SINGLE, "standard, no spouse or dependant", 4336000],
  ["ON", DEPENDANT_ONLY, "standard, with a dependant", 5500900],
  ["AB", SINGLE, "Alberta, no spouse or dependant", 4344600],
  ["AB", DEPENDANT_ONLY, "Alberta, with a dependant", 5585200],
  ["NU", SINGLE, "Nunavut, no spouse or dependant", 7515700],
  ["NU", DEPENDANT_ONLY, "Nunavut, with a dependant", 7516500],
  ["QC", SINGLE, "Quebec, neither", 3748690],
  ["QC", SPOUSE_ONLY, "Quebec, spouse only", 5576064],
  ["QC", DEPENDANT_ONLY, "Quebec, dependant only", 2881811],
  ["QC", BOTH, "Quebec, spouse and dependant", 4530545],
];

describe("CRA's printed nil-entitlement income reproduces exactly — basic CWB", () => {
  for (const [province, family, label, limit] of BASIC_LIMITS) {
    it(`${label}: nil at $${money(limit)}`, () => {
      // Single earner, so working income and adjusted family net income are
      // the same figure — which is what the chart is stated in terms of.
      const at = { province, ...family, employmentIncome: money(limit) };
      expect(cents(at, "ca.federal.cwb_basic")).toBe(0n);

      const below = { province, ...family, employmentIncome: money(limit - 10000) };
      expect(cents(below, "ca.federal.cwb_basic")).toBeGreaterThan(0n);
    });
  }
});

describe("CRA's printed nil-entitlement income reproduces exactly — disability supplement", () => {
  for (const [province, family, label, limit] of DISABILITY_LIMITS) {
    it(`${label}: nil at $${money(limit)}`, () => {
      const at = { province, ...family, hasDisabilityTaxCert: true, employmentIncome: money(limit) };
      expect(cents(at, "ca.federal.cwb_disability_supplement")).toBe(0n);

      const below = {
        province,
        ...family,
        hasDisabilityTaxCert: true,
        employmentIncome: money(limit - 10000),
      };
      expect(cents(below, "ca.federal.cwb_disability_supplement")).toBeGreaterThan(0n);
    });
  }
});

describe("the pinned parameters reconcile arithmetically", () => {
  const pin = JSON.parse(
    readFileSync(
      fileURLToPath(new URL("../../../docs/parameters/ty2025-cwb-provincial.json", import.meta.url)),
      "utf8",
    ),
  );

  /** base + maximum / rate, in cents, as an exact rational. */
  const nilPoint = (baseCents: string, maxCents: string, rate: { num: string; den: string }) =>
    BigInt(baseCents) + (BigInt(maxCents) * BigInt(rate.den)) / BigInt(rate.num);

  const dollarsToCents = (s: string) => BigInt(Math.round(Number(s.replace(/[$,]/g, "")) * 100));

  it("checks all 25 chart figures, including the four the rules do not model", () => {
    let checked = 0;
    for (const j of pin.jurisdictions) {
      const cats: string[] = j.categories ?? ["single", "family"];

      for (const cat of cats) {
        const b = j.basic;
        const base = b.reductionBase[cat]?.cents ?? b.reductionBase.cents;
        const max = b.maxBenefit[cat]?.cents ?? b.maxBenefit.cents;
        const rate = b.reductionRate[cat] ?? b.reductionRate;
        const expected = dollarsToCents(j.afniLimits.basic[cat]);
        // CRA rounds the printed figure to the dollar except in Quebec, whose
        // amounts carry cents and reconcile exactly.
        const diff = nilPoint(base, max, rate) - expected;
        expect(diff < 100n && diff > -100n, `${j.code} basic ${cat}`).toBe(true);
        checked++;

        const d = j.disability;
        const dBase = d.reductionBase[cat]?.cents ?? d.reductionBase.cents;
        const dMax = d.maxSupplement.cents;
        const oneDtc = nilPoint(dBase, dMax, d.reductionRate.standard);
        const expOne = dollarsToCents(j.afniLimits.disabilityOneDtc[cat]);
        expect(
          oneDtc - expOne < 100n && oneDtc - expOne > -100n,
          `${j.code} disability(one DTC) ${cat}`,
        ).toBe(true);
        checked++;

        // The both-DTC column exists only where there can be a spouse.
        const expBoth = j.afniLimits.disabilityBothDtc?.[cat];
        if (expBoth) {
          const bothDtc = nilPoint(dBase, dMax, d.reductionRate.bothSpousesDtc);
          const e = dollarsToCents(expBoth);
          expect(bothDtc - e < 100n && bothDtc - e > -100n, `${j.code} disability(both) ${cat}`).toBe(
            true,
          );
          checked++;
        }
      }
    }
    expect(checked).toBe(25);
  });

  it("reconciles Quebec to the exact cent", () => {
    const qc = pin.jurisdictions.find((j: { code: string }) => j.code === "QC");
    for (const cat of qc.categories) {
      expect(
        nilPoint(qc.basic.reductionBase[cat].cents, qc.basic.maxBenefit[cat].cents, qc.basic.reductionRate),
        `QC basic ${cat}`,
      ).toBe(dollarsToCents(qc.afniLimits.basic[cat]));
    }
  });
});

describe("the three agreement provinces no longer refuse", () => {
  for (const province of ["AB", "QC", "NU"]) {
    it(`${province} computes a benefit instead of throwing`, () => {
      const f = { province, ...SINGLE, employmentIncome: 20000 };
      expect(() => cents(f, "ca.federal.cwb")).not.toThrow();
      expect(cents(f, "ca.federal.cwb")).toBeGreaterThan(0n);
    });
  }

  it("gives Alberta a different answer from the standard amounts", () => {
    // The point of the whole exercise: applying the standard figures to an
    // Alberta filer would have been a wrong answer with a confident citation.
    const ab = cents({ province: "AB", ...SINGLE, employmentIncome: 20000 }, "ca.federal.cwb");
    const on = cents({ province: "ON", ...SINGLE, employmentIncome: 20000 }, "ca.federal.cwb");
    expect(ab).not.toBe(on);
  });
});

describe("an eligible spouse is asked for, never inferred from marital status", () => {
  const cents = (facts: Record<string, unknown>, target: string): bigint => {
    const c = getCorpus();
    const r = evaluate(c, coerceFacts(c, facts), { asOf: TY2025, target });
    if (r.value.type !== "money") throw new Error("not money");
    return r.value.cents;
  };

  it("married to someone who does NOT qualify is priced as single", () => {
    // s. 122.7(1)'s "eligible spouse" is conjunctive: the partner must be an
    // eligible individual in their own right — resident, 19+, not a long-term
    // full-time student, not incarcerated 90+ days. Someone married to a
    // full-time student has NO eligible spouse.
    const married = { province: "ON", maritalStatus: "married", hasEligibleDependant: false };
    const single = { province: "ON", maritalStatus: "single", hasEligibleDependant: false };
    const income = { employmentIncome: 20000 };

    expect(cents({ ...married, ...income }, "ca.federal.cwb_basic")).toBe(
      cents({ ...single, ...income }, "ca.federal.cwb_basic"),
    );
  });

  it("and differs once the spouse does qualify", () => {
    const income = {
      employmentIncome: 20000,
      province: "ON",
      maritalStatus: "married",
      spouseNetIncome: 0,
      spouseWorkingIncome: 0,
    };
    const no = cents({ ...income, spouseIsEligibleIndividualForCwb: false }, "ca.federal.cwb_basic");
    const yes = cents({ ...income, spouseIsEligibleIndividualForCwb: true }, "ca.federal.cwb_basic");
    expect(yes).not.toBe(no);
  });

  it("moves the Quebec RATE, not just the maximum", () => {
    // Quebec prices four family categories with three different rates, so the
    // error this fact prevents was never confined to a ceiling.
    const base = {
      province: "QC",
      maritalStatus: "married",
      hasEligibleDependant: false,
      employmentIncome: 20000,
      spouseNetIncome: 0,
      spouseWorkingIncome: 0,
    };
    expect(cents({ ...base, spouseIsEligibleIndividualForCwb: true }, "ca.federal.cwb_basic")).not.toBe(
      cents({ ...base, spouseIsEligibleIndividualForCwb: false }, "ca.federal.cwb_basic"),
    );
  });
});
