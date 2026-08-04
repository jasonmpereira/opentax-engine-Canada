/**
 * Adjusted income (ITA s. 122.6) — the base for every income-tested benefit.
 *
 * Before 2026-08-03 the CCB, the GST/HST credit, the CWB and the provincial
 * low-income reductions all measured on line 23600 directly. s. 122.6 strips
 * several amounts back out, and two of them are now modelled: the universal
 * child care benefit (s. 56(6), line 11700) and RDSP income (para. 56(1)(q.1),
 * line 12500).
 *
 * THE POINT OF THE DEFINITION is that these amounts raise TAX without reducing
 * a BENEFIT. Neither was representable as income at all before this change, so
 * a filer receiving either could not be modelled — and the note in part-b.ts
 * claiming the omission "can only understate the reduction" was wrong in both
 * directions.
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
  province: "NB",
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
  employmentIncome: 22000,
} as const;

describe("UCCB and RDSP income raise tax", () => {
  it("enters total income, so net income rises", () => {
    const withRdsp = { ...BASE, rdspIncome: 5000 };
    expect(cents(withRdsp, "ca.federal.net_income") - cents(BASE, "ca.federal.net_income")).toBe(500000n);
    expect(cents(withRdsp, "ca.federal.net_tax")).toBeGreaterThan(cents(BASE, "ca.federal.net_tax"));
  });

  it("counts the UCCB the same way", () => {
    const withUccb = { ...BASE, uccbIncome: 3000 };
    expect(cents(withUccb, "ca.federal.net_income") - cents(BASE, "ca.federal.net_income")).toBe(300000n);
  });
});

describe("but they do NOT reduce an income-tested benefit", () => {
  it("comes back out of adjusted income", () => {
    const both = { ...BASE, rdspIncome: 5000, uccbIncome: 3000 };
    expect(cents(both, "ca.federal.adjusted_income")).toBe(cents(BASE, "ca.federal.adjusted_income"));
    expect(cents(both, "ca.federal.net_income") - cents(both, "ca.federal.adjusted_income")).toBe(800000n);
  });

  it("leaves the New Brunswick low-income reduction untouched", () => {
    // The reduction tapers at 3% of adjusted family income above $21,920, so
    // measuring on line 23600 would have cut $150 of it for $5,000 of RDSP
    // income the Act says to ignore.
    const withRdsp = { ...BASE, rdspIncome: 5000 };
    expect(cents(withRdsp, "ca.nb.low_income_tax_reduction")).toBe(cents(BASE, "ca.nb.low_income_tax_reduction"));
    expect(cents(BASE, "ca.nb.low_income_tax_reduction")).toBeGreaterThan(0n);
  });

  it("leaves the CWB, the CCB and the GST credit untouched", () => {
    const withBoth = { ...BASE, rdspIncome: 5000, uccbIncome: 3000, numCcbChildren6to17: 1, numGstcQualifiedDependants: 1 };
    const plain = { ...BASE, numCcbChildren6to17: 1, numGstcQualifiedDependants: 1 };
    for (const target of ["ca.federal.cwb", "ca.federal.ccb", "ca.federal.gst_credit"]) {
      expect(cents(withBoth, target)).toBe(cents(plain, target));
    }
  });

  it("still lets ORDINARY income reduce all of them", () => {
    // The exclusion must be specific to these two amounts, not a blanket
    // disconnection of benefits from income.
    const richer = { ...BASE, employmentIncome: 30000 };
    expect(cents(richer, "ca.nb.low_income_tax_reduction")).toBeLessThan(cents(BASE, "ca.nb.low_income_tax_reduction"));
    expect(cents(richer, "ca.federal.adjusted_income")).toBeGreaterThan(cents(BASE, "ca.federal.adjusted_income"));
  });
});
