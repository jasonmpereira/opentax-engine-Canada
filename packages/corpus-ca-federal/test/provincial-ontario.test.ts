/**
 * Ontario tax — Form ON428, validated against TaxTips.ca.
 *
 * Ontario was built first because it is the hardest: the only province with
 * BOTH a surtax and a health premium, plus a tax reduction that works
 * backwards from tax payable and a LIFT credit that can erase the tax
 * entirely. If the architecture survives Ontario the remaining eleven are
 * largely parameter swaps.
 *
 * THE ORACLE EARNED ITS KEEP TWICE HERE, and both were real defects that the
 * federal-only test suite could never have caught:
 *
 *  1. The Ontario spouse amount was applied UNCONDITIONALLY. A single filer,
 *     whose spouseNetIncome defaults to zero, collected the full $10,823 —
 *     $546.56 of credit. It surfaced as a surtax shortfall of about $306 at
 *     two different incomes, because the surtax is computed on tax AFTER
 *     credits and 0.56 x 546.56 is 306.07.
 *  2. The LIFT credit was missing. At $30,000 of employment income it erases
 *     the whole $871 of Ontario tax, leaving only the health premium.
 *
 * SOURCE: TaxTips.ca Canadian Income Tax Calculator, https://www.taxtips.ca —
 * verification only; see docs/validation/taxtips-ca-federal-2025.md for the
 * licensing position and method.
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
const toDollar = (c: bigint): bigint => ((c + 50n) / 100n) * 100n;

const ON = {
  province: "ON",
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
} as const;

describe("Ontario tax (line 42800) against TaxTips.ca", () => {
  const CASES: [number, bigint][] = [
    [15000, 0n],
    [30000, 30000n], //     LIFT erases the tax; only the health premium remains
    [60000, 327800n],
    [85000, 571500n],
    [150000, 1538800n], //  surtax applies
    [300000, 4524100n], //  both surtax tiers, top health premium
  ];
  for (const [income, taxtips] of CASES) {
    it(`$${income.toLocaleString()} → $${(Number(taxtips) / 100).toLocaleString()}`, () => {
      expect(toDollar(cents({ ...ON, employmentIncome: income }, "ca.on.provincial_tax"))).toBe(taxtips);
    });
  }
});

describe("the components TaxTips reports separately", () => {
  it("the surtax has TWO CUMULATIVE tiers, not alternatives", () => {
    // Above $7,307 both apply, so the marginal surtax rate is 56% — reading
    // them as a choice, which the form layout invites, would understate a
    // high-income return badly.
    const at150 = { ...ON, employmentIncome: 150000 };
    const at300 = { ...ON, employmentIncome: 300000 };
    expect(toDollar(cents(at150, "ca.on.surtax"))).toBe(283700n);
    expect(toDollar(cents(at300, "ca.on.surtax"))).toBe(1349900n);
  });

  it("the health premium is a step function, added AFTER every reduction", () => {
    // Six flat plateaus joined by short ramps. A filer whose Ontario tax is
    // nil still pays it — which is exactly the $30,000 case above.
    const premium = (income: number) => cents({ ...ON, employmentIncome: income }, "ca.on.health_premium");
    expect(premium(15000)).toBe(0n);
    expect(premium(30000)).toBe(30000n);
    expect(premium(60000)).toBe(60000n);
    expect(premium(85000)).toBe(75000n);
    expect(premium(150000)).toBe(75000n);
    expect(premium(300000)).toBe(90000n);
  });

  it("the spouse amount is NOT given to a single filer", () => {
    // The first defect the oracle caught. $12,747 x 5.05% = $643.72 is the
    // basic personal amount alone; adding the spouse amount would make it
    // $1,190.29.
    expect(cents({ ...ON, employmentIncome: 60000 }, "ca.on.non_refundable_credits")).toBe(64372n);
  });

  it("LIFT is keyed to EMPLOYMENT income, so a pensioner gets none", () => {
    // The maximum is 5.05% of lines 10100 + 10400 capped at $875. A pensioner
    // with the same net income gets nothing, which is the point of the credit.
    const worker = { ...ON, employmentIncome: 30000 };
    const pensioner = { ...ON, employmentIncome: 0, taxablePensionIncome: 30000 };
    expect(cents(worker, "ca.on.lift_credit")).toBe(87500n);
    expect(cents(pensioner, "ca.on.lift_credit")).toBe(0n);
  });

  it("LIFT phases out at 5% above $32,500", () => {
    const at40k = cents({ ...ON, employmentIncome: 40000 }, "ca.on.lift_credit");
    // 875 − 5% x (40,000 − 32,500) = 875 − 375 = 500
    expect(at40k).toBe(50000n);
  });
});
