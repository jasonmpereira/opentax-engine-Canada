/**
 * The dependant, caregiver, volunteer and transfer credits — every one of
 * which was MISSING from the federal ladder until 2026-08-03, and every one of
 * which understated a credit and so OVERSTATED tax.
 *
 * THE WORST WAS THE ELIGIBLE DEPENDANT AMOUNT (line 30400). It was modelled in
 * all twelve provincial Forms 428 in this corpus and in no federal rule, so a
 * single parent got provincial relief and no federal relief — $16,129 of
 * amount, $2,338.71 of credit at the 14.5% appropriate percentage.
 *
 * VALIDATED INDIRECTLY, and the indirection is the point. TaxTips' calculator
 * derives lines 30300/30400 itself from marital status and spouse income —
 * they are read-only output cells, not inputs — so an eligible-dependant claim
 * cannot be forced into it. But paras. 118(1)(a) and (b) are arithmetically
 * IDENTICAL, both being "basic personal amount + $2,687 if infirm − the
 * person's net income", so validating the married case validates the shared
 * computation. TaxTips gives $3,967 federal and $2,731 Ontario for a filer at
 * $60,000 with a nil-income spouse; this engine gives $3,966.79 and $2,731.38,
 * and returns exactly the same pair for the eligible-dependant case.
 */

import { coerceFacts, evaluate, NotModeledError } from "@invaro/opentax-core";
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

const SINGLE = {
  province: "ON",
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
  employmentIncome: 60000,
} as const;
const MARRIED = { ...SINGLE, maritalStatus: "married" } as const;
const WITH_DEPENDANT = { ...SINGLE, hasEligibleDependant: true } as const;

describe("the eligible dependant amount (line 30400)", () => {
  it("matches the spousal claim exactly — the paragraphs share their arithmetic", () => {
    expect(cents(WITH_DEPENDANT, "ca.federal.net_tax")).toBe(cents(MARRIED, "ca.federal.net_tax"));
    expect(cents(WITH_DEPENDANT, "ca.on.provincial_tax")).toBe(cents(MARRIED, "ca.on.provincial_tax"));
  });

  it("agrees with TaxTips on the equivalent married case", () => {
    expect(toDollar(cents(MARRIED, "ca.federal.net_tax"))).toBe(396700n);
    expect(toDollar(cents(MARRIED, "ca.on.provincial_tax"))).toBe(273100n);
  });

  it("is worth $2,338.71 of federal credit at a nil-income dependant", () => {
    expect(cents(SINGLE, "ca.federal.net_tax") - cents(WITH_DEPENDANT, "ca.federal.net_tax")).toBe(233871n);
  });

  it("is reduced dollar-for-dollar by the dependant's income", () => {
    const earning = { ...WITH_DEPENDANT, eligibleDependantNetIncome: 6129 };
    expect(cents(earning, "ca.federal.eligible_dependant_amount")).toBe(1000000n);
  });

  it("adds $2,687 where the dependant is infirm", () => {
    const infirm = { ...WITH_DEPENDANT, eligibleDependantIsInfirm: true };
    expect(cents(infirm, "ca.federal.eligible_dependant_amount") - cents(WITH_DEPENDANT, "ca.federal.eligible_dependant_amount")).toBe(268700n);
  });

  it("is NOT available to someone claiming the spouse amount", () => {
    // para. (b) opens "in the case of an individual who does not claim a
    // deduction for the year because of paragraph 118(1)(a)". Without the gate
    // a married filer would collect both.
    const both = { ...MARRIED, hasEligibleDependant: true };
    expect(cents(both, "ca.federal.eligible_dependant_amount")).toBe(0n);
    expect(cents(both, "ca.federal.net_tax")).toBe(cents(MARRIED, "ca.federal.net_tax"));
  });
});

describe("the spouse amount's infirm augment (element C)", () => {
  it("adds $2,687 of amount, worth $389.61 of credit", () => {
    const infirm = { ...MARRIED, spouseIsDependentDueToInfirmity: true };
    expect(cents(infirm, "ca.federal.spouse_amount") - cents(MARRIED, "ca.federal.spouse_amount")).toBe(268700n);
    // $2,687 x 14.5% is $389.615 on its own, but the credit rate is applied
    // ONCE to the summed amounts and rounded there — as the return does at
    // line 35000 — so the marginal effect is a cent under the figure you get
    // by rounding the component in isolation. Rounding per component would
    // drift from CRA's arithmetic on every return.
    expect(cents(MARRIED, "ca.federal.net_tax") - cents(infirm, "ca.federal.net_tax")).toBe(38961n);
  });
});

describe("the Canada caregiver amounts", () => {
  it("tops the spousal claim up to $8,601 rather than stacking on it", () => {
    // Schedule 5 line 4 subtracts what was already claimed at line 30300, so a
    // nil-income spouse — whose line 30300 claim is already $18,816 — gets
    // nothing more at line 30425.
    const infirm = { ...MARRIED, spouseIsDependentDueToInfirmity: true };
    expect(cents(infirm, "ca.federal.canada_caregiver_amount_spouse_or_dependant")).toBe(0n);
  });

  it("bites where the spouse's income has eaten the line 30300 claim", () => {
    // Spouse income $22,000: line 30300 is nil ($16,129 + $2,687 < $22,000),
    // and line 30425 gives min($8,601, $28,798 − $22,000) = $6,798.
    const facts = { ...MARRIED, spouseNetIncome: 22000, spouseIsDependentDueToInfirmity: true };
    expect(cents(facts, "ca.federal.spouse_amount")).toBe(0n);
    expect(cents(facts, "ca.federal.canada_caregiver_amount_spouse_or_dependant")).toBe(679800n);
  });

  it("is capped at $8,601 however low the dependant's income", () => {
    const facts = { ...SINGLE, hasEligibleDependant: true, eligibleDependantNetIncome: 19000, eligibleDependantIsInfirm: true, eligibleDependantIsAge18OrOlder: true };
    expect(cents(facts, "ca.federal.canada_caregiver_amount_spouse_or_dependant")).toBe(860100n);
  });

  it("gives $2,687 per infirm child under 18, with no income test", () => {
    const facts = { ...SINGLE, numInfirmChildrenUnder18: 3 };
    expect(cents(facts, "ca.federal.canada_caregiver_amount_infirm_children")).toBe(806100n);
  });
});

describe("the volunteer credits are ONE credit", () => {
  it("gives $6,000 for firefighting", () => {
    expect(cents({ ...SINGLE, isVolunteerFirefighter: true }, "ca.federal.volunteer_service_amount")).toBe(600000n);
  });

  it("gives $6,000, not $12,000, to someone who does both", () => {
    // s. 118.07(2)(c): the search and rescue claim is available only to an
    // individual who "has not deducted an amount under section 118.06".
    const both = { ...SINGLE, isVolunteerFirefighter: true, isSearchAndRescueVolunteer: true };
    expect(cents(both, "ca.federal.volunteer_service_amount")).toBe(600000n);
  });

  it("is worth $870 of federal tax", () => {
    const ff = { ...SINGLE, isVolunteerFirefighter: true };
    expect(cents(SINGLE, "ca.federal.net_tax") - cents(ff, "ca.federal.net_tax")).toBe(87000n);
  });
});

describe("the flat and attested amounts", () => {
  it("gives a flat $10,000 home buyers' amount", () => {
    expect(cents({ ...SINGLE, claimsHomeBuyersAmount: true }, "ca.federal.home_buyers_amount")).toBe(1000000n);
  });

  it("caps home accessibility expenses at $20,000", () => {
    expect(cents({ ...SINGLE, homeAccessibilityExpenses: 35000 }, "ca.federal.home_accessibility_amount")).toBe(2000000n);
    expect(cents({ ...SINGLE, homeAccessibilityExpenses: 8000 }, "ca.federal.home_accessibility_amount")).toBe(800000n);
  });

  it("passes the attested transfers straight through", () => {
    expect(cents({ ...SINGLE, tuitionAmountTransferredFromChild: 5000 }, "ca.federal.tuition_transferred_amount")).toBe(500000n);
    expect(cents({ ...SINGLE, disabilityAmountTransferredFromDependant: 9000 }, "ca.federal.disability_transferred_amount")).toBe(900000n);
  });

  it("allows a transfer from a spouse only where there IS a spouse", () => {
    expect(cents({ ...SINGLE, amountsTransferredFromSpouse: 4000 }, "ca.federal.amounts_transferred_from_spouse")).toBe(0n);
    expect(cents({ ...MARRIED, amountsTransferredFromSpouse: 4000 }, "ca.federal.amounts_transferred_from_spouse")).toBe(400000n);
  });
});

describe("adoption expenses refuse rather than guess the indexed cap", () => {
  it("refuses when expenses are claimed", () => {
    expect(() => cents({ ...SINGLE, adoptionExpenses: 12000 }, "ca.federal.net_tax")).toThrow(NotModeledError);
  });

  it("costs an ordinary return nothing — the refusal is CONDITIONAL", () => {
    expect(cents(SINGLE, "ca.federal.adoption_expenses_amount")).toBe(0n);
    expect(cents(SINGLE, "ca.federal.net_tax")).toBeGreaterThan(0n);
  });

  it("carries a resolvable link to what would close it", () => {
    try {
      cents({ ...SINGLE, adoptionExpenses: 12000 }, "ca.federal.adoption_expenses_amount");
      expect.unreachable("adoption should refuse");
    } catch (e) {
      expect((e as NotModeledError).message).toContain("https://www.canada.ca");
    }
  });
});
