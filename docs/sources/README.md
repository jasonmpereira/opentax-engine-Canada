# docs/sources — Crown source texts

Reproduced federal law consolidations, held in-repo because their license
permits it. **Only Crown works whose registry row in
[`docs/SOURCES-CA.md`](../SOURCES-CA.md) says `excerpt-permitted: yes` may
ever be added here.** Commercial-publisher texts are barred from this
repository entirely (Banshee H5, veto-backed).

## Reproduction notice (SI/97-5)

The consolidations in this directory are reproduced from the Department of
Justice Canada's Justice Laws Website (laws-lois.justice.gc.ca) under the
Reproduction of Federal Law Order, SI/97-5. They are **not official versions**
of the legislation. They are provided for reference; for the purposes of
interpreting and applying the law, consult the official versions published by
the Department of Justice Canada.

## Contents

| file | statute | consolidation | sha256 (prefix) |
|---|---|---|---|
| `ita-consolidated-2026-06-14.pdf` | Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.) | current to 2026-06-14, last amended 2026-04-01 (3,827 pp, bilingual) | `31cc0fee5bcb1521` |
| `ita-consolidated-2026-06-14.xml` | Income Tax Act — LIMS XML (English) | current to 2026-06-14, last amended 2026-04-01 | `f65398c6f8a1006a` |
| `itr-consolidated-2026-06-14.pdf` | Income Tax Regulations, C.R.C., c. 945 | current to 2026-06-14, last amended 2026-03-26 (1,361 pp, bilingual) | `fd624ad485ede26b` |
| `itr-consolidated-2026-03-31.xml` | Income Tax Regulations — LIMS XML (English) | current to 2026-03-31, last amended 2026-03-26 | `67841e2c5ed4fe1c` |
| `fpfaa-consolidated-2026-03-31.xml` | Federal-Provincial Fiscal Arrangements Act, R.S.C. 1985, c. F-8 — LIMS XML (English) | current to 2026-03-31, last amended 2026-03-26 | `d4da43e70b46b6cd` |

The ITR XML snapshot's "current to" date (2026-03-31) is earlier than the
PDF's (2026-06-14), but both carry the same last-amended date (2026-03-26),
so their substantive content is identical. **The XML files are the preferred
machine-readable versions** — structured by section with LIMS ids and
in-force dates — use them for chunking, retrieval, and pinpoint citation;
the PDFs serve as the human-readable bilingual reference.

When a newer consolidation is adopted, add it alongside (dated filename),
update the registry row's `revision-date`, and only remove the old one once no
rule citation pins it.

FPFAA carries the Quebec abatement. s. 26 defines "tax abatement" by reference
to "tax otherwise payable under this Part within the meaning assigned by
subsection 120(4) of the *Income Tax Act*", and s. 27(1) increases it by the
unit numbers in ss. 27(2) and 27(3) — 8.5 and 5. With ITA s. 120(2)'s 3%, that
is the 16.5%. No PDF: the mirror serves none, and the XML is the preferred
machine-readable form in any case.

## Verification against the official mirror

`laws-lois.justice.gc.ca` was unreachable from the cloud environment this
corpus was largely built in (egress proxy CONNECT 403, same denial as
`canada.ca` — see
[`../research/m0/cra-parameter-pins.md`](../research/m0/cra-parameter-pins.md)).
**As of 2026-08-01 it answers 200 from Jason's local machine**, so the direct
route is available again; the mirror remains the working route because it is
scriptable and the verification record below is built on it.
Justice Canada also publishes every consolidated federal instrument as XML on
GitHub at [`justicecanada/laws-lois-xml`](https://github.com/justicecanada/laws-lois-xml),
refreshed roughly biweekly, and **GitHub egress is allowed**. That mirror is
the working route for verification and for future consolidations.

**Verified 2026-08-01** against mirror `main` @ `14e448e` ("TOPS Update
2026-07-24"): all three XML files here reproduce the mirror **exactly**, and
their `lims:current-date` / `lims:lastAmendedDate` values match the table
above — ITA current to 2026-06-14 / last amended 2026-04-01, ITR current to
2026-03-31 / last amended 2026-03-26, FPFAA current to 2026-03-31 / last
amended 2026-03-26. `check_mirror.py` reports 3/3 in sync. The mirror's
2026-07-24 refresh moved no instrument, so nothing is stale.

> **Bootstrapping a new instrument.** `check_mirror.py --update` cannot do it:
> `check()` tests for the local file *before* contacting the mirror and
> returns MISSING without fetching, so the first copy must be vendored by
> hand (`git cat-file -p HEAD:eng/acts/F-8.xml`, then `normalize()` from
> `check_mirror` itself — one implementation, no second normalizer). The
> SOURCES row then makes it self-verifying from that point on.

> **Comparing by hand?** A plain `sha256sum` of each *committed* file
> reproduces its hash in the table above — the committed XML copies are
> stored already normalized, and the PDF hashes are simply the raw sha256 of
> the committed bytes (the mirror serves no PDFs, so there is no mirror
> comparison for those two rows). What will *not* match is hashing the
> mirror's XML bytes directly: the mirror serves the XML with a UTF-8 BOM
> and `encoding="utf-8"` in the declaration — a 20-byte header difference
> and nothing else. Normalize first (BOM stripped, declaration reduced to
> `<?xml version="1.0"?>`), or use the tool below, which does so and never
> rewrites the body.

### Consolidation-update workflow

Run the check on a cadence (the mirror updates roughly biweekly), and always
before an M-gate freeze:

```sh
python3 tools/lims-sync/check_mirror.py
```

Exit 0 means every file matches. On drift the tool prints the mirror's new
`current-date` and the exact follow-ups. To adopt a newer consolidation:

1. `python3 tools/lims-sync/check_mirror.py --update` — vendors the mirror's
   version as `<instrument>-consolidated-<current-date>.xml`, normalized.
2. Fetch the matching bilingual PDF when a canada.ca-capable route exists; the
   PDF is human reference only, so the XML may lead it.
3. Update the contents table above (filename + normalized sha256) and the
   `revision-date` on the registry row in [`../SOURCES-CA.md`](../SOURCES-CA.md).
4. Re-run any `lims-chunker` extraction, and re-check rule `Citation` excerpts
   and validity windows that pin the superseded consolidation — LIMS
   `inforce_start` dates move when a provision is amended.
5. Keep the superseded file until no citation references it.

See [`../../tools/lims-sync/README.md`](../../tools/lims-sync/README.md) for
adding further instruments (EI Act, OAS Act) to the check.
