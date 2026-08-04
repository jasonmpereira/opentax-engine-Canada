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

## STATUS 2026-08-03 — ALL TWELVE JURISDICTIONS COMPLETE AND VALIDATED

Facts 33 -> 74. Rules 55 -> 152. Tests 589 -> 857.

**Every step of the queue is done.** Federal is validated 16/16 and all twelve
Form 428 jurisdictions are validated against TaxTips.ca. `ca.provincial_tax`
dispatches on the `province` fact, so a caller needs no per-province rule id.

### Step 6 results — the province loop

| Jurisdiction | Form | Result | Notes |
|---|---|---|---|
| Ontario | ON428 | 6/6 | surtax (two cumulative tiers), health premium, LIFT |
| British Columbia | BC428 | 6/6 | tax reduction self-validates at $40,807 |
| Alberta | AB428 | 6/6 | new 8% bracket; supplemental credit; 60% donations |
| Saskatchewan | SK428 | 6/6 | senior supplementary $2,028; $7,704 per child |
| Manitoba | MB428 | 6/6* | *$300,000 asserted against the statute — see below |
| New Brunswick | NB428 | 6/6 | family-income reduction, $1,604 cap |
| Nova Scotia | NS428 | 6/6 | steepest taper, 5% above $15,000 |
| Prince Edward Island | PE428 | 6/6 | six amounts, two age-based, no cap |
| Newfoundland | NL428 | 6/6 | eight brackets; threshold moves, not the rate |
| Northwest Territories | NT428 | 6/6 | — |
| Nunavut | NU428 | 6/6 | $722 volunteer credit sits in Part C |
| Yukon | YT428 | 6/6 | inherits the FEDERAL amounts entirely |
| Quebec | — | refuses | files a TP-1; no Form 428 exists |

### Defects the oracle found that no unit test could

1. **Ontario spouse amount ungated** — a single filer collected $10,823,
   surfacing as a ~$306 surtax shortfall because the surtax runs on tax AFTER
   credits.
2. **Ontario LIFT credit missing** — at $30,000 it erases the entire tax.
3. **Yukon Canada employment amount missing** — a constant $93.74 at every
   income. Yukon's Part B is the ONLY Form 428 in Canada that carries it.

Two more were found by reading Alberta's worksheet, and applied to every
province at once by moving Part B into a shared builder:

4. **The age amount did not phase out.** Every province mirrors s. 118(2) with
   its own threshold and a common 15% rate. Ontario and BC each gave the full
   maximum — $314 of Ontario tax at $40,000.
5. **The pension amount was age-gated.** s. 118(3) has no age condition.

And one found by a test rather than the oracle:

6. **Alberta's supplemental credit measured on the credit, not the amounts**,
   applying the 8% twice so it was always nil. The sweep could not see it
   because it carries no medical expenses.

### The Manitoba disagreement — RESOLVED 2026-08-03 in this engine's favour

Settled by the statute, not by argument. **The Income Tax Act (Manitoba),
C.C.S.M. c. I10, s. 4.6(3.0.1)**, headed "Reduced amount if income exceeds
$200,000", reduces the basic personal amount by `A x (B / $200,000)` where A
is the $15,780 set by para. 4.6(3)(c) and B is *"the lesser of (a) $200,000;
and (b) the amount by which the individual's income for the year exceeds
$200,000"*. B's own $200,000 cap is what makes the amount reach nil at exactly
$400,000 and go no further — the rule now mirrors that construction literally
rather than flooring the subtraction.

CRA's Worksheet MB428 agrees, stating it three ways, with read-only fields
carrying base $15,780 and the $200,000 threshold at both line 3 and line 5.

TaxTips' **calculator** still differs inside the range (~$10 of tax at
$300,000), implying 8% per dollar against the statute's 7.89%. Three
independent sources say otherwise, including TaxTips itself:

- TaxTips' own Manitoba rates page: $15,780 "reaches zero when net income is
  $400,000 and above".
- EY and Sun Life both state the effect as **"0.85% on ordinary income"** over
  the range with **"$1,704"** of credit eliminated. $15,780 x 10.8% =
  $1,704.24, and $1,704.24 / $200,000 = **0.852%**.

An 8% reduction would eliminate $1,728 at 0.864% and reach nil at $397,250.
TaxTips' calculator disagrees with TaxTips' own rates page.

**All 72 provincial checkpoints now stand**, 71 against the oracle and the
Manitoba $300,000 case against the statute. No open disagreements remain.

### Step 3 — the known-gaps sweep, DONE 2026-08-03

Every item on the gap list is closed. Facts 74 -> 98, rules 152 -> 167, tests
857 -> 950. All 88 previously validated checkpoints are untouched, because
every new credit is conditional on a fact defaulting to nil or false.

**Federal credit ladder completed.** Twelve T1 Step 5 Part B lines were simply
absent: 30400 eligible dependant, 30425/30450/30500 Canada caregiver, 31220
and 31240 volunteer services, 31270 home buyers', 31285 home accessibility,
31300 adoption, 31800 disability transferred, 32400 tuition transferred, 32600
amounts transferred from a spouse. Plus element C of para. 118(1)(a), the
$2,687 infirm augment to the spouse amount.

The worst was the ELIGIBLE DEPENDANT AMOUNT. It was modelled in all twelve
provincial Forms 428 and in no federal rule, so a single parent got provincial
relief and no federal relief — $2,338.71 of credit.

**Provincial mirrors.** Five attested facts cover all twelve jurisdictions for
the caregiver, infirm-dependant and three transfer lines. The lines are NOT
uniform and the forms were scanned rather than assumed: Ontario and BC have no
line 58200, Ontario/Alberta/Saskatchewan have no line 58600, and Yukon takes
the FEDERAL caregiver amounts because its lines read "amount from line 30425
of your return".

**CWB — an OVERSTATEMENT found and fixed.** The phase-out measured on the
taxpayer's own net income, but Schedule 6 line 13 adds both columns, so
couples' benefit was too high. The secondary earner exemption (line 14) landed
at the same time and errs the other way. Validated against TaxTips on the case
where they do not offset: $2,159 against this engine's $2,158.85, where the
old code said $2,813.

**Part C credits.** The minimum tax carryover is COMPUTED in every
jurisdiction — a stated percentage of federal line 40427, and the percentages
follow no pattern (24.63% Ontario to 60% Newfoundland). The federal political
contribution credit is computed too, and its tier table self-validates the way
the rate tables do. Three provincial credits are attested. Ontario's health
premium is protected: the Part C credits are applied inside it, so they cannot
erase a premium the province still charges.

**Adjusted income (s. 122.6).** Every income-tested benefit was measuring on
line 23600. UCCB and RDSP income are now modelled, are taxable, and are
stripped back out of adjusted income — so they raise tax without reducing a
benefit, as the Act intends.

**Two deliberate additions to the refusal list**, both conditional:
  - ADOPTION EXPENSES (s. 118.01). The indexed cap is in no pinned source —
    the statute carries the 2017-base $15,000, the T1 line and guide state no
    maximum, and CRA's indexation page does not list it.
  - THE YUKON FIRST NATIONS CREDIT (Form YT432). It abates a SHARE of both
    Yukon and federal tax under each First Nation's self-government agreement,
    and can be a large fraction of the whole liability.

### Step 3 continued — the remaining tax rules, DONE 2026-08-03

Facts 98 -> 103, rules 167 -> 169, tests 950 -> 973, and 102 oracle-validated
assertions still hold.

**TWO REFUSALS CLOSED.**
  - ADOPTION EXPENSES needed one number, the TY2025 indexed cap of $19,580 per
    eligible child. CRA does not publish it on the indexation page and the T1
    line and guide both omit it, so it could not be pinned from anything in
    this repository. Three independent sources state it identically. The
    arithmetic check is why it is trustworthy AND why it was never written
    from memory: $19,580 / 1.027 is $19,065.2, so TY2024 was $19,065 and not
    the $19,066 first assumed — which would index to $19,581.
  - THE ABIL closed for a better reason: the refusal rested on a mistake about
    where the deduction lives. It claimed para. 3(d) needed a general loss
    chain, when CRA gives an allowable business investment loss its para. 3(d)
    effect as an ordinary Step 3 deduction at line 21700.

**FOUR APPROXIMATIONS CLOSED**, one of which was the only place this corpus
erred toward too LITTLE tax:
  - THE TRAINING CREDIT now reduces the tuition amount (s. 118.5(1.2)). CRA's
    Schedule 11 line 6 is "line 1 minus line 5" — the schedule confirms it
    exactly.
  - THE VOLUNTEER CREDIT reads HOURS. s. 118.06(2)(a) counts firefighting and
    search-and-rescue hours TOGETHER toward 200, so a filer with 120 and 90
    lost the whole $6,000 under the old pair of booleans.
  - s. 63(2) reaches a NON-SPOUSE supporting person. Keying on marital status
    alone let two co-resident parents who are neither married nor common-law
    escape the cap, so the HIGHER earner could take the full deduction.
  - PARA. 3(d) landed, so a current-year business loss can be entered at all.

**THE TUITION CARRYFORWARD landed with the room that caps it** — Schedule 11
in full. The claim was previously uncapped, which was wrong in both
directions: a student at $20,000 with $15,000 of fees can use $2,400 of it,
and a returning student's assessed balance did nothing. Validated against
TaxTips on line 32300 ITSELF, 4/4, which checks the room conversion and the
claim ordering independently of everything downstream.

### What remains, and why

THREE REFUSALS, none of them a missing fact:
  - QUEBEC provincial tax — out of scope by design. Quebec files a TP-1, so
    there is no Form 428 and no line 42800 amount.
  - YUKON FIRST NATIONS CREDIT (Form YT432) — abates a SHARE of both Yukon and
    federal tax, set by each First Nation's own agreement.
  - CANADA CARBON REBATE (s. 122.8) — unresolvable. In force but carries no
    amounts, and the fuel charge was removed in 2025.

STATED APPROXIMATIONS, all now understatements of relief:
  - The s. 118.61 tuition transfer OUT is not modelled. It does not affect
    this return — Schedule 11 computes it from what is left AFTER line 17 —
    only next year's carryforward balance.
  - Of the s. 122.6 exclusions, the s. 79 surrender gains, the ss. 40(3.21)
    gain and the paras. 20(1)(ww) / 60(y) / 60(z) deductions are not
    expressible. Each needs the income or deduction it excludes modelled first.
  - Boarding-school and overnight-camp periodic limits under s. 63 are not
    distinguished from ordinary child care.

CARRYFORWARD BALANCES stay attested by design — single-year engine, CRA
maintains them.

### Earlier status, retained

Steps 1 to 5 completed 2026-08-01 to 08-03: fact-catalogue expansion, every
T1 Step 6 refundable credit, all benefits (CWB across four jurisdictions,
GST/HST credit, CCB + CDB, Quebec abatement, advanced CWB reconciliation), the
deferred federal features, and federal validation at 16/16.

Two defects in pre-existing federal code were found during that work and both
were independently confirmed by TaxTips: `net_tax` wrongly included the OAS
recovery tax (line 42200 is a Step 6 SIBLING of line 42000), and the s. 60(w)
deduction was missing entirely, overstating net income for every clawback
filer.

---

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

## 5. Validation — DONE

Federal 16/16 and all twelve Form 428 jurisdictions validated; see the status
section above. Method and licensing position:

- **taxtips.ca**: `robots.txt` is `Allow: /`; read their Terms before scripted
  access. Genuinely independent, and covers ALL provinces — which matters,
  because PolicyEngine Canada's provincial coverage is weak and blamario does
  Form 428 only for ON/BC/AB/MB. Use for parameter cross-checks and end-to-end
  spot checks; it is a poor automated regression oracle because a website
  cannot be version-pinned.
- Then the per-component PE-Canada harness (plan and venv ready; note the
  CWB/OAS year-key defect recorded in `harness/vendor/README.md`).

## Step 6 and the wiring — DONE 2026-08-03

T1 STEP 6 WAS ENTIRELY MISSING. The corpus computed net federal tax and
provincial tax and then stopped, so it could never answer the question a filer
actually asks. The tell was `incomeTaxDeducted`: a fact in the catalogue with
nothing consuming it. Lines 43500, 48200, 48400 and 48500 now compute.

THE MCP SERVER was still serving the US corpus — the tax rules were Canadian
and the oracle exposing them was not. Six US-shaped tools removed (business,
fiduciary, s. 152 dependent, tipped occupation, filing-status comparison, and
compute_state_return, which is redundant now that ca.provincial_tax dispatches
inside one corpus). Nine remain. The fact partition is rebuilt around the T1.

THE PLAYGROUND is retargeted, form and all. Fixing it surfaced a silent wrong
introduced in the doing: the ledger read the provincial line with `?? 0n`
against a federal-only target, so a Quebec return rendered "Provincial tax
$0.00" instead of refusing. Both the target and the fallback are fixed, and the
page was verified in a browser rather than trusted to compile.

packages/compose and packages/corpus-us-federal stay on disk by Jason's
decision; the US corpus remains a devDependency of cli and solve for their own
fixture tests.

## The T1 line sweep — 2026-08-03

Every remaining TY2025 gap was found by walking each numbered line of the T1
against the corpus, not by a test. That sweep should have been run months ago;
it took minutes and found things a year of unit tests had not.

**TWO GAPS MADE NUMBERS COME OUT TOO LOW.**

- TAX ON SPLIT INCOME (s. 120.4, line 40424 and Form 428 line 61510) was
  entirely absent, federally and in all twelve provinces. It slipped past
  `net_tax_completeness`, the guard built for exactly that class of gap, whose
  note claimed no unmodelled additive component of line 42000 remained — true
  only in the sense that nobody had looked. s. 120.4(3)'s floor matters as much
  as the addition: without it the basic personal amount alone eats $2,338 of
  the tax just added. The forms disagree on where line 61510 lands — eleven put
  it before the credits, Ontario after, and Ontario then removes it again
  before the surtax.
- WORKERS' COMPENSATION, SOCIAL ASSISTANCE AND NET FEDERAL SUPPLEMENTS (lines
  14400/14500/14600) were not representable. They change no tax — in at line
  14700, out at line 25000 — but they raise NET income, which every
  income-tested benefit measures on. Omitting them OVERSTATED benefits.

Para. 20(1)(ww) tied the two together: it deducts split income from income, so
TOSI is taxed only at 33% — but s. 122.6 paragraph (b) adds it back for
benefits. Modelling TOSI without that add-back would have overstated every
benefit for the filers it applies to.

**TWENTY-TWO MORE LINES**, all safe-direction, are now closed: the Step 2
income lines, the Step 3 deductions, the four Division C lines and the last two
line 41600 credits. Where each lands is the substance and is tested — the
Division C four cut tax without cutting a benefit; the Step 3 deductions cut
both.

**THE SWEEP NOW COMES BACK CLEAN.** The four lines it still reports are not
gaps: professional, commission and farming income are one bucket in
selfEmploymentIncome, and the pension adjustment deducts nothing.

Rules 175 -> 181, facts 105 -> 132, tests 964 -> 1,014, and all 96 oracle-
validated assertions still hold.

## Not in this queue

TY2026 (blocked until CRA publishes the 2026 T1 package in January
2027), Quebec provincial tax, and the US corpus, which stays on disk.
