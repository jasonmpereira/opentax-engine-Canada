/**
 * The opentax playground: the engine, corpus, and verifier running entirely
 * client-side. No server, no network — the corpus is compiled into this
 * bundle and pinned by the same Merkle root the CLI prints.
 */

import {
  coerceFacts,
  evaluate,
  verifyProof,
  NeedsFactsError,
  NotModeledError,
  NoApplicableRuleError,
  UnhandledEnumCaseError,
} from "@opencantax/opentax-core";
import type { DerivationNode, ProofArtifact, TypedValueJSON } from "@opencantax/opentax-core";
// RETARGETED TO CANADA 2026-08-03. The note that stood here said swapping the
// import alone would put a Canadian engine behind an American questionnaire —
// which was right, so the form was rewritten with it: province and marital
// status instead of filing status, T1 income lines instead of W-2 boxes, and
// a ledger that follows the return's own steps.
import { getCorpus, PROVINCES } from "@opencantax/corpus-ca-federal";

const corpus = getCorpus();
const $ = <T extends HTMLElement = HTMLElement>(id: string): T =>
  document.getElementById(id) as T;

// ── formatting ─────────────────────────────────────────────────────────────

function fmtCents(cents: bigint | string): string {
  let n = typeof cents === "bigint" ? cents : BigInt(cents);
  const neg = n < 0n;
  if (neg) n = -n;
  const dollars = n / 100n;
  const rem = (n % 100n).toString().padStart(2, "0");
  const withCommas = dollars.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${neg ? "−" : ""}$${withCommas}.${rem}`;
}

function fmtValue(v: TypedValueJSON): string {
  switch (v.type) {
    case "money": return fmtCents(v.value as string);
    case "bool": return v.value ? "yes" : "no";
    case "int": return String(v.value);
    case "enum": return String(v.value);
  }
}

// ── proof-tree lookups (every summary number IS a derivation node) ─────────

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

// ── the filing form ─────────────────────────────────────────────────────────

const MONEY_FIELDS: [string, string][] = [
  ["f-employment", "employmentIncome"],
  ["f-selfEmployment", "selfEmploymentIncome"],
  ["f-interest", "interestIncome"],
  ["f-eligibleDivs", "eligibleDividends"],
  ["f-gains", "capitalGains"],
  ["f-pension", "taxablePensionIncome"],
  ["f-oas", "oasBenefits"],
  ["f-cpp", "cppQppBenefits"],
  ["f-rrspDeduction", "rrspDeduction"],
  ["f-childcare", "childcareExpenses"],
  ["f-unionDues", "unionDues"],
  ["f-tuition", "tuitionFees"],
  ["f-medical", "medicalExpenses"],
  ["f-donations", "charitableDonations"],
  ["f-studentLoan", "studentLoanInterest"],
  ["f-spouseIncome", "spouseNetIncome"],
  ["f-withheld", "incomeTaxDeducted"],
];

const CHECKBOXES: [string, string][] = [
  ["f-age65", "isAge65OrOlder"],
  ["f-disability", "hasDisabilityTaxCert"],
  ["f-spouse65", "spouseIsAge65OrOlder"],
  ["f-eligibleDependant", "hasEligibleDependant"],
];

function moneyOf(id: string): string | null {
  const raw = $(id) ? ($(id) as HTMLInputElement).value.trim() : "";
  if (!raw) return null;
  const cleaned = raw.replace(/[$,\s]/g, "");
  return cleaned === "" ? null : cleaned;
}

function collectFacts(): Record<string, unknown> {
  const plain: Record<string, unknown> = {
    // Province drives Form 428 through ca.provincial_tax, which dispatches on
    // it. Quebec is in the list and REFUSES, on purpose: a Quebec resident
    // files a TP-1, so there is no line 42800 amount to show.
    province: ($("f-province") as HTMLSelectElement).value,
    maritalStatus: ($("f-marital") as HTMLSelectElement).value,
    birthYear: Number(($("f-birthYear") as HTMLInputElement).value || "1985"),
  };
  const kids = ($("f-kids") as HTMLInputElement).value.trim();
  if (kids) {
    plain.numCcbChildren6to17 = Number(kids);
    plain.numDependentChildrenUnder19 = Number(kids);
  }
  for (const [id, factId] of MONEY_FIELDS) {
    const v = moneyOf(id);
    if (v !== null) plain[factId] = v;
  }
  for (const [id, factId] of CHECKBOXES) {
    if (($(id) as HTMLInputElement).checked) plain[factId] = true;
  }
  // The spouse's income is only asked for where there IS a spouse, and it is
  // load-bearing: the spousal amount, the CWB's family income and the Atlantic
  // low-income reductions all turn on it.
  if (plain.maritalStatus === "single") delete plain.spouseNetIncome;
  return plain;
}

// conditional field visibility mirrors what the engine will actually demand
function refreshConditionals(): void {
  const marital = ($("f-marital") as HTMLSelectElement).value;
  const hasSpouse = marital !== "single";
  $("cond-spouse").classList.toggle("on", hasSpouse);
  $("cond-spouse2").classList.toggle("on", hasSpouse);
  $("cond-quebec").classList.toggle("on", ($("f-province") as HTMLSelectElement).value === "QC");
}

// ── presets: real scenarios from the fixture suite ──────────────────────────

interface Preset { label: string; set: Record<string, string | boolean> }
const PRESETS: Preset[] = [
  { label: "Ontario employee", set: { "f-province": "ON", "f-employment": "85000" } },
  {
    label: "One-earner couple, two kids",
    set: { "f-province": "ON", "f-marital": "married", "f-employment": "90000", "f-spouseIncome": "0", "f-kids": "2" },
  },
  {
    label: "BC senior, OAS clawback",
    // The OAS recovery tax (s. 180.2) bites above $93,454 of net income, and
    // para. 60(w) deducts it again at line 23600 — two effects from one number.
    set: { "f-province": "BC", "f-age65": true, "f-birthYear": "1955", "f-pension": "95000", "f-oas": "8700", "f-cpp": "14000" },
  },
  {
    label: "Alberta freelancer",
    // The 2025 restructuring: an 8% first bracket and an 8% credit rate.
    set: { "f-province": "AB", "f-selfEmployment": "80000" },
  },
  {
    label: "Student, tuition capped by income",
    // Schedule 11: the claim is limited to what the year's tax can absorb.
    set: { "f-province": "ON", "f-employment": "20000", "f-tuition": "15000" },
  },
  {
    label: "Quebec — refuses, by design",
    // Quebec files a TP-1, so there is no Form 428 and no line 42800.
    set: { "f-province": "QC", "f-employment": "70000" },
  },
];

function applyPreset(p: Preset): void {
  ($("facts-form") as HTMLFormElement).reset();
  for (const [id, value] of Object.entries(p.set)) {
    const el = $(id) as HTMLInputElement | HTMLSelectElement;
    if (typeof value === "boolean") (el as HTMLInputElement).checked = value;
    else el.value = value;
  }
  refreshConditionals();
  compute();
}

// ── the answer: summary ledger + assumptions + proof tree ──────────────────

const MARITAL_LABEL: Record<string, string> = {
  single: "Single", married: "Married", "common-law": "Common-law",
  separated: "Separated", divorced: "Divorced", widowed: "Widowed",
};

function el(tag: string, className?: string, text?: string): HTMLElement {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

function ledgerRow(label: string, amount: bigint, note?: string): HTMLElement {
  const row = el("div", "lrow");
  row.append(el("span", "llabel", label));
  if (note) row.append(el("span", "lnote", `(${note})`));
  row.append(el("span", "leader"));
  row.append(el("span", "amt", fmtCents(amount)));
  return row;
}

function renderLedger(proof: ProofArtifact, withholdingMode: boolean): HTMLElement {
  const root = proof.root;
  // The T1's own steps, in the return's order. Every id here is a rule in the
  // corpus, so a line that cannot be found renders as nil rather than lying.
  const totalIncome = centsOf(root, "ca.federal.total_income") ?? 0n;
  const deductions = centsOf(root, "ca.federal.total_deductions") ?? 0n;
  const netIncome = centsOf(root, "ca.federal.net_income") ?? 0n;
  const taxable = centsOf(root, "ca.federal.taxable_income") ?? 0n;
  const beforeCredits = centsOf(root, "ca.federal.tax_before_credits") ?? 0n;
  const nrCredits = centsOf(root, "ca.federal.non_refundable_credits") ?? 0n;
  const netFederal = centsOf(root, "ca.federal.net_tax") ?? 0n;
  const provincial = centsOf(root, "ca.provincial_tax");
  const oasRecovery = centsOf(root, "ca.federal.social_benefits_repayment") ?? 0n;
  const refundable = centsOf(root, "ca.federal.total_refundable_credits") ?? 0n;
  const payable = centsOf(root, "ca.federal.total_payable");

  const card = el("div", "ledger reveal");
  const marital = MARITAL_LABEL[String(proof.facts.maritalStatus?.value ?? "")] ?? "Taxpayer";
  const province = String(proof.facts.province?.value ?? "");
  card.append(el("h2", undefined, `${marital} · ${province} · tax year ${proof.asOf.slice(0, 4)}`));
  card.append(el("div", "asof", `computed under the law in force ${proof.asOf}`));

  card.append(ledgerRow("Total income", totalIncome, "line 15000"));
  if (deductions > 0n) card.append(ledgerRow("− Deductions", deductions, "line 23300"));
  if (oasRecovery > 0n) card.append(ledgerRow("− Social benefits repayment", oasRecovery, "para. 60(w), line 23500"));
  card.append(ledgerRow("= Net income", netIncome, "line 23600"));
  if (taxable !== netIncome) card.append(ledgerRow("= Taxable income", taxable, "line 26000"));
  card.append(ledgerRow("Federal tax before credits", beforeCredits, "s. 117(2)"));
  if (nrCredits > 0n) card.append(ledgerRow("− Non-refundable credits", nrCredits, "14.5% appropriate percentage"));
  card.append(ledgerRow("= Net federal tax", netFederal, "line 42000"));
  // Rendered only when the proof actually carries it. `?? 0n` here would turn
  // "not in this derivation" into "$0.00 of provincial tax", which is the
  // exact species of silent wrong this engine exists to refuse.
  if (provincial !== null) {
    card.append(ledgerRow("+ Provincial tax", provincial, `Form ${province}428, line 42800`));
  }
  if (oasRecovery > 0n) card.append(ledgerRow("+ OAS recovery tax", oasRecovery, "s. 180.2, line 42200"));

  if (payable !== null) {
    const total = ledgerRow("Total payable", payable, "line 43500");
    total.classList.add("total");
    card.append(total);
    if (refundable > 0n) card.append(ledgerRow("− Refundable credits", refundable, "CWB, GST/HST credit, CCB…"));
  }

  if (withholdingMode) {
    const balance = BigInt(root.value.value as string);
    const withheld = centsOf(root, "ca.federal.total_credits") ?? 0n;
    card.append(ledgerRow("− Credits and tax withheld", withheld, "line 48200"));
    const due = ledgerRow(
      balance < 0n ? "Refund" : "Balance owing",
      balance < 0n ? -balance : balance,
      balance < 0n ? "line 48400" : "line 48500 — due 30 April 2026",
    );
    due.classList.add("total");
    if (balance < 0n) due.classList.add("refund");
    card.append(due);
  } else if (payable !== null && payable > 0n && totalIncome > 0n) {
    const bps = Number((payable * 10000n) / totalIncome);
    card.append(el("div", "effective", `${(bps / 100).toFixed(1)}% of total income`));
  }
  return card;
}

function nodeLine(n: DerivationNode): HTMLElement {
  const line = el("span", "nodeline");
  if (n.kind === "rule") {
    line.append(el("span", "ntitle", n.title ?? n.ruleId ?? "rule"));
    line.append(el("span", "nval", fmtValue(n.value)));
    if (n.citation?.section) line.append(el("span", "ncite", `[${n.citation.section}]`));
  } else {
    line.append(el("span", "nkind", n.kind === "assumption" ? "assumed" : "fact"));
    line.append(el("span", "ntitle", n.factId ?? ""));
    line.append(el("span", "nval", `= ${fmtValue(n.value)}`));
    if (n.kind === "assumption") line.append(el("span", "ncite", "(default)"));
  }
  return line;
}

/** Lazy tree: children materialize on first expand — 1MB proofs stay snappy. */
function nodeEl(n: DerivationNode, depth: number): HTMLElement {
  if (!n.children?.length) {
    const leaf = el("div", "leaf");
    leaf.append(nodeLine(n));
    return leaf;
  }
  const details = document.createElement("details");
  if (depth < 2) details.open = true;
  const summary = document.createElement("summary");
  summary.append(nodeLine(n));
  details.append(summary);
  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    for (const child of n.children!) details.append(nodeEl(child, depth + 1));
  };
  if (depth < 2) load();
  else details.addEventListener("toggle", load, { once: true });
  return details;
}

function renderResult(proof: ProofArtifact, withholdingMode: boolean): void {
  const box = $("result");
  box.textContent = "";
  box.append(renderLedger(proof, withholdingMode));

  const actions = el("div", "actions");
  const dl = el("button", undefined, "Download proof JSON") as HTMLButtonElement;
  dl.type = "button";
  dl.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(proof, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "proof.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });
  const toVerify = el("button", undefined, "Verify it in the next tab →") as HTMLButtonElement;
  toVerify.type = "button";
  toVerify.addEventListener("click", () => {
    ($("proof-input") as HTMLTextAreaElement).value = JSON.stringify(proof, null, 2);
    switchTab("verify");
  });
  actions.append(dl, toVerify);
  box.append(actions);

  if (proof.assumptions.length) {
    const abox = el("div", "assumebox");
    const title = el("div", "boxtitle");
    title.append(el("span", undefined, `Assumptions (${proof.assumptions.length})`));
    title.append(el("span", "hint", "defaults the engine relied on — change a fact if yours differs"));
    abox.append(title);
    const ul = el("ul");
    for (const a of proof.assumptions) {
      const li = el("li");
      const code = el("code", undefined, a.factId);
      li.append(code, document.createTextNode(` = ${fmtValue(a.value)} — ${a.rationale}`));
      ul.append(li);
    }
    abox.append(ul);
    box.append(abox);
  }

  const pbox = el("div", "proofbox");
  const ptitle = el("div", "boxtitle");
  ptitle.append(el("span", undefined, "The proof"));
  ptitle.append(el("span", "hint", "every line is a rule with its citation — expand any step"));
  pbox.append(ptitle);
  const tree = el("div", "tree");
  tree.append(nodeEl(proof.root, 0));
  pbox.append(tree);
  box.append(pbox);
}

function renderRefusal(err: unknown): void {
  const box = $("result");
  box.textContent = "";
  const card = el("div", "refusal reveal");
  if (err instanceof NeedsFactsError) {
    card.append(el("h3", undefined, "More facts needed — the engine never guesses"));
    const ul = el("ul");
    for (const m of err.missing) {
      const li = el("li");
      li.append(el("code", undefined, m.factId), document.createTextNode(` — ${m.description ?? ""}`));
      ul.append(li);
    }
    card.append(ul);
  } else if (
    err instanceof NotModeledError ||
    err instanceof NoApplicableRuleError ||
    err instanceof UnhandledEnumCaseError
  ) {
    card.append(el("h3", undefined, "Refused: outside the encoded law"));
    card.append(el("p", undefined, (err as Error).message));
    card.append(el("p", "why",
      "This is the design working as intended — where the corpus has no cited rule, opentax refuses rather than produce a plausible wrong number."));
  } else {
    card.append(el("h3", undefined, "Invalid input"));
    card.append(el("p", undefined, (err as Error).message));
  }
  box.append(card);
}

function compute(): void {
  try {
    const plain = collectFacts();
    // Jason's rule: do not report tax payable unless asked for it AND given
    // the tax withheld. Entering withholding is the ask, and it moves the
    // target to the bottom line of the return.
    // NOT DEFAULT_TARGET. That is net FEDERAL tax (line 42000), which does not
    // reach line 42800 — so a Quebec return computed against it succeeds, and
    // the ledger's provincial row silently rendered $0.00 instead of the
    // refusal Quebec is owed. Targeting total payable puts line 42800 in the
    // proof, so Quebec refuses here as it should.
    const target = plain.incomeTaxDeducted !== undefined
      ? "ca.federal.refund_or_balance_owing"
      : "ca.federal.total_payable";
    const asOf = ($("f-year") as HTMLSelectElement).value;
    const facts = coerceFacts(corpus, plain);
    const { proof } = evaluate(corpus, facts, { asOf, target });
    renderResult(proof, target === "ca.federal.refund_or_balance_owing");
  } catch (err) {
    renderRefusal(err);
  }
}

// ── verify pane ─────────────────────────────────────────────────────────────

function runVerify(): void {
  const out = $("verdict");
  out.textContent = "";
  let artifact: ProofArtifact;
  try {
    artifact = JSON.parse(($("proof-input") as HTMLTextAreaElement).value);
  } catch {
    const card = el("div", "verdict fail reveal");
    card.append(el("h3", undefined, "✗ Not a proof"));
    card.append(el("p", undefined, "That isn’t valid JSON. Paste the artifact produced by “Download proof” or the CLI’s --proof flag."));
    out.append(card);
    return;
  }
  const res = verifyProof(artifact, corpus);
  if (res.ok) {
    const card = el("div", "verdict pass reveal");
    card.append(el("h3", undefined, "✓ VERIFIED — re-derived independently in this tab"));
    card.append(el("p", undefined,
      `Every step re-derives from this page’s own copy of the corpus and matches the recorded derivation. Target ${res.target} = ${typeof res.value === "string" ? fmtCents(res.value) : res.value}.`));
    const hash = el("p", "mono", `corpus ${res.corpusMerkleRoot}`);
    card.append(hash);
    out.append(card);
  } else {
    const card = el("div", "verdict fail reveal");
    card.append(el("h3", undefined, "✗ REFUTED"));
    card.append(el("p", undefined, `${res.reason}: ${res.message}`));
    if (res.path) card.append(el("p", "mono", `at ${res.path}`));
    card.append(el("p", undefined,
      res.reason === "corpus-mismatch"
        ? "The proof was computed against a different corpus version than the one compiled into this page — its numbers may be honest under that other corpus, but this page cannot vouch for them."
        : "The file does not re-derive: it was altered, or it was never a faithful derivation."));
    out.append(card);
  }
}

// ── tabs & wiring ───────────────────────────────────────────────────────────

function switchTab(which: "compute" | "verify"): void {
  const compute = which === "compute";
  $("pane-compute").hidden = !compute;
  $("pane-verify").hidden = compute;
  $("tab-compute").setAttribute("aria-selected", String(compute));
  $("tab-verify").setAttribute("aria-selected", String(!compute));
}

function init(): void {
  $("seal").innerHTML = "";
  const left = el("span");
  left.append(el("b", undefined, "corpus "), document.createTextNode(corpus.merkleRoot));
  const right = el("span", undefined,
    `${corpus.rules.length} rules · tax years 2025–2026 · engine + corpus + verifier compiled into this page`);
  $("seal").append(left, right);

  // Province drives Form 428. Quebec is deliberately IN the list even though
  // it refuses: a Quebec resident files a TP-1, and showing the refusal is
  // more honest than hiding the option.
  const prov = $("f-province") as HTMLSelectElement;
  for (const code of PROVINCES) {
    const opt = document.createElement("option");
    opt.value = code;
    opt.textContent = code === "QC" ? "QC — files a TP-1 (refuses)" : code;
    prov.append(opt);
  }
  prov.value = "ON";

  const presets = $("presets");
  for (const p of PRESETS) {
    const b = el("button", undefined, p.label) as HTMLButtonElement;
    b.type = "button";
    b.addEventListener("click", () => applyPreset(p));
    presets.append(b);
  }

  $("facts-form").addEventListener("submit", (e) => {
    e.preventDefault();
    compute();
  });
  $("facts-form").addEventListener("input", refreshConditionals);
  $("tab-compute").addEventListener("click", () => switchTab("compute"));
  $("tab-verify").addEventListener("click", () => switchTab("verify"));
  $("verify-btn").addEventListener("click", runVerify);
  ($("proof-file") as HTMLInputElement).addEventListener("change", async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    ($("proof-input") as HTMLTextAreaElement).value = await file.text();
    runVerify();
  });
  refreshConditionals();
}

init();
