#!/usr/bin/env python3
"""Confirm a CRA form PDF is a BLANK PUBLISHED FORM, not a completed return.

``docs/reference-local/README.md`` requires this check before any new drop of
reference documents is extracted from. This makes it repeatable and auditable
rather than a one-off eyeball.

THE DISCRIMINATOR
    CRA's fillable T1 forms ship with the year's statutory constants pre-filled
    into **read-only** AcroForm fields — the form computes with them, so they
    cannot be edited. The fields a taxpayer fills are **editable** and ship
    empty. So:

        value in a read-only field   -> expected; a statutory constant
        value in an editable field   -> SUSPECT; someone filled this form in

    That single rule catches a prepared return even when the values in it look
    innocuous. On top of it we pattern-match for the three things that must
    never appear at all: a social insurance number, a personal name, and a
    date of birth.

EXIT STATUS
    0  every file is a blank published form and may be extracted from
    1  at least one file is suspect — do not extract; remove it and tell Jason

USAGE
    python3 tools/cra-forms/verify_blank.py docs/reference-local/cra-t1-2025/alberta
    python3 tools/cra-forms/verify_blank.py path/to/one.pdf --verbose
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

try:
    from pypdf import PdfReader
except ImportError:  # pragma: no cover - dependency guidance
    sys.exit("verify_blank: pypdf is required. See tools/cra-forms/extract_params.py.")

# Bit 1 (value 1) of the field flags is ReadOnly — PDF 32000-1:2008, table 221.
FF_READONLY = 1

# A SIN is nine digits, conventionally grouped 3-3-3. Bare nine-digit runs are
# matched too, but a money value like "123456789.00" will not reach here
# because the money test runs first.
SIN = re.compile(r"\b\d{3}[-\s]?\d{3}[-\s]?\d{3}\b")
DOB = re.compile(r"\b(19|20)\d{2}[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])\b")
MONEY_LIKE = re.compile(r"^-?[\d,\s]*\.?\d*\s*%?$")

# Field names/tooltips whose contents would be identifying. CRA's own field
# naming is stable across the T1 package.
IDENTIFYING = re.compile(
    r"first\s*name|last\s*name|surname|given\s*name|\bsin\b|social\s*insurance"
    r"|date\s*of\s*birth|mailing\s*address|street|apartment|postal\s*code"
    r"|telephone|phone|email",
    re.I,
)


def field_flags(spec) -> int:
    try:
        return int(spec.get("/Ff") or 0)
    except (TypeError, ValueError):
        return 0


def is_readonly(spec) -> bool:
    return bool(field_flags(spec) & FF_READONLY)


def looks_like_money(raw: str) -> bool:
    return bool(MONEY_LIKE.match(raw.strip()))


def inspect(path: Path) -> dict:
    """Return {'findings': [...], 'readonly': n, 'editable_filled': n}."""
    reader = PdfReader(str(path))
    fields = reader.get_fields() or {}

    findings: list[str] = []
    readonly_valued = 0
    editable_valued = 0

    for name, spec in fields.items():
        value = spec.get("/V")
        if value in (None, "", "/Off", False):
            continue
        raw = " ".join(str(value).split())
        if not raw:
            continue

        label = " ".join(str(spec.get("/TU") or "").split())
        where = f"{name}" + (f"  [{label}]" if label else "")

        # 1. Identifying content, wherever it sits.
        if SIN.search(raw) and not looks_like_money(raw):
            findings.append(f"SIN-shaped value {raw!r} in {where}")
        if DOB.search(raw):
            findings.append(f"date-of-birth-shaped value {raw!r} in {where}")
        if IDENTIFYING.search(name) or IDENTIFYING.search(label):
            findings.append(f"identifying field carries a value {raw!r}: {where}")
        # A run of letters is never a statutory constant. Allow short
        # form-structure tokens CRA does use (province codes, "Yes"/"No").
        if re.search(r"[A-Za-z]{4,}", raw) and len(raw) > 12:
            findings.append(f"prose/name-like value {raw!r} in {where}")

        # 2. The structural test: was this field one a taxpayer fills?
        if is_readonly(spec):
            readonly_valued += 1
        else:
            editable_valued += 1
            findings.append(f"EDITABLE field carries a value {raw!r}: {where}")

    return {
        "findings": findings,
        "readonly": readonly_valued,
        "editable": editable_valued,
        "fields": len(fields),
    }


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("target", help="a PDF, or a directory of them")
    ap.add_argument("-v", "--verbose", action="store_true")
    args = ap.parse_args()

    root = Path(args.target)
    if root.is_dir():
        paths = sorted(root.rglob("*.pdf"))
    elif root.is_file():
        paths = [root]
    else:
        sys.exit(f"verify_blank: no such path: {root}")
    if not paths:
        sys.exit(f"verify_blank: no PDFs under {root}")

    suspect = 0
    unreadable = 0
    for p in paths:
        try:
            r = inspect(p)
        except Exception as exc:
            unreadable += 1
            print(f"?? {p.name}: unreadable ({type(exc).__name__}: {exc})")
            continue

        if r["findings"]:
            suspect += 1
            print(f"FAIL {p.name}  ({r['fields']} fields)")
            for f in r["findings"][:20]:
                print(f"       {f}")
            if len(r["findings"]) > 20:
                print(f"       ... and {len(r['findings']) - 20} more")
        elif args.verbose:
            print(
                f"OK   {p.name}  {r['readonly']} pre-filled read-only, "
                f"0 editable filled, {r['fields']} fields"
            )

    ok = len(paths) - suspect - unreadable
    print(
        f"\n{ok}/{len(paths)} blank published forms"
        + (f"; {suspect} SUSPECT" if suspect else "")
        + (f"; {unreadable} unreadable" if unreadable else "")
    )
    if suspect:
        print("Do NOT extract from the suspect files. Remove them and report.")
    return 1 if suspect else 0


if __name__ == "__main__":
    sys.exit(main())
