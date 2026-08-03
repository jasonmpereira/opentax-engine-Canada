#!/usr/bin/env python3
"""Dump a CRA Form 428 for encoding: the pre-filled read-only AcroForm
constants (with their /TU tooltips, the only trustworthy semantic label) and
the full page text.

The read-only discriminator matters. CRA pre-fills statutory constants into
fields with /Ff bit 1 set; a value in an EDITABLE field would mean someone
filled the form in, which tools/cra-forms/verify_blank.py rejects outright.

Usage: dump_428.py <pdf> [--text-only|--fields-only]
"""
import re
import sys

from pypdf import PdfReader


def main() -> int:
    path = sys.argv[1]
    mode = sys.argv[2] if len(sys.argv) > 2 else "--all"
    r = PdfReader(path)

    if mode != "--text-only":
        print("=== PRE-FILLED READ-ONLY CONSTANTS ===")
        for name, f in (r.get_fields() or {}).items():
            v = f.get("/V")
            if v in (None, "", "Off"):
                continue
            ff = int(f.get("/Ff", 0) or 0)
            if not ff & 1:          # editable and non-empty — not a constant
                continue
            print(f"  {v!s:>14}   {f.get('/TU', name)}")

    if mode != "--fields-only":
        for i, page in enumerate(r.pages, 1):
            print(f"\n=== PAGE {i} ===")
            print(re.sub(r"\n{2,}", "\n", page.extract_text() or ""))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
