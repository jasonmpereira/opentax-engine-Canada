/**
 * Tax on split income — ITA s. 120.4, T1 line 40424 and Form 428 line 61510.
 *
 * THIS WAS THE LAST GAP THAT MADE TAX COME OUT TOO LOW, and it slipped past
 * the guard built to catch exactly its kind. `net_tax_completeness` exists
 * because an ADDITIVE component of line 42000 that is simply absent cannot
 * fail loud. TOSI is that: line 40424 is added at line 40400, flows into
 * 42900 and then into 42000, and none of it was modelled. Found by sweeping
 * every numbered line of the T1 against the corpus, not by a test.
 *
 * THE FORMS DO NOT AGREE ON WHERE IT LANDS, and it changes the answer:
 *   ELEVEN jurisdictions add line 61510 BEFORE the non-refundable credits, so
 *   credits absorb part of it.
 *   ONTARIO adds it AFTER them, and then subtracts it back out before the
 *   surtax — Ontario does not charge surtax on split income.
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

const BASE = {
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
  employmentIncome: 0,
} as const;

describe("the federal tax on split income (s. 120.4(2))", () => {
  const SPLIT = { ...BASE, province: "ON", splitIncome: 100000 };

  it("is the highest individual percentage — 33%, not the graduated rates", () => {
    expect(cents(SPLIT, "ca.federal.tax_on_split_income")).toBe(3300000n);
  });

  it("is NOT absorbed by the ordinary credits", () => {
    // s. 120.4(3) — "notwithstanding any other provision of this Act" — bars
    // every credit but the disability amount and the s. 121/126 credits on the
    // split income itself. Without the floor the basic personal amount alone
    // would have eaten $2,338 of it.
    expect(cents(SPLIT, "ca.federal.net_tax")).toBe(3300000n);
  });

  it("lets the disability amount through, because element C names it", () => {
    const disabled = { ...SPLIT, hasDisabilityTaxCert: true };
    // $10,138 x 14.5% = $1,470.01.
    expect(cents(SPLIT, "ca.federal.split_income_minimum_tax") - cents(disabled, "ca.federal.split_income_minimum_tax")).toBe(147001n);
  });

  it("lets the credits attributable to the split income through (element D)", () => {
    const withD = { ...SPLIT, creditsAttributableToSplitIncome: 5000 };
    expect(cents(withD, "ca.federal.split_income_minimum_tax")).toBe(2800000n);
  });

  it("leaves an ordinary return untouched", () => {
    const ordinary = { ...BASE, province: "ON", employmentIncome: 85000 };
    expect(cents(ordinary, "ca.federal.net_tax")).toBe(1143050n);
    expect(cents(ordinary, "ca.federal.tax_on_split_income")).toBe(0n);
  });
});

describe("the provincial tax on split income (line 61510)", () => {
  it("uses each province's own TOP marginal rate", () => {
    // Ontario adds it after credits, so the full 13.16% lands.
    const a = cents({ ...BASE, province: "ON" }, "ca.on.provincial_tax");
    const b = cents({ ...BASE, province: "ON", splitIncome: 100000 }, "ca.on.provincial_tax");
    expect(b - a).toBe(1316000n);
  });

  it("lets credits absorb part of it in the eleven forms that put it FIRST", () => {
    // Alberta: 15% of $100,000 less the $22,323 basic personal amount at 8%.
    const a = cents({ ...BASE, province: "AB" }, "ca.ab.provincial_tax");
    const b = cents({ ...BASE, province: "AB", splitIncome: 100000 }, "ca.ab.provincial_tax");
    expect(b - a).toBe(1321416n); // $15,000 − $1,785.84
  });

  it("charges it in every jurisdiction", () => {
    for (const [province, target] of [
      ["BC", "ca.bc.provincial_tax"], ["SK", "ca.sk.provincial_tax"], ["MB", "ca.mb.provincial_tax"],
      ["NB", "ca.nb.provincial_tax"], ["NS", "ca.ns.provincial_tax"], ["PE", "ca.pe.provincial_tax"],
      ["NL", "ca.nl.provincial_tax"], ["NT", "ca.nt.provincial_tax"], ["NU", "ca.nu.provincial_tax"],
      ["YT", "ca.yt.provincial_tax"],
    ] as const) {
      const a = cents({ ...BASE, province }, target);
      const b = cents({ ...BASE, province, splitIncome: 100000 }, target);
      expect(b - a, `${province} does not charge tax on split income`).toBeGreaterThan(0n);
    }
  });

  it("is kept OUT of Ontario's surtax, as line 64 directs", () => {
    const without = { ...BASE, province: "ON", employmentIncome: 150000 };
    const with_ = { ...without, splitIncome: 100000 };
    expect(cents(with_, "ca.on.surtax")).toBe(cents(without, "ca.on.surtax"));
    expect(cents(without, "ca.on.surtax")).toBeGreaterThan(0n);
  });
});

describe("split income and the benefits (s. 122.6 paragraph (b))", () => {
  it("stays out of taxable income — para. 20(1)(ww) deducts it", () => {
    const split = { ...BASE, province: "ON", splitIncome: 100000 };
    expect(cents(split, "ca.federal.taxable_income")).toBe(0n);
    expect(cents(split, "ca.federal.net_income")).toBe(0n);
  });

  it("but is ADDED BACK for benefit purposes", () => {
    // s. 122.6 computes adjusted income as though para. 20(1)(ww) had not
    // applied. Without this, modelling TOSI would have OVERSTATED every
    // income-tested benefit for exactly the filers it applies to.
    const split = { ...BASE, province: "ON", splitIncome: 100000 };
    expect(cents(split, "ca.federal.adjusted_income")).toBe(0n);
    expect(cents(split, "ca.federal.adjusted_income_for_benefits")).toBe(10000000n);
  });

  it("cuts the GST/HST credit it would otherwise not touch", () => {
    const none = { ...BASE, province: "ON", employmentIncome: 30000 };
    const split = { ...none, splitIncome: 100000 };
    expect(cents(split, "ca.federal.gst_credit")).toBeLessThan(cents(none, "ca.federal.gst_credit"));
  });
});
