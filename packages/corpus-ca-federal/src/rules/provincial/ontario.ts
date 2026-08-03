/**
 * Ontario tax — Form ON428 (5006-C), T1 line 42800.
 *
 * ONTARIO IS THE HARDEST PROVINCE, which is why it is first: it is the only
 * one carrying BOTH a surtax and a health premium, plus a tax reduction that
 * works backwards from the tax otherwise payable. If the architecture survives
 * Ontario, the remaining eleven are largely parameter swaps.
 *
 * The order in Part C is load-bearing and not intuitive:
 *
 *   tax on taxable income          Part A, brackets
 *   − non-refundable credits       Part B, at 5.05%
 *   = line 53
 *   + SURTAX                       computed on line 53, BEFORE the dividend
 *                                  tax credit is subtracted
 *   − dividend tax credit
 *   − tax reduction                twice the reduction amount, less the tax
 *   − LIFT credit, foreign credit
 *   + HEALTH PREMIUM               added last, and NOT reduced by anything
 *   = Ontario tax
 *
 * The surtax is computed BEFORE the dividend tax credit comes off (lines 62-68
 * precede line 70), so a dividend-heavy return pays surtax on tax it will not
 * ultimately owe. That is genuinely what the form does, and getting the order
 * wrong would understate the surtax.
 *
 * The HEALTH PREMIUM is not a tax on income in any ordinary sense — it is a
 * step function of taxable income with six flat plateaus joined by short
 * phase-in ramps, and it is added AFTER every reduction. A filer whose Ontario
 * tax is nil still pays it.
 *
 * All amounts from Form ON428 (2025); the bracket table is pinned in
 * docs/parameters/ty2025-provincial-brackets.json and, like the federal table,
 * needs accumulate "exact" — CRA's printed cumulative column only reconciles
 * that way.
 */

import type { Expr, Rule } from "@invaro/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });
const c = (dollars: number): string => String(BigInt(dollars) * 100n);

const ON428 = {
  source: "Ontario Taxation Act, 2007, S.O. 2007, c. 11, Sch. A; CRA form ON428 (5006-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/ontario.html",
};

const excess = (left: Expr, right: Expr): Expr => ({ kind: "max0", arg: { kind: "sub", left, right } });

export const ontarioRules: Rule[] = [
  {
    id: "ca.on.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario tax on taxable income (ON428 Part A)",
    citation: { ...ON428, section: "Taxation Act, 2007, s. 6", excerpt: "Ontario tax on taxable income [ON428 Part A, five bands: 5.05%, 9.15%, 11.16%, 12.16%, 13.16%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // accumulate "exact" for the same reason as the federal table: CRA's
    // printed cumulative column reconciles only under exact accumulation.
    // Ontario's third band prints $7,510.09; per-band rounding gives .08.
    formula: {
      kind: "brackets",
      base: rule("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "505", den: "10000" } },
        { threshold: c(52886), rate: { num: "915", den: "10000" } },
        { threshold: c(105775), rate: { num: "1116", den: "10000" } },
        { threshold: c(150000), rate: { num: "1216", den: "10000" } },
        { threshold: c(220000), rate: { num: "1316", den: "10000" } },
      ],
    },
  },
  {
    id: "ca.on.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario non-refundable tax credits (ON428 Part B, line 61500)",
    citation: { ...ON428, section: "Taxation Act, 2007, ss. 9-21", excerpt: "Ontario non-refundable tax credits [ON428 Part B — amounts totalled at line 44 and multiplied by the 5.05% Ontario rate at line 45; donations are credited separately at 5.05% and 11.16%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      basicPersonal: { value: c(12747), type: "money" },
      ageMax: { value: c(6223), type: "money" },
      spouseBase: { value: c(11905), type: "money" },
      spouseMax: { value: c(10823), type: "money" },
      pensionMax: { value: c(1762), type: "money" },
      disability: { value: c(10298), type: "money" },
      medicalCeiling: { value: c(2885), type: "money" },
      donationFirstTier: { value: c(200), type: "money" },
    },
    // Ontario mirrors the federal Part B shape but with its OWN amounts and
    // its own 5.05% rate — none of the federal figures carries over. The
    // spouse amount has a base of $11,905 and a MAXIMUM CLAIM of $10,823,
    // which are different numbers doing different jobs: the base is reduced by
    // the spouse's income, and the result is then capped.
    //
    // The age amount's own income phase-out uses Worksheet ON428 and is not
    // modelled; the maximum is applied where the age condition is met.
    formula: {
      kind: "add",
      args: [
        {
          kind: "mulRate",
          base: {
            kind: "add",
            args: [
              { kind: "param", name: "basicPersonal" },
              { kind: "if", cond: fact("isAge65OrOlder"), then: { kind: "param", name: "ageMax" }, else: money("0") },
              // GATED ON ACTUALLY HAVING A SPOUSE. Without this a single
              // filer, whose spouseNetIncome defaults to 0, collects the full
              // $10,823 spouse amount — worth $546.56 of Ontario credit, and
              // it cascades into the surtax because the surtax is computed on
              // tax after credits. Caught by the TaxTips comparison, which
              // showed our surtax short by ~$306 at two different incomes:
              // 0.56 x $546.56 is $306.07, and the 56% is the combined
              // marginal surtax rate above the second tier.
              {
                kind: "if",
                cond: {
                  kind: "or",
                  args: [
                    { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "married" } },
                    { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "common-law" } },
                  ],
                },
                then: {
                  kind: "min",
                  args: [
                    { kind: "param", name: "spouseMax" },
                    excess({ kind: "param", name: "spouseBase" }, fact("spouseNetIncome")),
                  ],
                },
                else: money("0"),
              },
              {
                kind: "if",
                cond: fact("hasEligibleDependant"),
                then: {
                  kind: "min",
                  args: [
                    { kind: "param", name: "spouseMax" },
                    excess({ kind: "param", name: "spouseBase" }, fact("eligibleDependantNetIncome")),
                  ],
                },
                else: money("0"),
              },
              { kind: "if", cond: fact("isAge65OrOlder"), then: { kind: "min", args: [{ kind: "param", name: "pensionMax" }, fact("taxablePensionIncome")] }, else: money("0") },
              { kind: "if", cond: fact("hasDisabilityTaxCert"), then: { kind: "param", name: "disability" }, else: money("0") },
              fact("cppContributionsPaid"),
              fact("eiPremiumsPaid"),
              fact("studentLoanInterest"),
              fact("tuitionFees"),
              // Medical: expenses less the LESSER of $2,885 and 3% of net
              // income — the same shape as federal but Ontario's own ceiling.
              excess(
                fact("medicalExpenses"),
                {
                  kind: "min",
                  args: [
                    { kind: "param", name: "medicalCeiling" },
                    { kind: "mulRate", base: rule("ca.federal.net_income"), rate: { num: "3", den: "100" }, round: "half-up" },
                  ],
                },
              ),
            ],
          },
          rate: { num: "505", den: "10000" },
          round: "half-up",
        },
        // Donations, credited at Ontario's own two rates rather than the
        // Part B rate: 5.05% on the first $200 and 11.16% above it.
        {
          kind: "mulRate",
          base: { kind: "min", args: [{ kind: "param", name: "donationFirstTier" }, rule("ca.federal.total_gifts")] },
          rate: { num: "505", den: "10000" },
          round: "half-up",
        },
        {
          kind: "mulRate",
          base: excess(rule("ca.federal.total_gifts"), { kind: "param", name: "donationFirstTier" }),
          rate: { num: "1116", den: "10000" },
          round: "half-up",
        },
      ],
    },
  },
  {
    id: "ca.on.tax_before_surtax",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario tax before surtax (ON428 line 53)",
    citation: { ...ON428, section: "Taxation Act, 2007, s. 6", excerpt: "Line 51 minus line 52 (if negative, enter \"0\") [ON428 Part C]" },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: excess(rule("ca.on.tax_on_taxable_income"), rule("ca.on.non_refundable_credits")),
  },
  {
    id: "ca.on.surtax",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario surtax (ON428 lines 63-68)",
    citation: { ...ON428, section: "Taxation Act, 2007, s. 3", excerpt: "Complete lines 66 to 68 if the amount on line 65 is more than $5,710 … (Line 65 − $5,710) × 20% … (Line 65 − $7,307) × 36% [ON428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      tier1: { value: c(5710), type: "money" },
      tier2: { value: c(7307), type: "money" },
    },
    // TWO CUMULATIVE TIERS, not alternatives: above $7,307 both apply, so the
    // marginal surtax rate there is 56%, not 36%. Reading them as a choice —
    // which the layout invites — would understate a high-income Ontario return
    // substantially.
    //
    // Computed on line 65, which is tax BEFORE the dividend tax credit.
    formula: {
      kind: "add",
      args: [
        { kind: "mulRate", base: excess(rule("ca.on.tax_before_surtax"), { kind: "param", name: "tier1" }), rate: { num: "20", den: "100" }, round: "half-up" },
        { kind: "mulRate", base: excess(rule("ca.on.tax_before_surtax"), { kind: "param", name: "tier2" }), rate: { num: "36", den: "100" }, round: "half-up" },
      ],
    },
  },
  {
    id: "ca.on.tax_reduction",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario tax reduction (ON428 lines 74-80)",
    citation: { ...ON428, section: "Taxation Act, 2007, s. 7", excerpt: "Basic reduction … Reduction for dependent children born in 2007 or later: Number of dependent children × $544 … Amount from line 77 above × 2 … Line 78 minus line 79 (if negative, enter \"0\") [ON428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      basicReduction: { value: c(294), type: "money" },
      perChild: { value: c(544), type: "money" },
    },
    // IT WORKS BACKWARDS. The reduction is TWICE the reduction amount LESS the
    // tax otherwise payable — so it is largest at zero tax and falls to nil
    // once tax reaches twice the amount. It cannot exceed the tax, because
    // line 81 floors at nil.
    //
    // Only the higher-income spouse may claim the child amounts; no fact
    // expresses which spouse is higher for this purpose beyond spouseNetIncome,
    // so the children are counted for whoever files. Stated, not hidden.
    formula: {
      kind: "min",
      args: [
        rule("ca.on.tax_after_dividend_credit"),
        excess(
          {
            kind: "mulRate",
            base: {
              kind: "add",
              args: [
                { kind: "param", name: "basicReduction" },
                { kind: "mulInt", base: { kind: "param", name: "perChild" }, count: fact("numDependantsUnder19") },
                { kind: "mulInt", base: { kind: "param", name: "perChild" }, count: fact("numChildrenWithDisabilityCert") },
              ],
            },
            rate: { num: "2", den: "1" },
            round: "half-up",
          },
          rule("ca.on.tax_after_dividend_credit"),
        ),
      ],
    },
  },
  {
    id: "ca.on.tax_after_dividend_credit",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario tax after surtax and the dividend tax credit (ON428 line 71)",
    citation: { ...ON428, section: "Taxation Act, 2007, ss. 3, 20", excerpt: "Line 62 plus line 68 … minus the Ontario dividend tax credit [ON428 Part C lines 69-71]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Ontario dividend tax credit rates, Taxation Act s. 20: 10% of the
    // grossed-up eligible dividend and 2.9863% of the non-eligible. Literals
    // rather than named parameters — mulRate takes a RateLit and
    // RuleParameter carries only money/int/bool/enum.
    //
    // The surtax is added BEFORE this credit is taken off, which is why the
    // two are separate rules in this order rather than one expression.
    formula: excess(
      { kind: "add", args: [rule("ca.on.tax_before_surtax"), rule("ca.on.surtax")] },
      {
        kind: "add",
        args: [
          { kind: "mulRate", base: rule("ca.federal.taxable_eligible_dividends"), rate: { num: "10", den: "100" }, round: "half-up" },
          { kind: "mulRate", base: rule("ca.federal.taxable_non_eligible_dividends"), rate: { num: "29863", den: "1000000" }, round: "half-up" },
        ],
      },
    ),
  },
  {
    id: "ca.on.health_premium",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario health premium (ON428 line 89)",
    citation: { ...ON428, section: "Taxation Act, 2007, s. 2.2", excerpt: "Ontario health premium [ON428 line 89 chart: nil to $20,000; 6% of the excess to a $300 plateau; 6% to $450; 25% to $600; 25% to $750; 25% to a $900 maximum]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // NOT A TAX ON INCOME in any ordinary sense: six flat plateaus joined by
    // short phase-in ramps, added AFTER every reduction and credit. A filer
    // whose Ontario tax is nil still pays it, which is why it sits outside the
    // max0 in `provincial_tax` rather than inside it.
    //
    // Expressed as a plateau plus a ramp rather than a bracket table, because
    // that is what it is — the ramps are 6% and 25%, and between them the
    // amount does not move at all.
    formula: (() => {
      const ti = rule("ca.federal.taxable_income");
      const ramp = (from: number, rate: [string, string], base: number): Expr => ({
        kind: "add",
        args: [
          money(c(base)),
          { kind: "mulRate", base: excess(ti, money(c(from))), rate: { num: rate[0], den: rate[1] }, round: "half-up" },
        ],
      });
      const under = (limit: number, then: Expr, otherwise: Expr): Expr => ({
        kind: "if",
        cond: { kind: "cmp", op: "le", left: ti, right: money(c(limit)) },
        then,
        else: otherwise,
      });
      return under(20000, money("0"),
        under(25000, ramp(20000, ["6", "100"], 0),
        under(36000, money(c(300)),
        under(38500, ramp(36000, ["6", "100"], 300),
        under(48000, money(c(450)),
        under(48600, ramp(48000, ["25", "100"], 450),
        under(72000, money(c(600)),
        under(72600, ramp(72000, ["25", "100"], 600),
        under(200000, money(c(750)),
        under(200600, ramp(200000, ["25", "100"], 750),
        money(c(900))))))))))));
    })(),
  },
  {
    id: "ca.on.lift_credit",
    version: 1,
    jurisdiction: "ca.on",
    title: "Low-income Individuals and Families Tax (LIFT) credit (Schedule ON428-A, line 62140)",
    citation: {
      ...ON428,
      section: "Taxation Act, 2007, s. etc.; CRA Schedule ON428-A (5006-A, 2025)",
      excerpt:
        "Amount from line 10100 of your return plus line 10400 … multiplied by the percentage from line 4 (maximum $875) … Individual income threshold [$32,500] … Applicable rate [5%] … Line 14 minus line 19 (if negative, enter \"0\"). Enter this amount on line 62140 of your Form ON428. [Schedule ON428-A Part A]",
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      maxCredit: { value: c(875), type: "money" },
      individualThreshold: { value: c(32500), type: "money" },
      familyThreshold: { value: c(65000), type: "money" },
    },
    // A NON-REFUNDABLE credit that can wipe out Ontario tax entirely for a
    // low-income worker, which is why omitting it showed up immediately: at
    // $30,000 of employment income the whole $871 of Ontario tax vanished,
    // leaving only the health premium. That was the single failing checkpoint
    // in the first TaxTips comparison of this file.
    //
    // The maximum is 5.05% of EMPLOYMENT income (lines 10100 + 10400) capped
    // at $875 — so it is keyed to working income, not total income, and a
    // pensioner with the same net income gets nothing.
    //
    // Schedule ON428-A Part B, for a filer with a spouse, reduces by the
    // GREATER of the individual and family excesses rather than the sum.
    //
    // Adjusted net income here adds back the UCCB and RDSP repayments and
    // removes UCCB and RDSP income. None is modelled or expressible, so net
    // income is an exact proxy on every return this corpus can express.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "min",
          args: [
            { kind: "param", name: "maxCredit" },
            {
              kind: "mulRate",
              base: { kind: "add", args: [fact("employmentIncome"), fact("selfEmploymentIncome")] },
              rate: { num: "505", den: "10000" },
              round: "half-up",
            },
          ],
        },
        right: {
          kind: "mulRate",
          base: {
            kind: "if",
            cond: {
              kind: "or",
              args: [
                { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "married" } },
                { kind: "cmp", op: "eq", left: fact("maritalStatus"), right: { kind: "enum", value: "common-law" } },
              ],
            },
            // Part B: the GREATER of the two excesses, not their sum.
            then: {
              kind: "max",
              args: [
                excess(rule("ca.federal.net_income"), { kind: "param", name: "individualThreshold" }),
                excess(
                  { kind: "add", args: [rule("ca.federal.net_income"), fact("spouseNetIncome")] },
                  { kind: "param", name: "familyThreshold" },
                ),
              ],
            },
            else: excess(rule("ca.federal.net_income"), { kind: "param", name: "individualThreshold" }),
          },
          rate: { num: "5", den: "100" },
          round: "half-up",
        },
      },
    },
  },
  {
    id: "ca.on.provincial_tax",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario tax (ON428 line 90, T1 line 42800)",
    citation: { ...ON428, section: "Taxation Act, 2007", excerpt: "Ontario tax: Line 88 plus line 89. Enter this amount on line 42800 of your return. [ON428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // The health premium is ADDED after the floor, not inside it — a filer
    // with nil Ontario tax still pays the premium.
    //
    // Not modelled: the provincial foreign tax credit (T2036), the community
    // food program donation credit for farmers, the Ontario minimum tax
    // carryover, and tax on split income. The LIFT credit IS modelled — see
    // ca.on.lift_credit above; leaving it out was the one failing checkpoint
    // in the first TaxTips comparison.
    formula: {
      kind: "add",
      args: [
        excess(
          excess(rule("ca.on.tax_after_dividend_credit"), rule("ca.on.tax_reduction")),
          rule("ca.on.lift_credit"),
        ),
        rule("ca.on.health_premium"),
      ],
    },
  },
];
