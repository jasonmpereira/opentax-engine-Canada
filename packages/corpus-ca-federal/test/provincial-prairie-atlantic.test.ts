/**
 * Saskatchewan, Manitoba, New Brunswick and Nova Scotia — validated against
 * TaxTips.ca. SK, NB and NS agree 6/6. Manitoba agrees at five of six, and
 * the sixth is a genuine disagreement recorded below rather than a defect.
 *
 * THE MANITOBA DISAGREEMENT IS RESOLVED — IN THIS ENGINE'S FAVOUR, and by
 * the statute rather than by argument. The Income Tax Act (Manitoba),
 * C.C.S.M. c. I10, s. 4.6(3.0.1) is headed "Reduced amount if income exceeds
 * $200,000" and reduces the basic personal amount by A x (B / $200,000),
 * where A is the $15,780 amount set by para. 4.6(3)(c) and B is "the lesser
 * of (a) $200,000; and (b) the amount by which the individual's income for
 * the year exceeds $200,000". B's own $200,000 cap is what makes the amount
 * reach nil at exactly $400,000 and go no further.
 *
 * CRA's Worksheet MB428 says the same thing three ways — $15,780 below
 * $200,000, nil at $400,000 or more, and the calculation in between — with
 * read-only fields carrying base $15,780 and the $200,000 threshold at BOTH
 * line 3 and line 5.
 *
 * TaxTips' CALCULATOR still differs strictly inside the range (about $10 of
 * tax at $300,000), implying 8% per dollar rather than the statute's 7.89%.
 * Three independent sources say otherwise, including TaxTips itself:
 *   - TaxTips' own Manitoba rates page states $15,780 "reaches zero when net
 *     income is $400,000 and above";
 *   - EY and Sun Life both put the effect at "0.85% on ordinary income" over
 *     the range, with "$1,704" of credit eliminated. $15,780 x 10.8% is
 *     $1,704.24, and $1,704.24 / $200,000 is 0.852%.
 * An 8% reduction would eliminate $1,728 at 0.864% and reach nil at
 * $397,250. TaxTips' calculator disagrees with TaxTips' own rates page.
 *
 * The $300,000 checkpoint below is therefore asserted against the STATUTE,
 * not against the oracle — the one place in this suite where they part.
 *
 * SOURCE: TaxTips.ca Canadian Income Tax Calculator, https://www.taxtips.ca —
 * verification only; see docs/validation/taxtips-ca-federal-2025.md.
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

const BASE = {
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
} as const;

const INCOMES = [15000, 30000, 60000, 85000, 150000, 300000];

describe.each([
  ["SK", "ca.sk.provincial_tax", [0n, 110300n, 438400n, 750900n, 1563400n, 3732900n]],
  ["MB", "ca.mb.provincial_tax", [0n, 153600n, 502900n, 821700n, 1882900n, 4578100n]],
  ["NB", "ca.nb.provincial_tax", [0n, 100100n, 478100n, 828100n, 1832800n, 4617600n]],
  ["NS", "ca.ns.provincial_tax", [0n, 160500n, 605800n, 1020900n, 2149300n, 5283000n]],
] as [string, string, bigint[]][])("%s tax (line 42800) against TaxTips.ca", (prov, target, expected) => {
  INCOMES.forEach((income, i) => {
    const want = expected[i];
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

  it("follows s. 4.6(3.0.1) inside the range, where TaxTips' calculator does not", () => {
    // $45,781.38, against TaxTips' $45,792. See the header: the statute, the
    // CRA worksheet and TaxTips' own rates page all give the figure below.
    expect(mb(300000, "ca.mb.provincial_tax")).toBe(4578138n);
  });

  it("caps B at $200,000, so the amount is nil above $400,000 and never negative", () => {
    // s. 4.6(3.0.1)'s B is "the lesser of (a) $200,000; and (b) the amount by
    // which the individual's income for the year exceeds $200,000".
    expect(mb(1000000, "ca.mb.basic_personal_amount")).toBe(0n);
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
