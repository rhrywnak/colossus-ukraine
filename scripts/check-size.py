#!/usr/bin/env python3
"""Fails when a source file is over its size limit (code standard v2.2 §2.4, §3).

Limits, counted without blank lines, comments or tests:
  - a Rust module (.rs under backend/src/) is at most 500 code lines; an in-file
    `#[cfg(test)] mod` and everything after it is not counted;
  - a TypeScript module (.ts under frontend/src/) is at most 500 code lines;
  - a Rust or TypeScript module over 300 is printed as a note, which the plan or review answers
    with why it is still one responsibility;
  - a React component file (.tsx under frontend/src/) is at most 150 code lines.
Test files (backend/tests/, *.test.ts(x), frontend/e2e/) are not counted.
Function length is clippy's `too_many_lines` (Rust; a function over it carries its own
`#[expect(clippy::too_many_lines, reason = "...")]`) and eslint's `max-lines-per-function`
(TypeScript), not here. There is no repository ceiling (standard v2.2, "Repository totals"): the
totals of backend/src and frontend/src are printed for the plan and the report, never failed on.

Usage: python3 scripts/check-size.py    (exit 0 = all within limits, 1 = a file is over)
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LIMITS = [("backend/src", ".rs", 500), ("frontend/src", ".ts", 500), ("frontend/src", ".tsx", 150)]
# The folders whose totals are printed (reported, not limited; standard v2.2, "Repository totals").
TOTALS = [("backend/src", (".rs",)), ("frontend/src", (".ts", ".tsx"))]
REVIEW = {".rs": 300, ".ts": 300}
CFG_TEST = re.compile(r"^\s*#\[cfg\(test\)\]")


def next_item_is_mod(lines: list[str], index: int) -> bool:
    """True when the item after a `#[cfg(test)]` (skipping further attributes) is a module."""
    for line in lines[index + 1:]:
        text = line.strip()
        if not text or text.startswith("#[") or text.startswith("//"):
            continue
        return bool(re.match(r"(pub(\([^)]*\))?\s+)?mod\s", text))
    return False


def code_lines(path: pathlib.Path) -> int:
    count, in_block = 0, False
    lines = path.read_text(encoding="utf-8").splitlines()
    for number, line in enumerate(lines):
        if path.suffix == ".rs" and CFG_TEST.match(line) and next_item_is_mod(lines, number):
            break
        text = line.strip()
        if in_block:
            in_block = "*/" not in text
            continue
        if text.startswith("/*"):
            in_block = "*/" not in text
            continue
        if not text or text.startswith("//"):
            continue
        count += 1
    return count


def is_test(path: pathlib.Path) -> bool:
    return ".test." in path.name or ".spec." in path.name or "__tests__" in path.parts


def main() -> int:
    over = []
    for folder, suffix, limit in LIMITS:
        for path in sorted((ROOT / folder).rglob(f"*{suffix}")):
            if is_test(path):
                continue
            lines = code_lines(path)
            if lines > limit:
                over.append(f"{path.relative_to(ROOT)}: {lines} code lines (limit {limit})")
            elif lines > REVIEW.get(suffix, limit):
                print(f"note: {path.relative_to(ROOT)} is over {REVIEW[suffix]} code lines:"
                      " the review states why it is one responsibility")
    for folder, suffixes in TOTALS:
        total = sum(code_lines(p) for suf in suffixes for p in (ROOT / folder).rglob(f"*{suf}") if not is_test(p))
        print(f"total: {folder} {total} code lines (reported, not limited)")
    for line in over:
        print(line)
    if over:
        print(f"check-size: {len(over)} file(s) over the limit")
        return 1
    print("check-size: all files within limits")
    return 0


if __name__ == "__main__":
    sys.exit(main())
