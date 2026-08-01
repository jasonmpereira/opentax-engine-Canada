# TY2026 readiness

What is known, what is verified, and what still blocks a TY2026 rule set.
Status as of 2026-08-01. Parameters pinned in
[`../parameters/indexation-2025-2026.json`](../parameters/indexation-2025-2026.json).

The corpus currently **refuses for TY2026 by design** — every rule carries
`effectiveTo: "2026-01-01"`, so a 2026 evaluation raises `NoApplicableRule`
rather than silently reusing the 2025 table. That is still the right state, and
this note says precisely how far it is from being closeable.

---

## 1. The headline finding: the lowest rate is 14%, and this time the statute agrees

TY2025 has a trap. ITA s. 117(2)(a) reads **14%**, but the year is administered
at a blended **14.5%** because Bill C-4's cut took effect mid-year. Encoding the
statute as written gives the wrong answer for 2025.

**TY2026 does not have that trap, and it would be a mistake to assume it
inherits one.** CRA's T4127, 121st edition, effective January 1 2026 (marked
"Updated May 2026"), page 6:

> On May 27, 2025, the Government of Canada tabled a Notice of Ways and Means
> Motion with proposed legislation that reduces the lowest income tax rate from
> 15% to 14%. For 2025, the lowest tax rate was set at 14.5%. Effective July
> 2025, a prorated tax rate of 14% was used. **For 2026 and subsequent tax
> years, the lowest federal tax bracket will be 14%.**

The pinned ITA consolidation (current to 2026-06-14, last amended 2026-04-01)
already reads 14% at s. 117(2)(a). Statute and administration agree.

Because s. 248(1) defines "appropriate percentage" as the lowest s. 117(2)
rate, **every s. 118 credit inherits 14% for TY2026**, exactly as it inherits
14.5% for TY2025.

## 2. The 2026 bracket table, and why we can trust it

| Threshold | Rate | T4127 constant K |
|---|---|---|
| $0 | 14% | 0 |
| $58,523 | 20.5% | 3,804 |
| $117,045 | 26% | 10,241 |
| $181,440 | 29% | 15,685 |
| $258,482 | 33% | 26,024 |

T4127 Table 8.1 publishes K for the payroll formula `tax = R x income − K`. K is
redundant — it is derivable from the rates and thresholds — so it checks both.
All five reconcile exactly:

    K(n) = K(n-1) + (R(n) - R(n-1)) x A(n)
    -> 0, 3804, 10241, 15685, 26024

This is the 2026 counterpart of the 2025 bracket table's printed cumulative-tax
column, and it is the strongest evidence available for a year whose T1 package
does not exist yet. The thresholds also match CRA's indexation page
independently.

**Consequence for AMT.** s. 127.51 element C is "the first dollar amount for the
year referred to in paragraph 117(2)(d)". For TY2026 that is **$181,440**. It
must be taken from the bracket table, never by indexing $177,882 on its own.
`test/amt.test.ts` carries a test whose job is to fail if someone does.

## 3. What else is already sourced for 2026

From CRA's indexation page. Every 2025 figure in the same table reproduces the
corpus's existing pins exactly, which is a broad independent confirmation of
work already done.

| | 2026 | 2025 |
|---|---|---|
| Indexation factor | 2.0% | 2.7% |
| Basic personal amount (base / supplement / max) | 14,829 / 1,623 / 16,452 | 14,538 / 1,591 / 16,129 |
| Age amount (max / threshold) | 9,208 / 46,432 | 9,028 / 45,522 |
| Disability amount (base / child supplement) | 10,341 / 6,032 | 10,138 / 5,914 |
| Canada employment amount | 1,501 | 1,471 |
| Medical expense 3%-of-income ceiling | 2,890 | 2,834 |
| Canada caregiver, other infirm dependants | 8,773 | 8,601 |
| OAS repayment threshold | 95,323 | 93,454 |
| CWB basic (max single / family) | 1,665 / 2,869 | 1,633 / 2,813 |
| CWB basic (phase-out single / family) | 27,392 / 31,251 | 26,855 / 30,639 |
| CWB disability (max / phase-out single / family) | 860 / 38,495 / 50,377 | 843 / 37,740 / 49,389 |
| Secondary earner exemption | 16,714 | 16,386 |

## 4. What blocks a complete TY2026 rule set

**The 2026 T1 package does not exist and cannot until January 2027.** CRA
publishes a tax year's forms in January of the following year — the 2025
package this corpus is built on was published in January 2026. Several pinned
TY2025 parameters came from the forms and from nowhere else:

- the **top-up tax credit** constants ($8,319.38 and 3.45%), which are
  themselves derived from the bracket threshold and the rate gap, and so would
  change shape entirely at 14% — the 2025 credit exists to restore a 15% rate
  that no longer applies
- the **pension income amount** and **tuition** figures, absent from the
  indexation page
- the **basic personal amount phase-out mechanics** as CRA operationalises
  them on Worksheet 5000-D1
- the AB/QC/NU **CWB agreement amounts**, which appear in no legal instrument
  at all and exist only on the provincial Schedule 6 forms

The top-up credit is the sharpest of these. It was introduced for TY2025
specifically to hold certain credits at 15% while the rate fell to 14.5%. What
happens to it at a full-year 14% is a question about the *design* of the
credit, not about indexation, and nothing currently in hand answers it.

## 5. Recommendation

Do **not** author a partial TY2026 rule set. A half-versioned year is its own
trap: the bracket rule would answer while the credit rules refused, and
`ca.federal.net_tax` would refuse for a reason that looks like a bug rather
than a decision. The current behaviour — refuse the whole year — is honest and
already tested.

When the work is done, it is bounded and mechanical for everything in §3, and
blocked on §4 for the rest. The two things to carry into it:

1. **14%, not 14.5%, and not 15%.** Verified twice over.
2. **The AMT exemption is $181,440**, taken from s. 117(2)(d) — not indexed
   independently.
