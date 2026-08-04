/**
 * The final five — Northwest Territories, Nunavut, Yukon, Prince Edward
 * Island and Newfoundland and Labrador. All 6/6 against TaxTips.ca, with one
 * defect found and fixed along the way.
 *
 * THE ORACLE EARNED ITS KEEP AGAIN, in Yukon. Every income was high by
 * exactly $93.74 — a constant, which is the signature of a missing flat
 * amount rather than a wrong rate. Yukon's Part B carries the CANADA
 * EMPLOYMENT AMOUNT at line 21, and it is the ONLY Form 428 in Canada that
 * does: a grep across all twelve forms finds it once. Nothing in the shared
 * Part B builder would ever have supplied it, and no other province's
 * validation could have surfaced it.
 *
 * Yukon is unusual in a second way. Its Part B states no amounts of its own —
 * every line reads "amount from line 30000 of your return", "line 30100",
 * "line 31400" — so it INHERITS the federal amounts along with the
 * s. 118(1.1) and s. 118(2) phase-outs, rather than running its own.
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
  ["NT", "ca.nt.provincial_tax", [0n, 71700n, 270400n, 485400n, 1210300n, 3282700n]],
  ["NU", "ca.nu.provincial_tax", [0n, 42900n, 178800n, 353800n, 890000n, 2545300n]],
  ["YT", "ca.yt.provincial_tax", [0n, 79400n, 278200n, 503200n, 1155200n, 3032400n]],
  ["PE", "ca.pe.provincial_tax", [0n, 145800n, 536700n, 937100n, 2075800n, 4925800n]],
  ["NL", "ca.nl.provincial_tax", [0n, 162200n, 517400n, 879900n, 1902500n, 4732900n]],
] as [string, string, bigint[]][])("%s tax (line 42800) against TaxTips.ca", (prov, target, expected) => {
  INCOMES.forEach((income, i) => {
    it(`$${income.toLocaleString()} → $${(Number(expected[i]) / 100).toLocaleString()}`, () => {
      expect(toDollar(cents({ ...BASE, province: prov, employmentIncome: income }, target))).toBe(expected[i]);
    });
  });
});

describe("Yukon inherits the federal amounts", () => {
  it("carries the Canada employment amount — alone among the twelve forms", () => {
    // $1,471 x 6.4% = $94.14 at every income, which is why omitting it showed
    // up as a CONSTANT $93.74 error rather than a proportional one.
    const employed = cents({ ...BASE, province: "YT", employmentIncome: 60000 }, "ca.yt.non_refundable_credits");
    // Compared against INTEREST income, not self-employment: the same $60,000
    // of net income and the same Part B ladder, but no employment. Self-
    // employment would also pull in the Schedule 8 CPP amounts and stop
    // isolating the one line under test.
    const unearned = cents({ ...BASE, province: "YT", employmentIncome: 0, interestIncome: 60000 }, "ca.yt.non_refundable_credits");
    expect(employed - unearned).toBe(9414n);
  });

  it("inherits the federal basic personal amount phase-out, not a flat figure", () => {
    // s. 118(1.1) trims the federal BPA from $16,129 to $14,538 across the
    // top bracket. No other jurisdiction's Part B moves with income this way.
    const low = cents({ ...BASE, province: "YT", employmentIncome: 60000 }, "ca.yt.non_refundable_credits");
    const high = cents({ ...BASE, province: "YT", employmentIncome: 300000 }, "ca.yt.non_refundable_credits");
    expect(low).toBeGreaterThan(high);
  });
});

describe("Nunavut's Part C volunteer credit", () => {
  it("is worth its full $722, not 4% of it, because it reduces TAX", () => {
    const none = cents({ ...BASE, province: "NU", employmentIncome: 60000 }, "ca.nu.provincial_tax");
    const ff = cents({ ...BASE, province: "NU", employmentIncome: 60000, volunteerFirefighterHours: 200 }, "ca.nu.provincial_tax");
    expect(none - ff).toBe(72200n);
  });

  it("counts hours of BOTH kinds toward one 200-hour threshold", () => {
    // s. 118.06(2)(a) requires 200 hours "each of which is an hour of (i)
    // eligible volunteer firefighting service ... or (ii) eligible search and
    // rescue volunteer service", so the two add. Neither 120 nor 90 qualifies
    // alone; together they do, and the credit is still one $722.
    const at = (ff: number, sar: number): bigint =>
      cents({ ...BASE, province: "NU", employmentIncome: 60000, volunteerFirefighterHours: ff, searchAndRescueVolunteerHours: sar }, "ca.nu.provincial_tax");
    expect(at(120, 0)).toBe(at(0, 0));
    expect(at(120, 90)).toBe(at(200, 0));
    expect(at(0, 0) - at(120, 90)).toBe(72200n);
  });
});

describe("Newfoundland's low-income reduction moves the THRESHOLD", () => {
  it("shifts the taper right by $16,532 when a spouse is claimed", () => {
    // $23,928 becomes $40,460. At $40,000 of family income that is the whole
    // difference between nothing and the full amount: the single filer is
    // $16,072 past their threshold, which at 16% wipes out all $997, while
    // the married filer has not reached theirs at all.
    const single = { ...BASE, province: "NL", employmentIncome: 40000 };
    const married = { ...BASE, province: "NL", maritalStatus: "married", spouseNetIncome: 0, employmentIncome: 40000 };
    expect(cents(single, "ca.nl.low_income_tax_reduction")).toBe(0n);
    expect(cents(married, "ca.nl.low_income_tax_reduction")).toBe(155400n);
  });

  it("never exceeds $1,554, nor the tax it reduces", () => {
    // The three amounts sum to $2,111 but line 98 caps them at $1,554, and
    // the reduction is then capped again at the tax. The second cap is the
    // binding one across most of the range, because a filer claiming all
    // three amounts also carries three lots of Part B credit.
    for (const income of [20000, 30000, 40000, 45000, 60000]) {
      for (const extra of [{}, { maritalStatus: "married", spouseNetIncome: 0 }, { maritalStatus: "married", spouseNetIncome: 0, hasEligibleDependant: true }]) {
        const facts = { ...BASE, province: "NL", employmentIncome: income, ...extra };
        const reduction = cents(facts, "ca.nl.low_income_tax_reduction");
        expect(reduction).toBeLessThanOrEqual(155400n);
        expect(reduction).toBeLessThanOrEqual(cents(facts, "ca.nl.tax_before_reduction"));
      }
    }
  });
});

describe("Prince Edward Island's reduction is the only age-sensitive one", () => {
  const pe = (facts: Record<string, unknown>): bigint =>
    cents({ ...BASE, province: "PE", ...facts }, "ca.pe.low_income_tax_reduction");

  it("gives the full $350 basic reduction at the $22,650 base", () => {
    expect(pe({ employmentIncome: 22650 })).toBe(35000n);
  });

  it("tapers it at 5% of income above the base", () => {
    // $350 - 5% x ($25,000 - $22,650) = $232.50.
    expect(pe({ employmentIncome: 25000 })).toBe(23250n);
  });

  it("adds $250 for being 65 — no other province's reduction does", () => {
    // At $30,000 the basic $350 alone is gone ($367.50 of taper), so what
    // survives is exactly the age amount less the overhang:
    // $350 + $250 - $367.50 = $232.50.
    expect(pe({ employmentIncome: 30000 })).toBe(0n);
    expect(pe({ employmentIncome: 30000, isAge65OrOlder: true })).toBe(23250n);
  });

  it("adds $300 for each dependent child", () => {
    const one = pe({ employmentIncome: 30000, numDependentChildrenUnder19: 1 });
    const three = pe({ employmentIncome: 30000, numDependentChildrenUnder19: 3 });
    expect(three - one).toBe(60000n);
  });

  it("never exceeds the tax it reduces", () => {
    for (const income of [15000, 22650, 25000, 30000, 40000]) {
      const facts = { ...BASE, province: "PE", employmentIncome: income, isAge65OrOlder: true };
      expect(cents(facts, "ca.pe.low_income_tax_reduction")).toBeLessThanOrEqual(
        cents(facts, "ca.pe.tax_before_reduction"),
      );
    }
  });
});

describe("the Yukon First Nations income tax credit refuses", () => {
  const YT = { ...BASE, province: "YT", employmentIncome: 60000 };

  it("refuses for a settlement-land resident rather than ignoring the credit", () => {
    // Form YT432 abates a SHARE of both Yukon and federal tax under the
    // First Nation's self-government agreement. Reporting a Yukon figure
    // computed as though it did not exist would be a large, plausible, wrong
    // number.
    expect(() =>
      cents({ ...YT, isYukonFirstNationsSettlementLandResident: true }, "ca.yt.provincial_tax"),
    ).toThrow();
  });

  it("leaves every other Yukon return alone — the refusal is CONDITIONAL", () => {
    expect(cents(YT, "ca.yt.provincial_tax")).toBe(278185n);
  });

  it("carries a resolvable link to the form that would close it", () => {
    try {
      cents({ ...YT, isYukonFirstNationsSettlementLandResident: true }, "ca.yt.provincial_tax");
      expect.unreachable("should refuse");
    } catch (e) {
      expect((e as Error).message).toContain("yt432");
    }
  });
});
