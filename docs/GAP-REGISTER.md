# Gap register — OpenCanTax, TY2025

**As at 2026-08-03.** 182 rules, 138 facts, 1,027 tests, 96 assertions validated
against TaxTips.ca across the federal return and all twelve Form 428
jurisdictions.

This file is the honest inventory. It exists because the engine's whole claim is
that it emits a proof or refuses — so anything it *cannot* do has to be written
down somewhere a reader will find it, not left implicit in the code.

Gaps are graded by **direction of error**, because that is what determines
whether a gap can hand someone a wrong number:

| Grade | Meaning |
|---|---|
| **A** | Can make tax too LOW or a benefit too HIGH. Dangerous. |
| **B** | Can make tax too HIGH or a benefit too LOW. Conservative. |
| **C** | Refuses outright. No wrong number is possible. |
| **D** | Not expressible — the filer cannot enter the situation at all. |

**There are currently no grade A gaps, and no grade B gaps.** The two grade A
gaps and all five grade B gaps were closed on 2026-08-03; they are recorded
anyway, because a register that only lists what is open teaches nothing about
how things get missed.

---

## C — Refusals

Two remain, both conditional (each fires only for the return that needs it), and each
carries a resolvable URL, what it points at, and what would have to be done with
it. `test/refusal-links.test.ts` walks every rule and fails if one is missing.

### C1. Quebec provincial tax — `ca.provincial_tax`

Quebec is the only province that does not levy personal income tax through the
T1. A Quebec resident files a separate return, the TP-1, with Revenu Québec.
There is no Form QC428 and no line 42800 amount for them.

Reporting nil would be wrong in a way that looks right. **Out of scope by
design, not by omission** — and that arrangement is precisely why the federal
Quebec abatement (s. 120(2), line 44000) exists, which this corpus *does*
compute.

*To close:* model the TP-1 as its own corpus. It is a different return with
different brackets, credits and definitions, not a Form 428 variant.

### C2. Yukon First Nations income tax credit — `ca.yt.provincial_tax`

Form YT432. Researched again on 2026-08-03, and the research **sharpened the
refusal rather than closing it.**

CRA describes YT432 as computing *"the part of your federal and territorial tax
that is transferred to the self-governing Yukon First Nation government
responsible for the Settlement Land where you resided."* So it is a
**reallocation between governments**, not necessarily a reduction in what the
filer owes in total — which raises the possibility that total payable is
unchanged and only the split is wrong.

That possibility is *not* a licence to compute. Two things remain unknown, and
both are load-bearing:

1. Whether line 63860 leaves total payable unchanged or genuinely reduces it.
2. The shares themselves, which are set in **each First Nation's own
   self-government personal income tax agreement** — there are eleven
   self-governing Yukon First Nations, and nothing found suggests a single
   territorial rate.

CRA's own YT432 pages return HTTP 403 from this environment, so the form could
not be read. Guessing that "it nets out" would be exactly the plausible-wrong
answer this engine exists to refuse.

*To close:* read Form YT432 itself, and pin the shares per First Nation rather
than as one territorial parameter.

### ~~C3. Canada Carbon Rebate~~ — RESOLVED 2026-08-03

Closed, and the way it closed is the argument for refusing in the first place.

The refusal had named exactly what would settle it: *"whether any specified
month draws on a 2025 base taxation year"*. That question now has an answer,
and it is **no**. The federal fuel charge was removed effective 1 April 2025 and
the rebate terminated with it; CRA issued the **final** payment from 22 April
2025, drawing on the **2024** base taxation year. No specified month after it
draws on any base year, so a TY2025 return generates no entitlement.

`ca.federal.canada_carbon_rebate` is now **nil for TY2025** — an answer, not the
guess it would have been a day earlier. **The figure did not change; the
evidence did.** s. 122.8 is still in the consolidation and is deliberately left
alone, so the rule is year-versioned rather than repealed: a later year that
revives a rebate gets its own version instead of silently inheriting nil.

---

## B — Conservative gaps — ALL CLOSED 2026-08-03

Every one made tax too high or a benefit too low, which is exactly why they
survived: nothing broke and nobody complained.

| | Gap | How it closed |
|---|---|---|
| B1 | Niche provincial Part C credits | One attested total, `provincialOtherTaxCredits`, covering Ontario's and Nova Scotia's farm donation credits, BC's logging and food donation credits, Saskatchewan's T1237 and Newfoundland's direct equity and resort property credits |
| B2 | Medical expenses for other dependants (33199 / 58729) | Attested as the allowable figure — the floor applies per dependant against *their* income |
| B3 | Under-18 disability supplement | Computed federally and in all eleven provinces that state one. **Self-validating:** $10,138 + $5,914 = the $16,052 ceiling the worksheet gives separately |
| B4 | Tuition carryforward not reported | `unused_tuition_carryforward_to_next_year` — the engine could always compute it and simply never surfaced it |
| B5 | s. 63(1) boarding school and camp limit | Capped at the periodic amounts times weeks; asked as a *subset* of `childcareExpenses` |
| B6 | Volunteer credit hours | Asked as hours, since s. 118.06(2)(a) adds the two kinds together |

**Two entries in this register were themselves wrong**, found while closing
them: the NWT cost of living tax credit is *refundable* on Form NT479 and was
already covered by `provincialForm479Credits`; and Alberta's Form T89 stock
savings plan credit has **no line on the 2025 AB428 at all**, only a vestigial
footnote. Neither was ever a gap.

---

## D — Not expressible

The filer cannot enter the situation. The engine does not produce a wrong
answer; it produces no answer, because there is nowhere to type the fact.

### D1. Multi-year tracking

Every CRA-tracked balance is **attested** rather than derived — 36 facts,
including the tuition carryforward, non-capital and net capital losses, the
minimum tax carryover, the lifetime capital gains exemption and the Canada
training credit limit. This is deliberate: OpenCanTax is a single-year engine and
CRA maintains the balances. It is listed as a gap only so nobody mistakes an
attested balance for a computed one.

### D2. Multi-jurisdiction allocation beyond the Quebec abatement

Form T2203 allocates income across provinces for someone with a permanent
establishment outside their province of residence. The Quebec abatement models
its own s. 120(2) apportionment, but no general allocation exists.

### D3. Three s. 122.6 exclusions

"Adjusted income" is computed as though certain amounts had not been included or
deducted. Four of the five are handled — UCCB, RDSP income and (since TOSI
landed) the para. 20(1)(ww) split-income deduction. Still absent: the s. 79
surrender gains, the ss. 40(3.21) gain, and the paras. 60(y) and 60(z)
repayments. Each needs the income or deduction it excludes modelled first.

---

## Stated approximations

Narrower than a gap: the rule computes, but a limb of the provision is taken as
nil or simplified. Each is recorded in the rule itself.

| Where | Approximation | Direction |
|---|---|---|
| `split-income.ts` | Element B of the s. 120.4(3) floor taken as nil. It is a CWB limb from s. 117(2.1), so nil for anyone not claiming the Canada Workers Benefit. The intersection with split income is narrow but not empty. | Understates tax |
| `taxable-income.ts` | Where a filer reports net federal supplements AND the Federal Worksheet's line 9 exceeds $93,454, CRA reduces the line 25000 deduction. The corpus takes the full deduction. The GIS is itself income-tested far below $93,454. | Understates tax |
| `quebec-abatement.ts` | s. 120(2) apportions by income earned in the province. Exact where the filer reports no out-of-province establishment — which is **asked**, not assumed. | Exact in the common case |
| `amt.ts` | Several s. 127.52 adjusted-taxable-income additions have no fact and are nil. Each *reduces* tax, so treating them as nil can only overstate the minimum amount. | Overstates tax |
| `cpp-self-employed.ts` | A filer with both employment and self-employment income shares the Schedule 8 ceiling — modelled; the interaction of the two ceilings in edge cases is not. | Stated in file |

---

## How the two dangerous gaps were found — and why it matters

Both grade A gaps were closed on 2026-08-03, and neither was found by a test.
They were found by **walking every numbered line of the T1 against the corpus**.

**Tax on split income (s. 120.4, line 40424 and Form 428 line 61510)** was
absent federally and in all twelve provinces. It slipped past
`ca.federal.net_tax_completeness` — the guard built specifically to catch an
absent *additive* component of line 42000, because an absent addend is just a
smaller total and cannot fail loud. The guard's note claimed no such component
remained. That was true only in the sense that nobody had looked.

> A guard only knows what it was told. "No known gap" means nobody has looked
> lately.

Three details would have produced a wrong number if taken casually:

- **s. 120.4(3) is a floor, not just an addition.** Without it the basic personal
  amount alone eats $2,338 of the tax s. 120.4(2) just added.
- **The forms disagree on placement.** Eleven jurisdictions put line 61510
  *before* the non-refundable credits; Ontario puts it *after*, and then removes
  it again at line 64 before computing the surtax.
- **Para. 20(1)(ww) cuts both ways.** It deducts split income from income, so
  TOSI is taxed only at 33% — but s. 122.6(b) adds it back for benefits.
  Modelling TOSI without that add-back would have *overstated* every
  income-tested benefit for exactly the filers it applies to.

**Workers' compensation, social assistance and net federal supplements** (lines
14400/14500/14600) were not representable. They change no tax — in at line
14700, out at line 25000 — but they raise **net** income, which the CCB, the
GST/HST credit, the CWB, the OAS recovery tax and the medical floor all measure
on. Omitting them overstated benefits.

The same sweep then closed twenty-two further lines across Steps 2, 3 and 4. It
now returns clean: the four lines it still reports are professional, commission
and farming income (one documented bucket in `selfEmploymentIncome`) and the
pension adjustment, which deducts nothing.

---

## Not a tax gap

- **TY2026** is blocked until CRA publishes the 2026 T1 package in January 2027.
  Thresholds are pinned and the 14% lowest rate is settled; a partial year would
  be worse than a refusal.
- The `@invaro/*` → `@opencantax/*` rename is half-finished across six packages.
- `packages/corpus-us-federal` and `packages/compose` remain on disk by decision.
  The US corpus is now only a devDependency of `cli` and `solve`. Note that
  `packages/compose/src/ca.ts` is **California**, not Canada.
