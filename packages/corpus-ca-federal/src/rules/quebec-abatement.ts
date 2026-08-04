/**
 * Refundable Quebec abatement — T1 line 44000. MODELLED as of 2026-08-01.
 *
 * ── IT IS NOT A LINE-42000 COMPONENT ──
 * The abatement was once treated as an unmodelled ADDITIVE part of net federal
 * tax, which made the completeness guard refuse every Quebec return. That was
 * wrong. ITA s. 120(2) deems the amount "to have been paid ... on account of
 * the individual's tax", and CRA puts it at line 44000 in Step 6, inside
 * "total credits" — applied AFTER net federal tax, and refundable.
 * `ca.federal.net_tax` is therefore CORRECT as computed for a Quebec resident;
 * this is a separate line, not a reduction of that one.
 *
 * ── WHERE 16.5% COMES FROM ──
 * The figure appears in NO primary text, and that is the point of this rule.
 * ITA s. 120(2) gives 3%. The Federal-Provincial Fiscal Arrangements Act
 * (R.S.C. 1985, c. F-8) Part VI supplies the rest: s. 26 defines "tax
 * abatement" as precisely the percentage figure used in ITA s. 120(2), and
 * s. 27(1) directs that it be increased by BOTH unit numbers that follow —
 * 8.5 under s. 27(2) and 5 under s. 27(3). So 3 + 8.5 + 5 = 16.5, determined
 * by two Acts read together rather than by administrative practice. FPFAA
 * s. 24.7 corroborates the 13.5 internally, computing the equalized tax
 * transfer with a factor of 13.5/(100 − 9.143).
 *
 * Both Acts are now committed: the ITA at
 * docs/sources/ita-consolidated-2026-06-14.xml and the FPFAA at
 * docs/sources/fpfaa-consolidated-2026-03-31.xml, each verified byte-for-byte
 * against the Justice Canada mirror. Every excerpt below was pulled from those
 * files with tools/lims-chunker, not written from memory.
 *
 * ── THE BASE IS NOT NET TAX ──
 * ITA s. 120(4) defines "tax otherwise payable" as the GREATER of the
 * s. 127.51 minimum amount and regular tax — which is why this rule was gated
 * on the alternative minimum tax and could not be written before it. That
 * maximum is `ca.federal.tax_otherwise_payable`. CRA states the same thing
 * operationally at T691 Part 6 footnote 14: "Use the amount on line 7 as your
 * basic federal tax (instead of line 42900 of your return) when you calculate
 * any refundable Quebec or Yukon First Nations abatement."
 *
 * ── TWO THINGS THIS RULE ASSUMES, STATED ──
 * 1. THE STATUTE NEVER NAMES QUEBEC. FPFAA s. 27(1) triggers on "an agreement
 *    ... entered into with a province under section 3 of the Established
 *    Programs (Interim Arrangements) Act", a 1970 Act that is repealed and
 *    absent from the mirror. (Do not go looking for `eng/acts/E-8.xml` — the
 *    mirror has one, and it is the Energy Monitoring Act, an unrelated
 *    statute that now occupies that chapter letter.) That Quebec is the only
 *    province which entered such an agreement is corroborated only from
 *    secondary sources. This rule therefore gates on residency, which is what
 *    CRA's line 44000 does, rather than on a claim that the statute says
 *    "Quebec".
 * 2. APPORTIONMENT IS NOW ASKED, NOT ASSUMED (2026-08-01). s. 120(2)
 *    apportions: the abatement bears the same relation to 3% of tax otherwise
 *    payable as income earned in the province bears to income for the year.
 *    "Income earned in the year in a province" is determined under prescribed
 *    rules (s. 120(4); ITR Part XXVI), and a filer with a permanent
 *    establishment outside Quebec allocates on Form T2203.
 *
 *    This rule ASSUMED that ratio was always 1, which overstated the abatement
 *    for a Quebec resident carrying on business elsewhere. Note that asking
 *    for the province of residence does NOT fix this: residence decides WHO
 *    qualifies for the abatement, never the RATIO. Those are different
 *    questions, and conflating them is the easy mistake here.
 *
 *    So the corpus now asks — but only of filers it concerns. An ordinary
 *    employee reports no out-of-province establishment, the ratio stays 1,
 *    and no extra question is put to them.
 */

import type { Expr, Rule } from "@opencantax/opentax-core";

const fact = (factId: string): Expr => ({ kind: "fact", factId });
const rule = (ruleId: string): Expr => ({ kind: "rule", ruleId });
const money = (cents: string): Expr => ({ kind: "money", cents });

export const quebecAbatementRules: Rule[] = [
  {
    id: "ca.federal.quebec_abatement",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Refundable Quebec abatement (line 44000)",
    citation: {
      source:
        "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 120(2), 120(4); Federal-Provincial Fiscal Arrangements Act, R.S.C. 1985, c. F-8, ss. 26, 27",
      section: "ITA s. 120(2); FPFAA ss. 26-27",
      url: "https://laws-lois.justice.gc.ca/eng/acts/F-8/section-27.html",
      excerpt:
        "Each individual is deemed to have paid, in prescribed manner and on prescribed dates, on account of the individual's tax under this Part for a taxation year an amount that bears the same relation to 3% of the tax otherwise payable under this Part by the individual for the year that (a) the individual's income earned in the year in a province that, on January 1, 1973, was a province providing schooling allowances within the meaning of the Youth Allowances Act … bears to (b) the individual's income for the year [ITA s. 120(2)] … tax abatement means the percentage that is applied to the tax otherwise payable under this Part within the meaning assigned by subsection 120(4) of the Income Tax Act to determine the amount that is deemed by subsection 120(2) of that Act to have been paid by an individual on account of the individual's tax for a taxation year [FPFAA s. 26] … the tax abatement applicable for the 1977 and subsequent taxation years shall be increased … by adding to the percentage figure of the tax abatement both of the unit numbers set out in subsections (2) and (3) [FPFAA s. 27(1)] … There shall be added 8.5 units … [s. 27(2)] … There shall be added 5 units … [s. 27(3)]",
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The 16.5% is the literal below rather than a named parameter: `mulRate`
    // takes a RateLit, and RuleParameter carries only money/int/bool/enum, so
    // a rate cannot be a named parameter here. Held as an exact rational —
    // 16.5% = 33/200 — never a float. Its derivation is 3 (ITA s. 120(2)) +
    // 8.5 (FPFAA s. 27(2)) + 5 (FPFAA s. 27(3)), and the citation excerpt
    // above carries all three limbs verbatim so a proof shows the arithmetic.
    formula: {
      kind: "if",
      cond: { kind: "cmp", op: "eq", left: fact("province"), right: { kind: "enum", value: "QC" } },
      then: {
        // s. 120(2) APPORTIONS: the abatement bears the same relation to 16.5%
        // of tax otherwise payable as income earned in the province bears to
        // income for the year. For a filer with no establishment outside the
        // province that ratio is 1 and the multiplication is the whole story —
        // which is every ordinary employee, and why the question is not asked
        // of them. Only a filer reporting an out-of-province establishment
        // (Form T2203) pays the division.
        kind: "if",
        cond: fact("hasPermanentEstablishmentOutsideProvince"),
        then: {
          // 16.5% x tax x (income in province / total income), exact — mulDiv
          // multiplies before dividing, so no intermediate rounding.
          kind: "mulDiv",
          a: {
            kind: "mulRate",
            base: rule("ca.federal.tax_otherwise_payable"),
            rate: { num: "33", den: "200" },
            round: "half-up",
          },
          b: fact("incomeEarnedInProvinceOfResidence"),
          c: rule("ca.federal.total_income"),
          round: "half-up",
        },
        else: {
          kind: "mulRate",
          base: rule("ca.federal.tax_otherwise_payable"),
          rate: { num: "33", den: "200" },
          round: "half-up",
        },
      },
      else: money("0"),
    },
  },
];
