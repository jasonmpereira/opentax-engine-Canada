/**
 * Provincial and territorial tax — T1 line 42800, dispatched on the
 * `province` fact.
 *
 * Every jurisdiction's Form 428 lands on the same T1 line, so a caller should
 * not have to know that an Ontario return needs `ca.on.provincial_tax` and a
 * Yukon one `ca.yt.provincial_tax`. This rule is the single entry point; the
 * per-jurisdiction rules remain addressable for anyone who wants to inspect
 * one directly.
 *
 * The dispatch relies on `match` evaluating LAZILY — only the selected branch
 * runs. That is what makes the Quebec refusal conditional rather than fatal:
 * an Ontario return never touches the Quebec branch, so it computes normally.
 *
 * QUEBEC IS OUT OF SCOPE BY DESIGN, not by omission. Quebec is the only
 * province that does not levy its personal income tax through the T1 at all —
 * a Quebec resident files a separate provincial return, the TP-1, with Revenu
 * Québec. There is no Form QC428 and no line 42800 amount for them. That
 * arrangement is exactly why the federal Quebec abatement (s. 120(2), T1 line
 * 44000) exists, and this corpus already computes that. Returning nil here
 * would be wrong in a way that looks right: a Quebec filer does owe provincial
 * tax, just not on this form.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });

export const provincialDispatchRules: Rule[] = [
  {
    id: "ca.provincial_tax",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Provincial or territorial tax (T1 line 42800)",
    citation: {
      source: "CRA form 5006-R (2025) Step 6; provincial and territorial Forms 428",
      section: "T1 line 42800",
      url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package.html",
      excerpt:
        "Provincial or territorial tax (attach Form 428, even if the result is \"0\") 42800 [T1 Step 6, an addend of line 43500 Total payable]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "match",
      on: fact("province"),
      cases: [
        { when: "AB", value: rule("ca.ab.provincial_tax") },
        { when: "BC", value: rule("ca.bc.provincial_tax") },
        { when: "MB", value: rule("ca.mb.provincial_tax") },
        { when: "NB", value: rule("ca.nb.provincial_tax") },
        { when: "NL", value: rule("ca.nl.provincial_tax") },
        { when: "NS", value: rule("ca.ns.provincial_tax") },
        { when: "NT", value: rule("ca.nt.provincial_tax") },
        { when: "NU", value: rule("ca.nu.provincial_tax") },
        { when: "ON", value: rule("ca.on.provincial_tax") },
        { when: "PE", value: rule("ca.pe.provincial_tax") },
        { when: "SK", value: rule("ca.sk.provincial_tax") },
        { when: "YT", value: rule("ca.yt.provincial_tax") },
        {
          when: "QC",
          value: {
            kind: "unsupported",
            reason:
              "Quebec levies its personal income tax through a separate provincial return (form TP-1) filed with Revenu Québec, not through T1 line 42800. There is no Form QC428 and no line 42800 amount for a Quebec resident, which is precisely why the federal Quebec abatement under ITA s. 120(2) exists — and this corpus does compute that, as ca.federal.quebec_abatement. Reporting nil here would understate a Quebec filer's total tax while looking like a valid answer.",
            authority: {
              url: "https://www.revenuquebec.ca/en/citizens/income-tax-return/",
              cite: "Revenu Québec, Income Tax Return (TP-1)",
              needed:
                "Model the TP-1 as its own corpus with its own rules and parameters. It is a different return with different brackets, credits and definitions, not a Form 428 variant, so nothing in this file could be parameterised to produce it.",
            },
          },
        },
      ],
    },
  },
];
