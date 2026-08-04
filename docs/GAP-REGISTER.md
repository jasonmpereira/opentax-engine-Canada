# Gap register — OpenCanTax, TY2025

**As at 2026-08-03.** 181 rules, 132 facts, 1,014 tests, 96 assertions validated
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

**There are currently no grade A gaps.** The two that existed were closed on
2026-08-03 and are recorded at the bottom, because a register that only lists
what is open teaches nothing about how things get missed.

---

## C — Refusals

Three. Each is conditional (it fires only for the return that needs it), and each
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

Form YT432. A citizen of a self-governing Yukon First Nation resident on that
First Nation's settlement land claims a credit that abates a **share of both
Yukon and federal tax** under the First Nation's own self-government and
personal income tax agreement. This corpus models neither share, and the amount
can be a large fraction of the whole liability rather than a marginal credit.

*To close:* the shares must be pinned **per First Nation**, not as a single
territorial parameter.

### C3. Canada Carbon Rebate — `ca.federal.canada_carbon_rebate`

The only **unconditional** refusal. ITA s. 122.8 remains in force in the pinned
consolidation but carries no payment amounts, and the fuel charge that funded
them was removed during 2025. Neither nil nor a figure is supportable.

*To close:* nothing available. This one needs the law to move.

---

## B — Conservative gaps

These make tax too high or a benefit too low. Real, but they cannot hand anyone
a number that is wrong in their favour.

### B1. Provincial credits that remain unmodelled

Every jurisdiction's political contribution, labour-sponsored/venture-capital and
provincial foreign tax credits are attested inputs, and the minimum tax carryover
is computed at each province's own percentage. What is left is genuinely niche:

| Jurisdiction | Not modelled |
|---|---|
| Ontario | community food program donation credit for farmers |
| British Columbia | logging tax credit; farmers' food donation credit |
| Alberta | Form T89 stock savings plan credit |
| Saskatchewan | farm and small business capital gains credit (Form T1237) |
| Nova Scotia | food bank tax credit for farmers |
| Newfoundland | direct equity and resort property investment credits |
| Northwest Territories | cost of living tax credit |

### B2. Medical expenses for other dependants (line 33199)

No fact identifies a dependant other than the spouse or eligible dependant, so
the separate 3%-of-*their*-income floor cannot be applied. Understates the claim.

### B3. Disability amount supplement for a claimant under 18

The federal worksheet adds a supplement reduced by child care and attendant care
over $3,464. No fact identifies the claimant's own age for this purpose.

### B4. Tuition transfer OUT (ss. 118.81, 118.9)

Does not affect the current return — Schedule 11 computes it from what is left
*after* line 17, so it never changes the year's own claim. It matters only to
next year's carryforward balance, which this single-year engine does not track.

### B5. s. 63 boarding school and overnight camp periodic limits

No fact distinguishes those from ordinary child care.

### B6. Volunteer credit hours

**Closed 2026-08-03** — retained here because the fix is instructive.
s. 118.06(2)(a) counts firefighting and search-and-rescue hours *together*
toward 200. The catalogue used to carry a boolean for each, so a filer with 120
and 90 hours read as false for both and lost the whole $6,000 amount. Now asked
as hours.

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
