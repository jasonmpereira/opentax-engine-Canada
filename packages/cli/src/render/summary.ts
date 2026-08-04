/**
 * Plain-English summary: the T1 story in a few lines, derived from the proof
 * itself — every number below IS a node of the verified derivation, never
 * computed separately.
 *
 * RETARGETED TO CANADA 2026-08-03. It had been reading `us.federal.*` and so
 * returned null for every Canadian target, meaning `opentax eval` printed the
 * derivation tree and no summary at all. Nothing failed; the ledger was simply
 * never there.
 *
 * A row is rendered only when the proof actually CARRIES that line. Defaulting
 * a missing node to nil would turn "not in this derivation" into "$0.00", which
 * is the same silent-wrong the playground had.
 */

import pc from "picocolors";
import type { DerivationNode, ProofArtifact } from "@opencantax/opentax-core";
import { formatMoney } from "./format.js";

function findNode(root: DerivationNode, ruleId: string): DerivationNode | null {
  if (root.ruleId === ruleId || root.resolvedFrom === ruleId) return root;
  for (const child of root.children ?? []) {
    const hit = findNode(child, ruleId);
    if (hit) return hit;
  }
  return null;
}

function centsOf(root: DerivationNode, ruleId: string): bigint | null {
  const node = findNode(root, ruleId);
  if (!node || node.value.type !== "money") return null;
  return BigInt(node.value.value as string);
}

const MARITAL_LABEL: Record<string, string> = {
  single: "Single",
  married: "Married",
  "common-law": "Common-law",
  separated: "Separated",
  divorced: "Divorced",
  widowed: "Widowed",
};

/** The T1 lines worth showing, in the return's own order. */
const LINES: [string, string, string][] = [
  ["ca.federal.total_income", "Total income", "15000"],
  ["ca.federal.total_deductions", "\u2212 Deductions", "23300"],
  ["ca.federal.net_income", "= Net income", "23600"],
  ["ca.federal.taxable_income", "= Taxable income", "26000"],
  ["ca.federal.net_tax", "Net federal tax", "42000"],
  ["ca.provincial_tax", "+ Provincial tax", "42800"],
  ["ca.federal.total_payable", "Total payable", "43500"],
  ["ca.federal.total_credits", "\u2212 Credits and tax withheld", "48200"],
  ["ca.federal.refund", "Refund", "48400"],
  ["ca.federal.balance_owing", "Balance owing", "48500"],
];

/** Returns the summary block, or null if the proof carries none of these lines. */
export function renderSummary(proof: ProofArtifact): string | null {
  const root = proof.root;
  const rows: string[] = [];
  for (const [ruleId, label, line] of LINES) {
    const cents = centsOf(root, ruleId);
    // Only what the derivation actually contains. A missing node is missing,
    // not zero.
    if (cents === null) continue;
    // The two bottom lines are mutually exclusive; skip whichever is nil.
    if ((ruleId === "ca.federal.refund" || ruleId === "ca.federal.balance_owing") && cents === 0n) continue;
    rows.push(
      `  ${label.padEnd(30)} ${pc.dim(`(line ${line})`)} ${formatMoney(cents).padStart(14)}`,
    );
  }
  if (rows.length === 0) return null;

  const marital = MARITAL_LABEL[String(proof.facts.maritalStatus?.value ?? "")] ?? "Taxpayer";
  const province = String(proof.facts.province?.value ?? "");
  const header = pc.bold(`${marital} \u00b7 ${province} \u00b7 tax year ${proof.asOf.slice(0, 4)}`);
  return [header, pc.dim(`  computed under the law in force ${proof.asOf}`), ...rows].join("\n");
}
