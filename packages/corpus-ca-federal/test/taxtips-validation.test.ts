/**
 * DIFFERENTIAL VALIDATION against TaxTips.ca — the first independent check on
 * this corpus.
 *
 * Every other test here derives from the two sources I read: the ITA and CRA's
 * forms. That makes them strong evidence and NOT independent evidence — a
 * misreading would be encoded in the rule and in the test that checks it, and
 * they would agree. These sixteen checkpoints were produced by a calculator
 * built by other people from the same primary law, and compared against ours.
 *
 * METHOD. TaxTips.ca's Detailed Canadian Tax Calculator was driven in a
 * browser (it is an Excel-Web spreadsheet; headless fetch cannot run it), set
 * to Ontario, tax year 2025, single, with CPP and EI contributions switched
 * OFF and insurable/pensionable earnings zeroed — this corpus takes those as
 * attested facts rather than computing them, so zeroing both sides makes the
 * comparison like for like. The comparable is their "Fed Line 42000 Net
 * federal tax" against `ca.federal.net_tax`.
 *
 * ROUNDING. TaxTips displays whole dollars; this corpus computes to the cent.
 * Agreement therefore means OUR cents round to THEIR dollar. That distinction
 * matters: an early run of this comparison reported two failures at exactly
 * -$0.50, which was a strict-less-than bound in the comparison, not a
 * disagreement. The helper below rounds half-up, as CRA does.
 *
 * SOURCE: figures obtained from the TaxTips.ca Canadian Income Tax Calculator,
 * https://www.taxtips.ca — used here for verification only. Their content and
 * calculators are copyright Boat Harbour Investments Ltd.; only the resulting
 * numeric comparisons are recorded, which are facts rather than content.
 * See docs/validation/taxtips-ca-federal-2025.md.
 */

import { coerceFacts, evaluate } from "@opencantax/opentax-core";
import { describe, expect, it } from "vitest";
import { getCorpus } from "../src/index.js";

const TY2025 = "2025-06-15";

function cents(facts: Record<string, unknown>, target: string): bigint {
  const c = getCorpus();
  const r = evaluate(c, coerceFacts(c, facts), { asOf: TY2025, target });
  if (r.value.type !== "money") throw new Error(`${target} is not money`);
  return r.value.cents;
}

/** Half-up to the dollar, in cents — how TaxTips displays. */
const toDollar = (c: bigint): bigint => ((c + 50n) / 100n) * 100n;

const ON_SINGLE = { province: "ON", maritalStatus: "single", birthYear: 1985 } as const;

describe("net federal tax across the bracket range", () => {
  // [employment income, TaxTips "Fed Line 42000 Net federal tax" in cents]
  // The thresholds are chosen to land exactly on each bracket boundary, so a
  // rate or threshold error would show immediately.
  const CASES: [number, bigint][] = [
    [15000, 0n], //        below the credit floor — TaxTips shows "-"
    [30000, 179800n],
    [57375, 576700n], //   top of the 14.5% band
    [60000, 630600n],
    [85000, 1143100n],
    [114750, 1752900n], // top of the 20.5% band
    [150000, 2669400n],
    [177882, 3394400n], // top of the 26% band
    [253414, 5607900n], // top of the 29% band; BPA phase-out fully applied
    [300000, 7145200n],
  ];

  for (const [income, taxtips] of CASES) {
    it(`$${income.toLocaleString()} → $${(Number(taxtips) / 100).toLocaleString()}`, () => {
      const ours = cents({ ...ON_SINGLE, employmentIncome: income }, "ca.federal.net_tax");
      expect(toDollar(ours)).toBe(taxtips);
    });
  }
});

describe("the OAS clawback case — an independent check on a defect fixed today", () => {
  // This is the fixture that matters most. The s. 60(w) deduction was MISSING
  // from this corpus until 2026-08-01: net income was overstated by the whole
  // of the clawback for every affected filer. TaxTips independently produces
  // $106,668 for net income here, which is the CORRECTED figure — 109,000 less
  // the $2,331.90 repayment. An outside source confirming a defect found and
  // fixed the same day is exactly what a differential oracle is for.
  const PENSIONER = {
    ...ON_SINGLE,
    birthYear: 1955,
    isAge65OrOlder: true,
    employmentIncome: 0,
    taxablePensionIncome: 100000,
    oasBenefits: 9000,
  };

  it("net income is line 23400 LESS the s. 60(w) repayment", () => {
    expect(toDollar(cents(PENSIONER, "ca.federal.net_income"))).toBe(10666800n);
    expect(cents(PENSIONER, "ca.federal.social_benefits_repayment")).toBe(233190n);
  });

  it("net federal tax matches", () => {
    expect(toDollar(cents(PENSIONER, "ca.federal.net_tax"))).toBe(1579600n);
  });

  it("and the recovery tax stays OUTSIDE line 42000", () => {
    // The other defect fixed today. TaxTips' line 42000 excludes it too, which
    // is the independent confirmation that line 42200 is a Step 6 sibling.
    const noOas = { ...PENSIONER, oasBenefits: 0 };
    expect(cents(PENSIONER, "ca.federal.oas_recovery_tax")).toBe(233190n);
    expect(toDollar(cents(noOas, "ca.federal.net_tax"))).toBe(1430500n);
    expect(toDollar(cents(noOas, "ca.federal.net_income"))).toBe(10000000n);
  });
});

describe("the Canada Workers Benefit", () => {
  const WORKER = { ...ON_SINGLE, birthYear: 1995, employmentIncome: 25000 };

  it("net federal tax and the line 45300 benefit both match", () => {
    expect(toDollar(cents(WORKER, "ca.federal.net_tax"))).toBe(107300n);
    expect(toDollar(cents(WORKER, "ca.federal.cwb"))).toBe(163300n);
  });
});
