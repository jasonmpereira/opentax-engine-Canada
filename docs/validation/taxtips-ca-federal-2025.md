# Federal validation against TaxTips.ca — TY2025

Date: 2026-08-01. Result: **16/16 checkpoints agree.**

This is the **first independent check** on the Canadian federal corpus.

## Why it was needed

Every other test in this repository derives from the two sources I read — the
Income Tax Act and CRA's forms. That makes them strong evidence and *not
independent* evidence: a misreading would be encoded in the rule and in the
test that checks it, and the two would agree with each other forever. The
parameter reconciliations (the bracket cumulative column, the 25 Schedule 6
chart figures, the T4127 payroll constants, the CCB base phase-out amounts)
are genuinely redundant, but they check *numbers*, not the *chain*.

TaxTips.ca is a calculator built by other people from the same primary law. It
is the first thing to compute a Canadian return and be compared with ours.

## Method

Their Detailed Canadian Tax Calculator is an **Excel-Web spreadsheet**, so a
headless fetch cannot run it — it was driven in a browser instead.

Settings: Ontario, tax year 2025, single, birth year varied by case. **CPP and
EI contributions switched OFF with insurable and pensionable earnings zeroed**,
because this corpus takes those as attested facts rather than computing them;
zeroing both sides makes the comparison like for like.

Comparable: their **"Fed Line 42000 Net federal tax"** against
`ca.federal.net_tax`.

**Rounding.** TaxTips displays whole dollars; this corpus computes to the cent.
Agreement means our cents round half-up to their dollar. An early run reported
two failures at exactly −$0.50 — that was a strict-less-than bound in my
comparison, not a disagreement. Worth recording, because it is the kind of
thing that gets mistaken for a real defect.

## Results

| Case | Ours | TaxTips |
|---|---|---|
| Employment $15,000 | $0.00 | $0 |
| $30,000 | $1,798.00 | $1,798 |
| $57,375 (top of 14.5% band) | $5,767.38 | $5,767 |
| $60,000 | $6,305.50 | $6,306 |
| $85,000 | $11,430.50 | $11,431 |
| $114,750 (top of 20.5%) | $17,529.25 | $17,529 |
| $150,000 | $26,694.25 | $26,694 |
| $177,882 (top of 26%) | $33,943.57 | $33,944 |
| $253,414 (top of 29%) | $56,078.54 | $56,079 |
| $300,000 | $71,451.92 | $71,452 |
| OAS clawback — net income | $106,668.10 | $106,668 |
| OAS clawback — net federal tax | $15,795.75 | $15,796 |
| No OAS — net income | $100,000.00 | $100,000 |
| No OAS — net federal tax | $14,304.63 | $14,305 |
| CWB worker — net federal tax | $1,073.00 | $1,073 |
| CWB worker — line 45300 | $1,633.00 | $1,633 |

Their basic personal amount also matched ours at every point, including the
drop from $16,129 to $14,538 once the s. 118(1.1) phase-out completes above
$253,414.

## The result that matters most

**The OAS clawback case independently confirms a defect found and fixed the
same day.** The s. 60(w) deduction was missing entirely from this corpus: net
income was overstated by the whole of the clawback for every affected filer.
TaxTips produces $106,668 — the CORRECTED figure, being $109,000 less the
$2,331.90 repayment. Their line 42000 also excludes the recovery tax, which
independently confirms the other fix: line 42200 is a Step 6 sibling of line
42000, not a component of it.

An outside source confirming a same-day correction is precisely what a
differential oracle is for.

## Licensing

TaxTips.ca's stated policy permits reproduction of up to 3,000 characters with
attribution and no modification. Their content, tables and calculators are
copyright Boat Harbour Investments Ltd.

**Only the numeric comparison results are recorded here.** A computed figure is
a fact rather than an original work — the same distinction this repository
already draws for CRA forms, whose values are committed while the documents are
not. Their rate and credit TABLES are not copied into this repository and
should not be: bulk reproduction would exceed the allowance and they are
explicitly protected. That is also the right engineering call, since a website
cannot be version-pinned and would make a poor regression baseline.

Source: TaxTips.ca Canadian Income Tax Calculator, https://www.taxtips.ca

## What this does and does not establish

**Does:** the federal bracket table, the basic personal amount and its
phase-out, the Canada employment amount, the age and pension credits, the OAS
clawback with its s. 60(w) deduction, and the standard Canada Workers Benefit
all agree with an independent implementation across the full income range.

**Does not:** AMT, the alternative-minimum interaction, capital losses, the
GST credit, the CCB, the deferred federal features, or any province. TaxTips
covers some of these and they are the obvious next checkpoints; others (AMT in
particular) would need scenarios built specifically to trigger them.

Regression-locked in `packages/corpus-ca-federal/test/taxtips-validation.test.ts`.

---

## Provincial and territorial validation — 2026-08-03

All twelve Form 428 jurisdictions were validated the same way as federal, at
the same six incomes ($15,000 / $30,000 / $60,000 / $85,000 / $150,000 /
$300,000), with CPP and EI switched off and insurable/pensionable earnings
zeroed so the comparison is like-for-like. The compared field is TaxTips'
"Provincial or territorial tax", T1 line 42800.

**71 of 72 checkpoints agree with the oracle.** The exception is Manitoba at
$300,000, and it was resolved against TaxTips by going to the statute.

**The Income Tax Act (Manitoba), C.C.S.M. c. I10, s. 4.6(3.0.1)** — "Reduced
amount if income exceeds $200,000" — reduces the basic personal amount by
`A x (B / $200,000)`, where A is the $15,780 set by para. 4.6(3)(c) and B is
"the lesser of (a) $200,000; and (b) the amount by which the individual's
income for the year exceeds $200,000". CRA's Worksheet MB428 agrees. TaxTips'
calculator implies 8% per dollar rather than 7.89%, which would reach nil at
$397,250 rather than the $400,000 both the statute and the form give.

Three independent sources confirm the statutory reading, one of them being
TaxTips itself: their Manitoba rates page states the amount "reaches zero when
net income is $400,000 and above", and EY and Sun Life both put the effect at
"0.85% on ordinary income" with "$1,704" of credit eliminated — $15,780 x
10.8% is $1,704.24 and $1,704.24 / $200,000 is 0.852%, against 0.864% for an
8% reduction. **TaxTips' calculator disagrees with TaxTips' own rates page.**

That case is therefore asserted against the statute rather than the oracle,
and it is the only place in the suite where the two part.

A senior sweep (born 1955, $40,000 / $60,000 / $90,000) was run against Ontario
and BC after the age-amount phase-out was fixed; 6/6.

### Comparison tolerance

TaxTips displays whole dollars, so a computed figure is compared after
rounding half-up to the nearest dollar. One BC case lands at exactly $x.50 and
is only equal under half-up — an earlier strict-less-than-50-cents bound
reported it as a false failure. The bound was mine, not a disagreement.

### What the oracle caught that unit tests could not

An oracle is also not always right, and the Manitoba case above is the proof:
a disagreement is a prompt to go to the source, not a verdict. Three defects,
though, were found only because an independent implementation disagreed:
the ungated Ontario spouse amount, the missing Ontario LIFT credit, and the
missing Yukon Canada employment amount. Each was a real error in this engine.
That is the argument for keeping an external oracle in the loop even though a
website cannot be version-pinned and is therefore a poor automated regression
target.
