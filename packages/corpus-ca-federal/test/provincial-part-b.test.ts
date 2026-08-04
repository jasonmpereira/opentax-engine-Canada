/**
 * The shared provincial Part B block — and the two defects that made it
 * necessary.
 *
 * Ontario and British Columbia were each written out longhand, and each got
 * the same two things wrong in the same way:
 *
 *  1. THE AGE AMOUNT WAS GIVEN AT ITS FULL MAXIMUM regardless of income. Every
 *     province's Worksheet 428 line 58080 phases it out at 15% of net income
 *     above a per-province threshold, exactly as federal s. 118(2) does. The
 *     federal rule had this right; both provincial copies did not, so every
 *     senior above the threshold was over-credited.
 *  2. THE PENSION AMOUNT WAS GATED ON BEING 65. s. 118(3), which the provinces
 *     mirror, has no age condition — it is simply the lesser of the maximum
 *     and eligible pension income. A 60-year-old drawing an RPP annuity was
 *     denied the credit outright.
 *
 * Neither was reachable from the original TaxTips sweep, which used a filer
 * born in 1985 with no pension income. They were found by reading Alberta's
 * worksheet while building the third province, and confirmed against TaxTips
 * with a senior case afterwards.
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

const SENIOR = {
  maritalStatus: "single",
  birthYear: 1955,
  isAge65OrOlder: true,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
} as const;

describe("the age amount phases out, as TaxTips confirms", () => {
  // Ontario: $6,223 maximum over a $46,330 threshold at 5.05%.
  // BC:      $5,799 maximum over a $43,169 threshold at 5.06%.
  const CASES: [string, string, number, bigint][] = [
    ["ON", "ca.on.provincial_tax", 40000, 101200n], //  under threshold — full amount
    ["ON", "ca.on.provincial_tax", 60000, 306700n], //  partial
    ["ON", "ca.on.provincial_tax", 90000, 617300n], //  fully phased out
    ["BC", "ca.bc.provincial_tax", 40000, 104800n],
    ["BC", "ca.bc.provincial_tax", 60000, 249900n],
    ["BC", "ca.bc.provincial_tax", 90000, 497500n],
  ];
  for (const [prov, target, income, taxtips] of CASES) {
    it(`${prov} senior at $${income.toLocaleString()} → $${(Number(taxtips) / 100).toLocaleString()}`, () => {
      expect(toDollar(cents({ ...SENIOR, province: prov, employmentIncome: income }, target))).toBe(taxtips);
    });
  }

  it("is fully exhausted once 15% of the excess reaches the maximum", () => {
    // BC: $5,799 / 15% = $38,660 of excess, so nil at $43,169 + $38,660 =
    // $81,829. Above that a senior pays exactly what a non-senior pays.
    const senior = cents({ ...SENIOR, province: "BC", employmentIncome: 90000 }, "ca.bc.provincial_tax");
    const younger = cents(
      { ...SENIOR, isAge65OrOlder: false, birthYear: 1985, province: "BC", employmentIncome: 90000 },
      "ca.bc.provincial_tax",
    );
    expect(senior).toBe(younger);
  });
});

describe("the pension amount is NOT age-gated", () => {
  it("a 60-year-old with pension income gets the provincial credit", () => {
    // s. 118(3) is the lesser of the maximum and eligible pension income, with
    // no age condition. Ontario's maximum is $1,762, worth $88.98 at 5.05%.
    const base = { province: "ON", maritalStatus: "single", birthYear: 1965, isAge65OrOlder: false, employmentIncome: 60000 };
    const without = cents(base, "ca.on.non_refundable_credits");
    const withPension = cents({ ...base, taxablePensionIncome: 5000 }, "ca.on.non_refundable_credits");
    expect(withPension - without).toBe(8898n); // 1,762 x 5.05%
  });

  it("is capped at the province's maximum, not the pension received", () => {
    const base = { province: "BC", maritalStatus: "single", birthYear: 1965, isAge65OrOlder: false, employmentIncome: 60000 };
    const small = cents({ ...base, taxablePensionIncome: 400 }, "ca.bc.non_refundable_credits");
    const large = cents({ ...base, taxablePensionIncome: 50000 }, "ca.bc.non_refundable_credits");
    const none = cents(base, "ca.bc.non_refundable_credits");
    expect(small - none).toBe(2024n); //  400 x 5.06% — the pension, being under the cap
    expect(large - none).toBe(5060n); //  1,000 x 5.06% — BC's maximum
  });
});

describe("the provincial caregiver and transfer lines", () => {
  const at = (province: string, target: string, extra: Record<string, unknown> = {}): bigint =>
    cents({ ...SENIOR, isAge65OrOlder: false, birthYear: 1985, province, employmentIncome: 60000, ...extra }, target);

  const JURISDICTIONS: [string, string, number][] = [
    ["AB", "ca.ab.provincial_tax", 40000], //  8%     of $5,000
    ["BC", "ca.bc.provincial_tax", 25300], //  5.06%
    ["ON", "ca.on.provincial_tax", 25250], //  5.05%
    ["SK", "ca.sk.provincial_tax", 52500], //  10.5%
    ["NS", "ca.ns.provincial_tax", 43950], //  8.79%
  ];

  it.each(JURISDICTIONS)("%s credits the caregiver amount at its own rate", (province, target, worth) => {
    const delta = at(province, target) - at(province, target, { provincialCaregiverAmount: 5000 });
    expect(delta).toBe(BigInt(worth));
  });

  it.each(JURISDICTIONS)("%s credits the disability transferred from a dependant", (province, target, worth) => {
    const delta = at(province, target) - at(province, target, { provincialDisabilityTransferredAmount: 5000 });
    expect(delta).toBe(BigInt(worth));
  });

  it("gives NO line 58200 to Ontario or British Columbia", () => {
    // Both fold the infirm-dependant amount into a single combined caregiver
    // amount — Ontario at line 58185, BC at 58175 — so claiming 58200 there
    // would be double-counting.
    for (const [province, target] of [["ON", "ca.on.provincial_tax"], ["BC", "ca.bc.provincial_tax"]] as const) {
      expect(at(province, target, { provincialInfirmDependantAmount: 5000 })).toBe(at(province, target));
    }
  });

  it("gives NO line 58600 to Ontario, Alberta or Saskatchewan", () => {
    // None of the three Forms 428 carries a tuition transfer from a child.
    for (const [province, target] of [
      ["ON", "ca.on.provincial_tax"],
      ["AB", "ca.ab.provincial_tax"],
      ["SK", "ca.sk.provincial_tax"],
    ] as const) {
      expect(at(province, target, { provincialTuitionTransferredAmount: 5000 })).toBe(at(province, target));
    }
    // But BC does have it.
    expect(at("BC", "ca.bc.provincial_tax", { provincialTuitionTransferredAmount: 5000 })).toBeLessThan(
      at("BC", "ca.bc.provincial_tax"),
    );
  });

  it("routes Yukon to the FEDERAL caregiver amounts, not the provincial facts", () => {
    // Yukon's lines 58170/58180/58189 read "amount from line 30425 / 30450 /
    // 30500 of your return", so the attested provincial caregiver fact does
    // nothing there while the federal one flows through at 6.4%.
    const plain = at("YT", "ca.yt.provincial_tax");
    expect(at("YT", "ca.yt.provincial_tax", { provincialCaregiverAmount: 5000 })).toBe(plain);
    expect(plain - at("YT", "ca.yt.provincial_tax", { numInfirmChildrenUnder18: 2 })).toBe(34394n); // $5,374 x 6.4%
  });

  it("gives Yukon the federal eligible dependant amount at line 58160", () => {
    const plain = at("YT", "ca.yt.provincial_tax");
    expect(plain - at("YT", "ca.yt.provincial_tax", { hasEligibleDependant: true })).toBeGreaterThan(0n);
  });
});
