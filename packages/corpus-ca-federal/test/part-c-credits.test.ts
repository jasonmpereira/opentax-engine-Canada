/**
 * The Part C credits — applied against TAX rather than as amounts, so each is
 * worth its face value rather than a percentage of itself.
 *
 * THE MINIMUM TAX CARRYOVER IS THE ONLY ONE THAT CAN BE COMPUTED
 * PROVINCIALLY. Every jurisdiction takes a stated percentage of the SAME
 * federal figure (T1 line 40427), and the percentages follow no pattern —
 * Ontario 24.63%, BC 34.9%, Alberta 35%, Yukon 44.14%, NT and Nunavut 45%,
 * Saskatchewan and Manitoba 50%, New Brunswick 57%, Nova Scotia and PEI 57.5%,
 * Newfoundland 60%. Each is read from that province's own form.
 *
 * Yukon's is 44.14%, NOT the 43.9% that appears elsewhere on its form — that
 * figure is the T691 additional tax for minimum tax purposes, a different
 * line, and an earlier comment in this corpus confused the two.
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

const base = (province: string, extra: Record<string, unknown> = {}): Record<string, unknown> => ({
  province,
  maritalStatus: "single",
  birthYear: 1985,
  spouseNetIncome: 0,
  eligibleDependantNetIncome: 0,
  employmentIncome: 60000,
  ...extra,
});

const JURISDICTIONS: [string, string, bigint][] = [
  ["ON", "ca.on.provincial_tax", 24630n], //  24.63% of $1,000
  ["BC", "ca.bc.provincial_tax", 34900n], //  34.9%
  ["AB", "ca.ab.provincial_tax", 35000n], //  35%
  ["SK", "ca.sk.provincial_tax", 50000n], //  50%
  ["MB", "ca.mb.provincial_tax", 50000n], //  50%
  ["NB", "ca.nb.provincial_tax", 57000n], //  57%
  ["NS", "ca.ns.provincial_tax", 57500n], //  57.5%
  ["PE", "ca.pe.provincial_tax", 57500n], //  57.5%
  ["NL", "ca.nl.provincial_tax", 60000n], //  60%
  ["NT", "ca.nt.provincial_tax", 45000n], //  45%
  ["NU", "ca.nu.provincial_tax", 45000n], //  45%
  ["YT", "ca.yt.provincial_tax", 44140n], //  44.14%
];

describe("the provincial minimum tax carryover", () => {
  it.each(JURISDICTIONS)("%s takes its own percentage of federal line 40427", (province, target, worth) => {
    const delta = cents(base(province), target) - cents(base(province, { minimumTaxCarryoverAvailable: 1000 }), target);
    expect(delta).toBe(worth);
  });

  it("uses twelve different percentages of one shared federal figure", () => {
    expect(new Set(JURISDICTIONS.map(([, , w]) => w.toString())).size).toBe(9);
  });
});

describe("the attested provincial Part C credits", () => {
  it.each(JURISDICTIONS)("%s applies the political contribution credit at face value", (province, target) => {
    const delta =
      cents(base(province), target) - cents(base(province, { provincialPoliticalContributionCredit: 300 }), target);
    expect(delta).toBe(30000n);
  });

  it("applies the labour-sponsored and foreign tax credits too", () => {
    for (const fact of ["provincialLabourSponsoredCredit", "provincialForeignTaxCredit"]) {
      const delta = cents(base("SK"), "ca.sk.provincial_tax") - cents(base("SK", { [fact]: 500 }), "ca.sk.provincial_tax");
      expect(delta).toBe(50000n);
    }
  });

  it("never drives provincial tax below nil", () => {
    expect(cents(base("BC", { provincialPoliticalContributionCredit: 99999 }), "ca.bc.provincial_tax")).toBe(0n);
  });
});

describe("Ontario's health premium survives the Part C credits", () => {
  it("is not reducible — a filer whose Ontario tax is nil still pays it", () => {
    // The premium is added AFTER every reduction, so the Part C credits are
    // applied INSIDE it. Wrapping the whole sum would let a political
    // contribution credit erase part of a premium the province still charges.
    const facts = base("ON", { employmentIncome: 30000, provincialPoliticalContributionCredit: 5000 });
    expect(cents(facts, "ca.on.provincial_tax")).toBe(cents(facts, "ca.on.health_premium"));
    expect(cents(facts, "ca.on.health_premium")).toBe(30000n);
  });
});

describe("the federal political contribution credit", () => {
  const fed = (contributions: number): bigint =>
    cents(base("ON", { politicalContributionsFederal: contributions }), "ca.federal.political_contribution_credit");

  it("gives 75% of the first $400", () => {
    expect(fed(400)).toBe(30000n);
    expect(fed(200)).toBe(15000n);
  });

  it("reproduces the worksheet's printed running totals exactly", () => {
    // The self-validation: CRA states each tier as a rate AND as a base
    // amount, and the two agree only under exact accumulation.
    expect(fed(750)).toBe(47500n); //  $300 + 50% x $350
    expect(fed(1000)).toBe(55833n); //  $475 + 33.33% x $250 = $558.325, rounded half-up
  });

  it("caps at $650", () => {
    expect(fed(1275)).toBe(64998n); //  33.33%, not a true third, so just under
    expect(fed(5000)).toBe(65000n);
  });

  it("reduces federal tax at face value", () => {
    const none = cents(base("ON"), "ca.federal.net_tax");
    const gave = cents(base("ON", { politicalContributionsFederal: 400 }), "ca.federal.net_tax");
    expect(none - gave).toBe(30000n);
  });
});
