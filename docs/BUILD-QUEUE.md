# Build queue — the run to a complete TY2025 calculation

Authorized by Jason 2026-08-01, **re-ordered by him the same day**. TY2025
only. The MCP server is deferred until the calculation is complete.

**FINISH FEDERAL COMPLETELY AND VALIDATE IT, THEN GO PROVINCE BY PROVINCE.**

    1. fact-catalogue expansion
    2. ALL federal benefits — not a selected few
    3. deferred federal features
    4. whatever else federal needs to be complete
    5. taxtips.ca validation of FEDERAL
    6. then loop: one province -> build -> taxtips validate -> next province

The validation gate per province is the point of step 6: no province starts
until the previous one is validated. Federal is validated before any province
begins.

This file exists so the work survives a session boundary. Update it as items
land; it is the queue, not a wish list.

---

## The rule that reshapes several of these

> **Don't assume. If a rule turns on a condition the corpus cannot see, add a
> fact and ask — do not approximate it, and do not refuse.** (Jason,
> 2026-08-01.)

The 33-fact catalogue was being treated as a fixed constraint, and rules were
bent to fit it. That is backwards: the catalogue is an OUTPUT of what the
rules need. Every current refusal and every stated approximation traces to a
missing fact, not to unclear law.

---

## STATUS 2026-08-01 — step 1 DONE, step 2 not started

Facts 33 -> 44. Rules 55 -> 70. Tests 589 -> 658.

**All four original refusals are closed.** Reviewing each, NOT ONE was a legal
problem — every one was a missing input:

| was refusing | needed | state |
|---|---|---|
| EI benefit repayment | special-benefit portion; s. 145(2) first-claimant test | DONE |
| s. 63(2) child care | qualifying weeks (Form T778) | DONE |
| Schedule 8 shared ceiling | pensionable employment earnings (T4 box 26) | DONE |
| capital losses | loss amounts + carryforward | DONE |

Both silent ASSUMPTIONS are also closed: the CWB "eligible spouse" (s. 122.7(1)
is conjunctive; marital status establishes only one limb) and the Quebec
abatement apportionment (s. 120(2) prorates; residence decides WHO qualifies,
never the RATIO).

**ONE refusal remains, and it is a different kind.** An allowable business
investment loss is a missing CHAIN, not a missing fact: s. 3(b)(ii) removes it
from the netting precisely because s. 3(d) allows it against any income, and
there is no s. 3(d) loss chain here. A fact would not close it.

NEXT UP: step 3 (all benefits), starting with the GST/HST credit. It needs the
`baseTaxationYear` and `benefitMonth` facts first — Jason approved the design
(asOf stays the tax year) but they are NOT yet added.

## 1. Fact-catalogue expansion — DONE 2026-08-01

Each entry kills either a refusal or a silent approximation.

| New fact | Kills | Provision |
|---|---|---|
| weeks supporting person at school / infirm / confined | s. 63(2) REFUSAL | ITA s. 63(2), Form T778 |
| `eiSpecialBenefits` (sickness, maternity, parental, compassionate) | EI repayment REFUSAL | EI Act s. 145(1)(a) excludes them from the base |
| `pensionableEmploymentEarnings` | Schedule 8 shared-ceiling REFUSAL | CPP; Schedule 8 Part 5 |
| capital loss inputs (allowable losses, ABILs, carryforwards, LCGE) | capital-loss REFUSAL | ITA ss. 3(b), 38(b)-(c), 111(1)(b), 110.6 |
| `spouseIsEligibleIndividual` | CWB "eligible spouse" ASSUMPTION | ITA s. 122.7(1) — spouse must qualify independently |
| `hasPermanentEstablishmentOutsideProvince` + allocation | Quebec abatement ASSUMPTION | ITA s. 120(2), (4); Form T2203 |
| `incomeTaxDeducted` (T4 box 22) | no refund/balance-owing line | T1 line 43700 |

Ask conditionally: a filer with no business gets no permanent-establishment
question, and a single parent gets no supporting-person question.

## 2. Provincial tax — Form 428, 12 jurisdictions

Parameters PINNED (`docs/parameters/ty2025-provincial-brackets.json`): all 12
bracket tables, 59 bands, every one self-validated against CRA's printed
cumulative column. **Every provincial brackets node needs
`accumulate: "exact"`** — per-band rounding is off by a cent (Ontario band 3).

Still to extract per jurisdiction, then author:

- non-refundable credit amounts and the provincial credit rate (each Form 428
  prints its own rate — e.g. MB 10.8%, SK 10.5%)
- **Ontario**: surtax (two tiers) + Ontario Health Premium — do ON first, it
  is the hardest and therefore the best structural test
- provincial CWB / low-income reductions, where they exist
- `packages/compose` already holds the US state-composer architecture and fits
  Canada BETTER — every province except Quebec is collected on the T1 itself

**Quebec is out of scope and that is correct**: no Form 428, separate TP-1
return, which is why the 16.5% federal abatement exists.

## 3. Benefits — ALL of them

Enumerated from CRA form 5006-R (2025) Step 6, pages 7-8, so the list is the
return's own and not a recollection. Line numbers are T1 lines.

**Refundable credits on the return**

| Line | Credit | Authority | State |
|---|---|---|---|
| 44000 | Refundable Quebec abatement | ITA s. 120(2); FPFAA ss. 26-27 | **DONE** |
| 44800 | CPP/QPP overpayment | CPP s. 38 | to do |
| 45000 | EI overpayment | EI Act s. 96 | to do |
| 45200 | Refundable medical expense supplement | ITA s. 122.51 | to do — params ALREADY pinned (33,294 / 25% / 5%) |
| 45300 | Canada workers benefit | ITA s. 122.7 | **DONE**, incl. AB/QC/NU |
| 45350 | Canada training credit | ITA s. 122.91 | to do |
| 45355 | Multigenerational home renovation tax credit | ITA s. 122.92 | to do |
| 45400 | Refund of investment tax credit | ITA s. 127.1 | to do |
| 45600 | Part XII.2 tax credit | ITA s. 210.2 | to do |
| 45700 | Employee and partner GST/HST rebate | ETA s. 253 | to do |
| 46900 | Eligible educator school supply tax credit | ITA s. 122.9 | to do — max $1,000 x 25% |
| 47555 | Canadian journalism labour tax credit | ITA s. 125.6 | to do |
| 47556 | Return of fuel charge proceeds to farmers | ITA s. 127.42 | to do |
| 47600 | Tax paid by instalments | ITA s. 156 | to do |
| 47900 | Provincial/territorial credits (Form 479) | provincial | PROVINCIAL phase |

**Benefits paid outside the return**

| Benefit | Authority | Note |
|---|---|---|
| Canada Child Benefit | ITA ss. 122.6, 122.61 | dollar amounts blocked on a CRA indexation re-extract |
| GST/HST credit | ITA s. 122.5 | fully citable TODAY — do first |
| Advanced Canada workers benefit | ITA s. 122.72; Sch 6 Step 4 | |
| Canada Carbon Rebate | ITA s. 122.8 | **CHECK STATUS FIRST** — the fuel charge was removed in 2025; confirm against the pinned consolidation before assuming it still runs |

Design decision (Jason): `asOf` stays the TAX YEAR; add `baseTaxationYear`
and `benefitMonth` facts. Benefit years run July-June, so `asOf` alone cannot
carry both coordinates.

### Sequencing within benefits

Design decision taken (Jason): `asOf` stays the TAX YEAR; add
`baseTaxationYear` and `benefitMonth` facts. Benefit years run July–June, so
`asOf` alone cannot carry both coordinates.

- **GST/HST credit first** — s. 122.5(3.005). Every parameter is literal in
  the pinned consolidation and s. 117.1(2)(m.1) keeps them literal through
  base year 2026, so it needs NO new document. Note s. 122.5(4.6) zeroes the
  ordinary s. 122.5(3) amount for those months; "Canada Groceries and
  Essentials Benefit" is a program label with no statutory footing.
- **Canada Child Benefit** — s. 122.61. Percentages are statutory and encodable
  now; the DOLLAR amounts are 2016-base and must not be written as current.
  Blocked on re-extracting the CCB rows from CRA's indexation page (same page
  already used for `indexation-2025-2026.json`, keyed by benefit year).
- Then the remaining benefits.

## 4. Deferred federal features

Pension income splitting (s. 60.03), LCGE (s. 110.6), foreign tax credit
(s. 126), moving expenses (s. 62), loss carryovers (s. 111), instalments
(s. 156), AMT carryover (s. 120.2).

## 5. Validation — LAST, by instruction

- **taxtips.ca**: `robots.txt` is `Allow: /`; read their Terms before scripted
  access. Genuinely independent, and covers ALL provinces — which matters,
  because PolicyEngine Canada's provincial coverage is weak and blamario does
  Form 428 only for ON/BC/AB/MB. Use for parameter cross-checks and end-to-end
  spot checks; it is a poor automated regression oracle because a website
  cannot be version-pinned.
- Then the per-component PE-Canada harness (plan and venv ready; note the
  CWB/OAS year-key defect recorded in `harness/vendor/README.md`).

## Not in this queue

MCP server and playground retarget (deferred by Jason until the calculation is
complete), TY2026 (blocked until CRA publishes the 2026 T1 package in January
2027), Quebec provincial tax, and the US corpus, which stays on disk.
