/**
 * Saskatchewan, Manitoba, New Brunswick and Nova Scotia — validated against
 * TaxTips.ca. SK, NB and NS agree 6/6. Manitoba agrees at five of six, and
 * the sixth is a genuine disagreement recorded below rather than a defect.
 *
 * THE MANITOBA DISAGREEMENT. Manitoba is the only province whose basic
 * personal amount is income-tested. CRA's Worksheet MB428 carries the whole
 * computation in READ-ONLY pre-filled fields: base amount $15,780, income
 * threshold $200,000 at line 3, income threshold $200,000 again at line 5,
 * base amount $15,780 again at line 7. That is
 *
 *     BPA = $15,780 - $15,780 x (net income - $200,000) / $200,000
 *
 * which reaches nil at exactly $400,000 — matching the worksheet's own stated
 * shortcut, "$400,000 or more, enter 0". The form therefore self-validates,
 * the same species of check as the BC tax reduction and the MB age amount.
 *
 * This engine and TaxTips agree exactly at $199,000, $200,000 and $400,000 —
 * the two ends and below — and differ only strictly inside the range, where
 * TaxTips gives about $10 more tax at $300,000. Fitting a line through
 * TaxTips' interior values implies a reduction of 8% per dollar rather than
 * the worksheet's 7.89% ($15,780 / $200,000), and 8% would reach nil at
 * $397,250, not the $400,000 the form states. The CRA form is the authority
 * and this engine follows it.
 *
 * SOURCE: TaxTips.ca Canadian Income Tax Calculator, https://www.taxtips.ca —
 * verification only; see docs/validation/taxtips-ca-federal-2025.md.
 */

import { coerceFacts, evaluate } from "@invaro/opentax-core";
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

const BASE = {
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
} as const;

const INCOMES = [15000, 30000, 60000, 85000, 150000, 300000];

describe.each([
  ["SK", "ca.sk.provincial_tax", [0n, 110300n, 438400n, 750900n, 1563400n, 3732900n]],
  ["MB", "ca.mb.provincial_tax", [0n, 153600n, 502900n, 821700n, 1882900n, null]],
  ["NB", "ca.nb.provincial_tax", [0n, 100100n, 478100n, 828100n, 1832800n, 4617600n]],
  ["NS", "ca.ns.provincial_tax", [0n, 160500n, 605800n, 1020900n, 2149300n, 5283000n]],
] as [string, string, (bigint | null)[]][])("%s tax (line 42800) against TaxTips.ca", (prov, target, expected) => {
  INCOMES.forEach((income, i) => {
    const want = expected[i];
    if (want === null) return; // MB $300,000 — see the disagreement above
    it(`$${income.toLocaleString()} → $${(Number(want) / 100).toLocaleString()}`, () => {
      expect(toDollar(cents({ ...BASE, province: prov, employmentIncome: income }, target))).toBe(want);
    });
  });
});

describe("Manitoba's income-tested basic personal amount", () => {
  const mb = (income: number, target: string): bigint => cents({ ...BASE, province: "MB", employmentIncome: income }, target);

  it("is the full $15,780 below the $200,000 threshold", () => {
    expect(mb(199000, "ca.mb.basic_personal_amount")).toBe(1578000n);
  });

  it("is nil at $400,000, exactly as the worksheet's shortcut states", () => {
    // The self-validation: $15,780 / ($15,780 / $200,000) = $200,000 of
    // excess, so nil falls at $200,000 + $200,000. The form says so
    // independently, which confirms the base and both thresholds.
    expect(mb(400000, "ca.mb.basic_personal_amount")).toBe(0n);
    expect(mb(450000, "ca.mb.basic_personal_amount")).toBe(0n);
  });

  it("falls linearly to exactly half at the midpoint", () => {
    expect(mb(300000, "ca.mb.basic_personal_amount")).toBe(789000n);
  });

  it("agrees with TaxTips at both ends, where the reading is not in dispute", () => {
    expect(toDollar(mb(199000, "ca.mb.provincial_tax"))).toBe(2735500n);
    expect(toDollar(mb(200000, "ca.mb.provincial_tax"))).toBe(2752900n);
    expect(toDollar(mb(400000, "ca.mb.provincial_tax"))).toBe(6403400n);
  });
});

describe("Saskatchewan's extra credit amounts", () => {
  it("adds a flat $2,028 senior supplementary amount on top of the age amount", () => {
    // Unlike the age amount above it, this one does not phase out, so a
    // high-income senior still gets it: $2,028 x 10.5% = $212.94.
    const young = cents({ ...BASE, province: "SK", employmentIncome: 150000 }, "ca.sk.non_refundable_credits");
    const senior = cents({ ...BASE, province: "SK", isAge65OrOlder: true, employmentIncome: 150000 }, "ca.sk.non_refundable_credits");
    expect(senior - young).toBe(21294n);
  });

  it("adds $7,704 for each dependent child under 19", () => {
    const none = cents({ ...BASE, province: "SK", employmentIncome: 60000 }, "ca.sk.non_refundable_credits");
    const three = cents({ ...BASE, province: "SK", employmentIncome: 60000, numDependentChildrenUnder19: 3 }, "ca.sk.non_refundable_credits");
    expect(three - none).toBe(242676n); // $23,112 x 10.5%
  });
});

describe("the Atlantic low-income reductions measure on FAMILY income", () => {
  it("New Brunswick gives a one-earner couple less than the amounts suggest", () => {
    // The couple claims TWICE the amounts — $1,604 against $802 — and still
    // ends up with LESS, because the taper runs on the family's combined
    // income. Single: $802 - 3% x ($25,000 - $21,920) = $709.60. Couple:
    // $1,604 - 3% x ($65,000 - $21,920) = $311.60. Measuring the taper on the
    // filer's own income instead would have given the couple the full $1,604.
    const single = cents({ ...BASE, province: "NB", employmentIncome: 25000 }, "ca.nb.low_income_tax_reduction");
    const couple = cents(
      { ...BASE, province: "NB", maritalStatus: "married", spouseNetIncome: 40000, employmentIncome: 25000 },
      "ca.nb.low_income_tax_reduction",
    );
    expect(single).toBe(70960n);
    expect(couple).toBe(31160n);
  });

  it("Nova Scotia's taper is steeper — gone by $27,000 for a single filer", () => {
    // $300 basic at 5% above $15,000 is exhausted after $6,000 of excess.
    expect(cents({ ...BASE, province: "NS", employmentIncome: 20000 }, "ca.ns.low_income_tax_reduction")).toBeGreaterThan(0n);
    expect(cents({ ...BASE, province: "NS", employmentIncome: 27000 }, "ca.ns.low_income_tax_reduction")).toBe(0n);
  });

  it("never exceeds the tax it reduces — a reduction, not a refund", () => {
    for (const [prov, red, tax] of [
      ["NB", "ca.nb.low_income_tax_reduction", "ca.nb.tax_before_reduction"],
      ["NS", "ca.ns.low_income_tax_reduction", "ca.ns.tax_before_reduction"],
    ] as const) {
      const facts = { ...BASE, province: prov, employmentIncome: 16000 };
      expect(cents(facts, red)).toBeLessThanOrEqual(cents(facts, tax));
    }
  });
});
