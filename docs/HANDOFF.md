# Handoff prompt — OpenCanTax

Paste everything below the line into a fresh session in
`~/Code/opentax-engine-canada`.

---

You are picking up **OpenCanTax**, a Canadian federal + provincial T1 tax
engine for TY2025. Read `docs/GAP-REGISTER.md` and `docs/BUILD-QUEUE.md` before
touching anything — they are current and were written to be handed over.

## The rule that governs everything

The engine **emits a proof for every answer, or refuses**. A plausible wrong
number is the worst possible output — worse than no answer. Concretely:

- **Never write a statutory excerpt from memory.** Pull it verbatim:
  `python3 tools/lims-chunker/lims_chunk.py get docs/sources/ita-consolidated-2026-06-14.xml <section>`
- **Never write an indexed dollar amount from memory.** They come from CRA
  forms in `docs/reference-local/` (read with `tools/cra-forms/dump_428.py`) or
  from `docs/parameters/*.json`. A live example of why: the TY2025 adoption cap
  is $19,580, and the TY2024 figure that indexes to it is $19,065 — not the
  $19,066 that was assumed at first, which would have produced $19,581.
- **Where a rule turns on something the return cannot see, ADD A FACT AND ASK.**
  Do not approximate, do not default. (Jason's rule.)
- **Every refusal carries a resolvable link** — a URL, what it points at, and
  what would have to be done with it. `test/refusal-links.test.ts` enforces it.
- **Refusals are CONDITIONAL** — nil when the provision does not apply — so an
  ordinary return still computes.
- Do not report tax payable unless asked for it *and* given the tax withheld.
  Supplying `incomeTaxDeducted` is what moves the default target to the bottom
  line. (Jason's rule, wired into both the MCP and the CLI.)

Also standing, from Jason's global CLAUDE.md: **never delete, overwrite or
force-push without explicit approval**, and look at a file before overwriting
it. (I broke that once this session — overwrote `.claude/launch.json` with
`cat >` and destroyed a dev-server config. Restored in `db7105c`.)

## State as of 2026-08-03

- HEAD is `6a14b9a`, tree clean. **Note: HEAD is DETACHED** — check with
  `git status` and branch before committing, or work will be hard to find.
- **182 rules, 138 facts, 656 tests passing, 96 assertions validated against
  TaxTips.ca** across the federal return and all twelve Form 428 jurisdictions.
- The TY2025 calculation is **complete**: T1 Steps 1–6, from total income
  (15000) to refund (48400) / balance owing (48500), plus CCB, GST/HST credit
  and CWB. A line-by-line sweep of the T1 against the corpus comes back clean.
- **No gaps that can produce a wrong number.** Two refusals remain (Quebec,
  Yukon YT432) — both principled, both documented.
- Packages are all `@opencantax/*`. The US corpus, the `compose` package and
  the US harness runner are gone. The site, MCP, playground and CLI are all
  Canadian.

Verify before you start:

```bash
pnpm install && pnpm -r build && npx vitest run
```

Note: `packages/corpus-ca-federal` has **no `build` script** — its `dist/` is
produced by `pnpm -F @opencantax/corpus-ca-federal gen:lock`. A clean build
needs that run first, or the playground fails to resolve the corpus.

## The work waiting, in priority order

### 1. PolicyEngine Canada differential harness — do this first

This was on the build queue as the second half of step-5 validation and was
**skipped without being reported**. It is the highest-value item because it is
a genuinely independent second opinion on 182 rules, and the one time our
existing oracle disagreed with us (Manitoba), **we were right and it was
wrong** — so a second check has proven worth.

- `harness/vendor/policyengine-canada/` is **already vendored and pinned**
  (commit `389648a`, verified against upstream 2026-07-28).
- `harness/run_policyengine.py` still imports `policyengine_us`. **Rewrite it
  against `policyengine_canada`.**
- Then generate Canadian scenarios (income × province × family shape), compare,
  triage every difference and write it up. `harness/compare.mjs` and
  `harness/generate-scenarios.mjs` exist and are US-shaped.
- **Read `harness/vendor/README.md` first.** It records that PolicyEngine
  Canada's *benefits* side is sound and usable as a full oracle, but its
  federal T1 total is structurally broken — so use it per-component for tax,
  and end-to-end only for CCB / GST credit / CWB.

### 2. Quebec — blocked on Jason supplying forms

`ca.provincial_tax` refuses for QC. Quebec does not levy through the T1 at all;
a resident files a **TP-1** with Revenu Québec. There is no Form QC428 and no
line 42800 amount. This is why the federal Quebec abatement (s. 120(2), line
44000) exists — and that *is* computed.

Jason is fetching: **TP-1.FG-V** (the 2025 package), or individually **TP-1-V**
(return), **TP-1.G-V** (guide) and the schedules (A, B, C, J, P, K, S, T at
minimum). They go in `docs/reference-local/` — whose *contents* are
**gitignored on purpose** (`.gitignore` has `docs/reference-local/*` with a
single `!` re-include for its README, so the README is the only tracked file
under it). The forms are Crown copyright, this repo ships a commercial licence,
and Jason has not decided whether they may be committed. **Extract values,
never commit the PDFs.** `/2025 Tax Forms/` is ignored on the same footing. Before extracting from any form, confirm it is
a blank published form and not a completed return —
`tools/cra-forms/verify_blank.py` does this and all 663 staged PDFs pass it.

Be honest with Jason about scale: Quebec is not a thirteenth province, it is a
**second tax system** with its own brackets, credits and definitions. Model it
as its own corpus, not a Form 428 variant.

### 3. Yukon First Nations credit — blocked on Form YT432

`ca.yt.provincial_tax` refuses for a settlement-land resident. Jason is
fetching **YT432** (CRA code `5011-C1`) and the **5011-PC** Yukon guide.

Two things must be settled before computing anything — see `docs/GAP-REGISTER.md`
C2 for the reasoning. CRA describes YT432 as computing *"the part of your
federal and territorial tax that is transferred"* to the First Nation
government, so (a) it may leave total payable unchanged and only change the
split, which is unverified, and (b) the shares are set in **each of eleven
First Nations' own self-government agreements**, not by one territorial rate.
Guessing that "it nets out" would be exactly the plausible-wrong answer this
engine refuses to emit.

### 4. Smaller, optional

- `site/` is now Canadian, but the domain is still `opentax.invaro.ai` and the
  MCP URL with it. Jason owns that decision; DNS has not moved.
- `docs/GAP-REGISTER.md` lists three s. 122.6 exclusions and a Form T2203
  multi-jurisdiction allocation as "not expressible". Both are real but narrow.
- TY2026 is **blocked** until CRA publishes the 2026 package in January 2027.
  Thresholds are pinned and the 14% lowest rate is settled; do **not** author a
  partial 2026 set.

## Traps that actually bit, this session

Read these — each cost real time or produced a wrong number:

1. **A guard only knows what it was told.** `net_tax_completeness` exists to
   catch an absent additive component of line 42000. Tax on split income
   (s. 120.4, line 40424) walked straight past it while the guard's own note
   claimed no such gap remained. **Sweep the forms line-by-line; don't trust
   the guard.** That sweep found both dangerous-direction gaps and 22 more.
2. **The provincial forms disagree with each other on ordering**, and it
   changes the answer. Eleven put line 61510 (TOSI) *before* the credits;
   Ontario puts it *after* and then removes it again before the surtax. Ontario
   subtracts its health premium from nothing — it is not reducible. Read each
   form; never generalise from one province to another.
3. **`?? 0n` turns "not in this derivation" into "$0.00 of tax."** This
   produced a silent wrong in the playground (Quebec rendered "Provincial tax
   $0.00" instead of refusing) and again in the CLI summary. If a proof does
   not carry a line, do not render it.
4. **TaxTips.ca can be wrong.** It disagrees with the statute and with its own
   rates page on Manitoba's income-tested basic personal amount. A disagreement
   is a prompt to go to the source, not a verdict.
5. **Amounts that raise tax do not always reduce a benefit, and vice versa.**
   s. 122.6 "adjusted income" adds split income back and strips UCCB/RDSP out.
   Get this backwards and the tax is right while the CCB is wrong.
6. Engine AST shapes are easy to guess wrong and fail at load, not compile:
   `mulInt` takes `count` not `by`; `mulDiv` takes `a`/`b`/`c`; `CmpOp` is
   `ge`, not `gte`; int fact defaults are decimal **strings**.
7. Adding a fact without a CLI flag or an MCP group **fails a test** — that is
   deliberate, and it is how new facts stay reachable.

## How to verify a tax change

Do not trust the build. For anything touching a number:

- Compute it directly against the corpus and compare with the form.
- Check it against TaxTips.ca (`https://www.taxtips.ca` → Canadian Tax
  Calculator) with CPP/EI switched off and insurable/pensionable zeroed, which
  is how the existing 96 checkpoints were taken. Method and licensing position:
  `docs/validation/taxtips-ca-federal-2025.md`.
- Compare whole dollars, rounded half-up. TaxTips displays whole dollars and at
  least one case lands on exactly $x.50.

Ask Jason before deleting anything, before committing any CRA or Revenu Québec
PDF, and before changing anything outward-facing on the site.
