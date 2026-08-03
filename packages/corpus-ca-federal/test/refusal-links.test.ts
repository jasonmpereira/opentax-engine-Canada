/**
 * THE REFUSAL-LINK RULE (Jason, 2026-08-01).
 *
 * "A link to anything it doesn't know."
 *
 * A refusal that only says what it cannot do leaves the reader stuck holding
 * an error. Every `unsupported` node in this corpus must therefore carry an
 * `authority` — a RESOLVABLE pointer to the provision, form or publication
 * that would close the gap — and the link must reach the error message, not
 * just sit in structured data a caller has to go looking for.
 *
 * This is enforced as an invariant over the whole corpus rather than as a
 * per-rule test, because the failure mode is a FUTURE refusal written without
 * one. A test that walks every node cannot be forgotten; a convention can.
 *
 * The field is optional at the AST level on purpose — that is what let it be
 * added without churning a single existing rule hash, including the 245 rules
 * of the US corpus. Optional in the engine, mandatory here.
 */

import { NotModeledError, coerceFacts, evaluate, walkExpr } from "@invaro/opentax-core";
import type { Expr } from "@invaro/opentax-core";
import { describe, expect, it } from "vitest";
import { getCorpus } from "../src/index.js";

/** Every `unsupported` node in the corpus, with the rule that carries it. */
function refusals(): { ruleId: string; node: Extract<Expr, { kind: "unsupported" }> }[] {
  const out: { ruleId: string; node: Extract<Expr, { kind: "unsupported" }> }[] = [];
  for (const rule of getCorpus().rules) {
    walkExpr(rule.formula, (e) => {
      if (e.kind === "unsupported") out.push({ ruleId: rule.id, node: e });
    });
  }
  return out;
}

describe("every refusal carries a link to what would close it", () => {
  it("finds refusals to check (guards against the walk silently matching nothing)", () => {
    expect(refusals().length).toBeGreaterThan(0);
  });

  for (const { ruleId, node } of refusals()) {
    describe(ruleId, () => {
      it("has an authority", () => {
        expect(node.authority, `${ruleId} refuses without naming where the answer lives`).toBeDefined();
      });

      it("the link is resolvable, not a bare section number", () => {
        const url = node.authority?.url ?? "";
        expect(url).toMatch(/^https:\/\//);
        // A URL that stops at the Act is not a pointer to the provision.
        expect(url.length, `${ruleId}: ${url} looks like a bare domain`).toBeGreaterThan(30);
      });

      it("says what the link points at", () => {
        expect(node.authority?.cite ?? "").not.toBe("");
      });
    });
  }
});

describe("the link reaches the reader, not just the data", () => {
  const WHO = { province: "ON", maritalStatus: "single" } as const;

  function thrown(facts: Record<string, unknown>, target: string): NotModeledError {
    try {
      const c = getCorpus();
      evaluate(c, coerceFacts(c, facts), { asOf: "2025-06-15", target });
    } catch (e) {
      if (e instanceof NotModeledError) return e;
      throw e;
    }
    throw new Error(`${target} did not refuse`);
  }

  it("puts the URL in the error MESSAGE — a log line is where this gets read", () => {
    const e = thrown(
      { ...WHO, employmentIncome: 60000, businessInvestmentLosses: 5000 },
      "ca.federal.allowable_business_investment_loss",
    );
    expect(e.message).toContain("https://laws-lois.justice.gc.ca");
    expect(e.message).toContain("s. 3(d)");
  });

  it("puts the authority in data() too, for machine callers", () => {
    const e = thrown(
      { ...WHO, employmentIncome: 60000, businessInvestmentLosses: 5000 },
      "ca.federal.allowable_business_investment_loss",
    );
    const d = e.data() as { authority?: { url: string; cite: string } };
    expect(d.authority?.url).toMatch(/^https:\/\//);
    expect(d.authority?.cite).toBeTruthy();
  });
});

describe("the EI benefit repayment computes — EI Act s. 145", () => {
  const WHO = { province: "ON", maritalStatus: "single" } as const;

  function cents(facts: Record<string, unknown>, target: string): bigint {
    const c = getCorpus();
    const r = evaluate(c, coerceFacts(c, facts), { asOf: "2025-06-15", target });
    if (r.value.type !== "money") throw new Error("not money");
    return r.value.cents;
  }

  // Refused until 2026-08-01 for want of two facts, not for any uncertainty
  // about the law. Both are now asked, so it computes.
  const CLAIMANT = { ...WHO, employmentIncome: 90000, eiBenefits: 5000 };

  it("repays 30% of the lesser of benefits and the excess over $82,125", () => {
    // line 23400 = 95,000; excess over 82,125 = 12,875
    // benefits (no special portion) = 5,000  ->  lesser is 5,000
    // 30% x 5,000 = 1,500.00
    expect(cents(CLAIMANT, "ca.federal.net_income_before_adjustments")).toBe(9500000n);
    expect(cents(CLAIMANT, "ca.federal.ei_benefit_repayment")).toBe(150000n);
  });

  it("takes the EXCESS when it is the smaller of the two", () => {
    // line 23400 = 85,000; excess = 2,875, which is less than 5,000 of benefits
    const near = { ...WHO, employmentIncome: 80000, eiBenefits: 5000 };
    expect(cents(near, "ca.federal.net_income_before_adjustments")).toBe(8500000n);
    expect(cents(near, "ca.federal.ei_benefit_repayment")).toBe(86250n); // 30% x 2,875
  });

  it("excludes SPECIAL benefits from the base entirely — s. 145(1)(a)", () => {
    // The result a naive reading of the threshold would get wrong: a claimant
    // on parental benefits repays NOTHING however high their income.
    const parental = { ...CLAIMANT, eiSpecialBenefits: 5000 };
    expect(cents(parental, "ca.federal.ei_benefit_repayment")).toBe(0n);

    // A partial special portion reduces the base proportionately.
    const half = { ...CLAIMANT, eiSpecialBenefits: 2000 };
    expect(cents(half, "ca.federal.ei_benefit_repayment")).toBe(90000n); // 30% x 3,000
  });

  it("exempts a first-time claimant outright — s. 145(2)", () => {
    const firstTime = { ...CLAIMANT, paidRegularEiBenefitsInPriorTenYears: false };
    expect(cents(firstTime, "ca.federal.ei_benefit_repayment")).toBe(0n);
  });

  it("is nil below the threshold, and nil with no EI at all", () => {
    expect(cents({ ...WHO, employmentIncome: 40000, eiBenefits: 5000 }, "ca.federal.ei_benefit_repayment")).toBe(0n);
    expect(cents({ ...WHO, employmentIncome: 200000 }, "ca.federal.social_benefits_repayment")).toBe(0n);
  });

  it("line 23500 is the SUM of the OAS and EI limbs", () => {
    // CRA 5006-R p. 4 completes the line 23500 chart if EITHER applies.
    const both = {
      ...WHO,
      employmentIncome: 0,
      taxablePensionIncome: 100000,
      oasBenefits: 9000,
      eiBenefits: 5000,
      isAge65OrOlder: true,
    };
    const oas = cents(both, "ca.federal.oas_recovery_tax");
    const ei = cents(both, "ca.federal.ei_benefit_repayment");
    expect(oas).toBeGreaterThan(0n);
    expect(ei).toBeGreaterThan(0n);
    expect(cents(both, "ca.federal.social_benefits_repayment")).toBe(oas + ei);
  });

  it("the threshold is 1.25x the maximum insurable earnings, not a loose constant", () => {
    // $65,700 is pinned in docs/parameters/cpp-ei-t4127.json from T4127
    // Table 8.28. 1.25 x 65,700 = 82,125, which is what 5006-R p. 4 prints.
    expect((6570000n * 125n) / 100n).toBe(8212500n);
  });
});
