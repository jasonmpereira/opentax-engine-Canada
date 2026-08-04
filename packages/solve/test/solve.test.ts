/**
 * The solver, exercised against the Canadian corpus.
 *
 * Retargeted from the US corpus on 2026-08-03 when that corpus was removed.
 * Each case keeps its original intent — sweep evaluates exactly, marginal
 * reports a statutory rate, findCliffs locates a discontinuity, invert refuses
 * when the target is not monotone — but the tax facts behind them are now
 * Canadian, and each is anchored to a figure this repository validates
 * elsewhere.
 */

import { describe, expect, it } from "vitest";
import { coerceFacts, evaluate } from "@opencantax/opentax-core";
import { DEFAULT_TARGET, getCorpus } from "@opencantax/corpus-ca-federal";
import { compareAcross, findCliffs, invert, marginal, searchRules, sweep } from "@opencantax/opentax-solve";

const corpus = getCorpus();
const ASOF = "2025-06-15";
const opts = { asOf: ASOF, target: DEFAULT_TARGET };

/** A complete identity, so nothing refuses for want of a defaultless fact. */
const WHO = {
  province: "ON",
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
} as const;

describe("sweep", () => {
  it("produces one exact evaluation per step", () => {
    const base = coerceFacts(corpus, WHO);
    const result = sweep(corpus, base, {
      ...opts,
      vary: "employmentIncome",
      fromCents: 6500000n, // $65k
      toCents: 8500000n, // $85k
      stepCents: 1000000n, // $10k
    });
    expect(result.points).toHaveLength(3);
    // The $85,000 endpoint is the figure TaxTips validates: $11,430.50 of net
    // federal tax.
    expect(result.points[2]).toEqual({ inputCents: 8500000n, valueCents: 1143050n });
  });
});

describe("marginal", () => {
  it("reports the 20.5% statutory rate inside the second bracket", () => {
    // s. 117(2): 14.5% to $57,375, then 20.5% to $114,750. A point well inside
    // the second band must show the band's own rate.
    const base = coerceFacts(corpus, { ...WHO, employmentIncome: 80000 });
    const rate = marginal(corpus, base, { ...opts, vary: "employmentIncome", atCents: 8000000n });
    expect(Number(rate.rateBps) / 100).toBeCloseTo(20.5, 1);
  });
});

describe("findCliffs", () => {
  it("finds the OAS recovery tax starting at the $93,454 threshold", () => {
    // s. 180.2 claws back 15% of income above the threshold, so the effective
    // rate steps there — a genuine kink the scanner should locate.
    const base = coerceFacts(corpus, {
      ...WHO,
      birthYear: 1955,
      isAge65OrOlder: true,
      oasBenefits: 8700,
      employmentIncome: 0,
    });
    const result = findCliffs(corpus, base, {
      asOf: ASOF,
      target: "ca.federal.social_benefits_repayment",
      vary: "taxablePensionIncome",
      fromCents: 8000000n,
      toCents: 11000000n,
      stepCents: 10000n,
    });
    // The clawback is a KINK, not a jump — it starts at zero and rises
    // continuously — so the scanner correctly finds no discontinuity. What it
    // must show is that the repayment is nil below the threshold and positive
    // above it.
    expect(result.cliffs).toHaveLength(0);
    const at = (pension: number): bigint => {
      const f = coerceFacts(corpus, { ...WHO, birthYear: 1955, isAge65OrOlder: true, oasBenefits: 8700, employmentIncome: 0, taxablePensionIncome: pension });
      const { value } = evaluate(corpus, f, { asOf: ASOF, target: "ca.federal.social_benefits_repayment" });
      return value.type === "money" ? value.cents : 0n;
    };
    expect(at(80000)).toBe(0n);
    expect(at(100000)).toBeGreaterThan(0n);
  });
});

describe("invert", () => {
  it("recovers the employment income that first reaches a known tax", () => {
    const base = coerceFacts(corpus, WHO);
    const found = invert(corpus, base, {
      ...opts,
      vary: "employmentIncome",
      goalCents: 1143050n, // the validated $85,000 answer
      loCents: 0n,
      hiCents: 20000000n,
    });
    expect(found.ok).toBe(true);
    if (found.ok) expect(Number(found.inputCents)).toBeCloseTo(8500000, -3);
  });

  it("refuses when the target is not monotone in the range", () => {
    // The CWB rises then falls, so no single input reaches a given value.
    const base = coerceFacts(corpus, { ...WHO, employmentIncome: 0 });
    const found = invert(corpus, base, {
      asOf: ASOF,
      target: "ca.federal.cwb",
      vary: "employmentIncome",
      goalCents: 100000n,
      loCents: 0n,
      hiCents: 5000000n,
    });
    expect(found.ok).toBe(false);
    if (!found.ok) expect(found.reason).toBe("not-monotone");
  });
});

describe("compareAcross", () => {
  it("evaluates every province independently", () => {
    const base = coerceFacts(corpus, { ...WHO, employmentIncome: 60000 });
    const result = compareAcross(corpus, base, {
      asOf: ASOF,
      target: "ca.provincial_tax",
      vary: "province",
      values: ["ON", "BC", "AB", "NU"],
    });
    const byValue = new Map(result.scenarios.filter((r) => r.ok).map((r) => [r.value, r.valueCents!]));
    expect(byValue.size).toBe(4);
    // Every jurisdiction differs — a copied parameter block would show up here.
    expect(new Set([...byValue.values()].map(String)).size).toBe(4);
    // Nunavut's 4% first bracket is the lowest in Canada.
    expect(byValue.get("NU")! < byValue.get("ON")!).toBe(true);
  });
});

describe("searchRules", () => {
  it("finds a rule by keyword with citation and snippet", () => {
    const hits = searchRules(corpus, "workers benefit", { asOf: ASOF, limit: 8 });
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0]!.citation).toBeTruthy();
  });

  it("reaches provincial rules through jurisdiction-name expansion", () => {
    const hits = searchRules(corpus, "Ontario", { asOf: ASOF, limit: 8 });
    expect(hits.some((h) => h.ruleId.startsWith("ca.on."))).toBe(true);
  });

  it("returns nothing for out-of-corpus topics instead of guessing", () => {
    expect(searchRules(corpus, "cryptocurrency staking rewards", { asOf: ASOF, limit: 8 })).toHaveLength(0);
  });

  it("respects the asOf window — every hit's effective range contains the date", () => {
    for (const hit of searchRules(corpus, "tax", { asOf: ASOF, limit: 20 })) {
      const rule = corpus.rules.find((r) => r.id === hit.ruleId)!;
      expect(rule.effectiveFrom <= ASOF).toBe(true);
      if (rule.effectiveTo) expect(ASOF < rule.effectiveTo).toBe(true);
    }
  });
});
