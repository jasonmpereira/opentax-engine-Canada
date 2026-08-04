/**
 * OpenCanTax — the Canadian tax oracle for AI agents, over the Model Context
 * Protocol (transport-agnostic server factory).
 *
 * The contract for the model: NEVER compute tax yourself — call these tools.
 * Every answer is derived from a content-addressed corpus of cited rules,
 * ships its assumptions, and is independently re-verifiable.
 *
 * RETARGETED TO CANADA on 2026-08-03. Six US-shaped tools were removed rather
 * than left advertising a capability the corpus no longer has:
 *
 *   calculate_business_tax, calculate_fiduciary_tax   no Canadian corpus
 *   determine_dependent                               the s. 152 tests are US
 *   is_tipped_occupation                              a US tips deduction
 *   compare_filing_statuses                           Canada has no filing-
 *                                                     status election; marital
 *                                                     status is a fact, not a
 *                                                     choice between returns
 *   compute_state_return                              redundant. US states are
 *                                                     separate corpora that had
 *                                                     to be composed; Canada's
 *                                                     provincial tax is IN this
 *                                                     corpus, and
 *                                                     ca.provincial_tax
 *                                                     dispatches on the
 *                                                     province fact. Ask
 *                                                     compute_return for it.
 *
 * packages/compose (California, Illinois and New York composers — note that
 * its ca.ts is CALIFORNIA, not Canada) and packages/corpus-us-federal are
 * left on disk untouched; only this surface changed.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { evaluate, OpenTaxError, parseDollars } from "@opencantax/opentax-core";
import { factCheck, findCliffs, lookupParameters, searchRules } from "@opencantax/opentax-solve";
import {
  buildFactsValidated,
  corpus,
  factsObjectParam,
  individualNestedShape,
  money,
} from "./schema.js";

function ok(payload: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(payload, null, 2) }] };
}

function fail(err: unknown) {
  const payload =
    err instanceof OpenTaxError
      ? { ok: false, error: err.toJSON() }
      : { ok: false, error: { code: "ERROR", message: String((err as Error)?.message ?? err) } };
  return {
    content: [{ type: "text" as const, text: JSON.stringify(payload, null, 2) }],
    isError: true,
  };
}

const fmt = (cents: bigint) => {
  const sign = cents < 0n ? "-" : "";
  let abs = cents < 0n ? -cents : cents;
  const dollars = (abs / 100n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}$${dollars}.${(abs % 100n).toString().padStart(2, "0")}`;
};

// ---------------------------------------------------------------------------

/** Build a fully-registered opentax MCP server (one per transport/session). */
export function createServer(): McpServer {
const server = new McpServer({ name: "opencantax", version: "0.1.0" });

server.registerTool(
  "calculate_tax",
  {
    description:
      "Compute US federal INDIVIDUAL income tax (or balance due if withholding is given) from a content-addressed corpus of cited rules. NEVER estimate tax yourself — call this, and report ONLY numbers returned by oracle calls made with the real facts (never hand-check or approximate a line the oracle can compute: your recalled parameters may be stale). Negative result = refund. Returns the answer, every assumption made, and hashes that let anyone re-verify the full derivation offline. Facts are grouped (filing, income, retirement, credits, …) — fill the groups that apply; unknown keys are rejected, and the engine names any missing fact the target needs. When source documents CONFLICT on a value, do not silently pick one: compute both branches, disclose the conflict and your choice; an interview/confirmation answer (rollover, conversion, taxable-amount screens) usually reflects taxpayer intent better than a payer form's box code — prefer it and disclose. That heuristic covers FACTS only: LEGAL classifications (qualifying child vs other dependent, filing status, SSTB) follow the statute's tests, not intake checkbox labels — a generic 'claim dependent credit' flag does not convert a qualifying child into an ODC dependent. TRANSCRIBE documented amounts as given even when they look anomalous (e.g. state withholding in a no-income-tax state): disclose the anomaly, never delete or 'correct' a documented number from outside knowledge. If you believe an oracle result is wrong, report the ORACLE's number and note your dissent — never substitute your own: the corpus is primary-source-verified and your recollection is not. Business entities → calculate_business_tax; estates/trusts → calculate_fiduciary_tax; § 152 dependency → determine_dependent.",
    inputSchema: z.object(individualNestedShape).strict(),
  },
  async (args: Record<string, unknown>) => {
    try {
      const { facts, asOf, target, documentNotes } = buildFactsValidated(args);
      const { value, proof } = evaluate(corpus, facts, { asOf, target });
      const cents = value.type === "money" ? value.cents : 0n;
      return ok({
        ok: true,
        target,
        asOf,
        answer: fmt(cents),
        valueCents: cents.toString(),
        ...(documentNotes.length ? { documentNotes } : {}),
        meaning:
          target === "ca.federal.refund_or_balance_owing"
            ? cents < 0n
              ? "refund expected at filing"
              : "balance due at filing"
            : cents < 0n
              ? "net refund (refundable credits exceed tax)"
              : "net federal income tax",
        assumptions: proof.assumptions,
        corpusMerkleRoot: proof.corpus.merkleRoot,
        artifactHash: proof.artifactHash,
        note: "Tell the user about any assumptions that may not match their situation. This is computation with citations, not tax advice.",
      });
    } catch (err) {
      return fail(err);
    }
  },
);

server.registerTool(
  "compute_return",
  {
    description:
      "Compute the COMPLETE T1 bottom-line set in one call — total income (15000), net income (23600), taxable income (26000), net federal tax (42000), provincial or territorial tax (42800), total payable (43500), total credits (48200) and the refund (48400) or balance owing (48500), plus the benefits a return drives: the Canada Child Benefit, the GST/HST credit and the Canada Workers Benefit. Takes the SAME input as calculate_tax. Never assemble return lines by hand — this tool is the return. NOTE: line 42800 dispatches on the province, so a QUEBEC return REFUSES here rather than reporting nil; Quebec levies its personal income tax through a separate TP-1 filed with Revenu Québec, and this corpus does not model it. Supplying incomeTaxDeducted is what makes the refund and balance-owing lines meaningful.",
    inputSchema: z.object(individualNestedShape).strict(),
  },
  async (args: Record<string, unknown>) => {
    try {
      const { facts, asOf } = buildFactsValidated(args);
      const get = (target: string): bigint => {
        const { value } = evaluate(corpus, facts, { asOf, target });
        return value.type === "money" ? value.cents : 0n;
      };
      const line = (n: string, target: string) => ({ line: n, cents: get(target).toString(), formatted: fmt(get(target)) });
      return ok({
        ok: true,
        asOf,
        corpusMerkleRoot: corpus.merkleRoot,
        return: [
          line("15000", "ca.federal.total_income"),
          line("23300", "ca.federal.total_deductions"),
          line("23600", "ca.federal.net_income"),
          line("26000", "ca.federal.taxable_income"),
          line("42000", "ca.federal.net_tax"),
          line("42800", "ca.provincial_tax"),
          line("43500", "ca.federal.total_payable"),
          line("48200", "ca.federal.total_credits"),
          line("48400", "ca.federal.refund"),
          line("48500", "ca.federal.balance_owing"),
        ],
        benefits: [
          { name: "Canada Child Benefit", cents: get("ca.federal.ccb").toString(), formatted: fmt(get("ca.federal.ccb")) },
          { name: "GST/HST credit", cents: get("ca.federal.gst_credit").toString(), formatted: fmt(get("ca.federal.gst_credit")) },
          { name: "Canada Workers Benefit", cents: get("ca.federal.cwb").toString(), formatted: fmt(get("ca.federal.cwb")) },
        ],
      });
    } catch (err) {
      return fail(err);
    }
  },
);

server.registerTool(
  "verify_tax_claim",
  {
    description:
      "Verify a claimed tax amount (yours, a user's, or another tool's) against the law. Returns verdict 'verified' or 'refuted' with the correct value. Use this as a self-check before presenting any tax number. Put asOf (and target, if any) INSIDE the facts object — e.g. facts: {..., \"asOf\": \"2025-12-31\"} — otherwise the claim is checked under today's law.",
    inputSchema: z
      .object({
        facts: factsObjectParam,
        claimedAmount: money.describe("the amount to verify (negative = refund)"),
        toleranceDollars: z.number().min(0).optional().describe("default 1"),
      })
      .strict(),
  },
  async (args: Record<string, unknown>) => {
    try {
      const { facts, asOf, target } = buildFactsValidated(args.facts);
      const { value, proof } = evaluate(corpus, facts, { asOf, target });
      const actual = value.type === "money" ? value.cents : 0n;
      const claimed = parseDollars(args.claimedAmount as string | number);
      const tolerance = BigInt(
        Math.round(((args.toleranceDollars as number | undefined) ?? 1) * 100),
      );
      const diff = actual - claimed;
      const abs = diff < 0n ? -diff : diff;
      return ok({
        ok: true,
        verdict: abs <= tolerance ? "verified" : "refuted",
        claimed: fmt(claimed),
        correct: fmt(actual),
        differenceCents: diff.toString(),
        assumptions: proof.assumptions,
        corpusMerkleRoot: proof.corpus.merkleRoot,
      });
    } catch (err) {
      return fail(err);
    }
  },
);

server.registerTool(
  "list_input_facts",
  {
    description:
      "Discover every input the tax corpus understands: id, type, whether required, and its documented default. Call this if unsure what information to collect from the user.",
    inputSchema: z.object({}).strict(),
  },
  async () => {
    return ok({
      ok: true,
      facts: corpus.facts.map((f) => ({
        id: f.id,
        type: f.type,
        ...(f.enumValues ? { enumValues: f.enumValues } : {}),
        required: f.default === undefined,
        ...(f.default !== undefined ? { default: f.default.value } : {}),
        description: f.description,
      })),
    });
  },
);

server.registerTool(
  "explain_rule",
  {
    description:
      "Get a tax rule's statutory citation, verbatim excerpt, validity window, parameters, and dependencies. Use to quote the actual law behind an answer.",
    inputSchema: z
      .object({
        ruleId: z
          .string()
          .describe('e.g. "ca.federal.basic_personal_amount" — list via calculate_tax proof or corpus'),
      })
      .strict(),
  },
  async ({ ruleId }) => {
    const versions = corpus.byId.get(ruleId);
    if (!versions) {
      const near = [...corpus.byId.keys()].filter((id) => id.includes(ruleId));
      return fail(
        new Error(`unknown rule "${ruleId}"${near.length ? ` — did you mean: ${near.slice(0, 5).join(", ")}` : ""}`),
      );
    }
    return ok({
      ok: true,
      versions: versions.map((r) => ({
        id: r.id,
        version: r.version,
        title: r.title,
        citation: r.citation,
        effectiveFrom: r.effectiveFrom,
        effectiveTo: r.effectiveTo ?? "open",
        parameters: r.parameters,
        hash: corpus.ruleHashes.get(`${r.id}@${r.version}`),
      })),
    });
  },
);

server.registerTool(
  "find_tax_cliffs",
  {
    description:
      "Find exact dollar amounts where one more cent of an input costs MORE than a cent of tax (marginal rate over 100%) — e.g. the EITC investment-income kill switch, CTC phase-out steps. Every probe is a real evaluation.",
    inputSchema: z
      .object({
        facts: factsObjectParam,
        vary: z.string().describe('money fact to vary, e.g. "wages" or "taxableInterest"'),
        fromDollars: z.number(),
        toDollars: z.number(),
        stepDollars: z.number().optional().describe("coarse scan step, default 1000"),
      })
      .strict(),
  },
  async (args: Record<string, unknown>) => {
    try {
      const { facts, asOf, target } = buildFactsValidated(args.facts);
      const result = findCliffs(corpus, facts, {
        vary: args.vary as string,
        fromCents: BigInt(Math.round((args.fromDollars as number) * 100)),
        toCents: BigInt(Math.round((args.toDollars as number) * 100)),
        stepCents: args.stepDollars
          ? BigInt(Math.round((args.stepDollars as number) * 100))
          : undefined,
        asOf,
        target,
      });
      return ok({
        ok: true,
        cliffs: result.cliffs.map((c) => ({
          at: fmt(c.atCents),
          oneMoreCentCosts: fmt(c.jumpCents),
        })),
        corpusMerkleRoot: result.corpusMerkleRoot,
      });
    } catch (err) {
      return fail(err);
    }
  },
);

server.registerTool(
  "lookup_tax_parameter",
  {
    description:
      "Look up the current-law dollar amounts behind a question ('standard deduction', 'CTC phase-out threshold', 'tips deduction cap') with their statutory citations and validity windows. Use this to fact-check ANY tax number before stating it — your training data likely predates the OBBBA.",
    inputSchema: z
      .object({
        query: z.string().describe("plain-English search, e.g. 'standard deduction'"),
        asOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      })
      .strict(),
  },
  async ({ query, asOf }) => {
    const when = asOf ?? new Date().toISOString().slice(0, 10);
    const hits = lookupParameters(corpus, query, when);
    return ok({
      ok: true,
      query,
      asOf: when,
      hits: hits.map((h) => ({
        ruleId: h.ruleId,
        title: h.title,
        citation: h.citation,
        effective: `[${h.effectiveFrom}, ${h.effectiveTo ?? "open"})`,
        byEnumCase: Object.fromEntries(
          Object.entries(h.byEnumCase).map(([k, v]) => [k, fmt(BigInt(v))]),
        ),
        parameters: Object.fromEntries(
          Object.entries(h.parameters).map(([k, v]) => [k, fmt(BigInt(v))]),
        ),
      })),
      corpusMerkleRoot: corpus.merkleRoot,
    });
  },
);

server.registerTool(
  "search_tax_rules",
  {
    description:
      "Full-text search over the encoded tax-law corpus ('kiddie tax', 'NIIT threshold', 'california renters credit'). Returns matching rules: id, title, statutory citation, effective window, and a verbatim excerpt of the law text. A hit means the engine computes this; zero hits means it is outside the corpus — say so rather than guessing. Follow up with explain_rule for a hit's full formula, or lookup_tax_parameter for its dollar amounts.",
    inputSchema: z
      .object({
        query: z.string().describe("plain-English search, e.g. 'kiddie tax'"),
        asOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        limit: z.number().int().min(1).max(20).optional(),
      })
      .strict(),
  },
  async ({ query, asOf, limit }) => {
    const hits = searchRules(corpus, query, asOf, limit ?? 8);
    return ok({
      ok: true,
      query,
      ...(asOf ? { asOf } : {}),
      covered: hits.length > 0,
      hits: hits.map((h) => ({
        ruleId: h.ruleId,
        title: h.title,
        jurisdiction: h.jurisdiction,
        citation: `${h.citation.source} ${h.citation.section}`,
        effective: `[${h.effectiveFrom}, ${h.effectiveTo ?? "open"})`,
        excerpt: h.snippet,
        hasDollarParameters: h.hasParameters,
      })),
      corpusMerkleRoot: corpus.merkleRoot,
    });
  },
);

server.registerTool(
  "verify_fact",
  {
    description:
      "Fact-check a claimed dollar amount about tax law ('the 2026 MFJ standard deduction is $32,200', 'CTC is $2,000 per child') against the corpus. Returns verified / refuted (with the correct value and citation) / unknown. Never states a verdict it cannot ground.",
    inputSchema: z
      .object({
        query: z.string().describe("what the amount is, e.g. 'standard deduction'"),
        claimedAmount: money,
        enumCase: z.string().optional().describe('an enum fact value to narrow a per-case table, e.g. a province code like "ON"'),
        asOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      })
      .strict(),
  },
  async ({ query, claimedAmount, enumCase, asOf }) => {
    try {
      const when = asOf ?? new Date().toISOString().slice(0, 10);
      const result = factCheck(
        corpus,
        query,
        parseDollars(claimedAmount as string | number),
        when,
        enumCase,
      );
      if (result.verdict === "unknown") {
        return ok({ ok: true, verdict: "unknown", message: result.message });
      }
      if (result.verdict === "verified") {
        return ok({
          ok: true,
          verdict: "verified",
          claimed: fmt(BigInt(result.claimedCents)),
          rule: result.matchedRuleId,
          field: result.matchedField,
          citation: result.citation,
          asOf: when,
          corpusMerkleRoot: corpus.merkleRoot,
        });
      }
      // refuted: no corpus value matches the claim — report the values that
      // DO exist near this query so the agent can state the right number
      const nearby = [
        { rule: result.matchedRuleId, field: result.matchedField, value: fmt(BigInt(result.actualCents)) },
        ...result.alternatives.flatMap((h) => [
          ...Object.entries(h.byEnumCase).map(([k, v]) => ({
            rule: h.ruleId,
            field: k,
            value: fmt(BigInt(v)),
          })),
          ...Object.entries(h.parameters).map(([k, v]) => ({
            rule: h.ruleId,
            field: k,
            value: fmt(BigInt(v)),
          })),
        ]),
      ].slice(0, 8);
      return ok({
        ok: true,
        verdict: "refuted",
        claimed: fmt(BigInt(result.claimedCents)),
        message:
          "no corpus value near this query equals the claim — the actual values are listed below",
        nearbyValues: nearby,
        citation: result.citation,
        asOf: when,
        corpusMerkleRoot: corpus.merkleRoot,
      });
    } catch (err) {
      return fail(err);
    }
  },
);

return server;
}
