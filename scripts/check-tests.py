#!/usr/bin/env python3
"""Fails when the backend would build more than one test binary, or would hide a test file.

Cargo builds a separate binary for every top-level `.rs` file in `backend/tests/` and for every
`backend/tests/<dir>/main.rs`, and each one links the whole backend, costing disk and link time
that grow with the number of files rather than the number of tests. The backend has exactly one
test binary, `backend/tests/journeys`, and every journey is a module of it.

Three rules, each failing with the file that broke it:
  1. `backend/tests/` holds exactly one entry, the directory `journeys/`, which holds `main.rs`.
  2. `backend/Cargo.toml` names no extra binary: no `[[bin]]`, `[[test]]`, `[[bench]]` or
     `[[example]]` table, and no `autotests`, `autobenches` or `autoexamples` key.
  3. Every `.rs` file under `backend/tests/journeys/` is reached by a `mod` declaration from
     `main.rs`, following `mod name;` to `name.rs` or `name/mod.rs`. A `mod` carrying `#[path]`,
     `#[cfg(...)]` or `#[cfg_attr(...)]` is refused: the first lets a file be reached under a name
     that is not its path, the others let a file be compiled in one build and not in another.

It does not see a second crate added under `backend/`, or a binary produced outside this manifest.
It reads Rust as lines, not as a syntax tree: a `//` or `/*` inside a string literal is taken for a
comment, nested `/* /* */ */` ends at the first `*/`, and a module written inline as `mod x { ... }`
is left alone, since it has no file to reach. None of those appears in `backend/tests/journeys/`,
and a file that slipped past the scan would still have to compile.

Usage: python3 scripts/check-tests.py    (exit 0 = one test binary, 1 = a rule was broken)
"""
import pathlib
import re
import sys
import tomllib

ROOT = pathlib.Path(__file__).resolve().parent.parent
# The one approved test binary: Cargo names the target after the directory, and `main.rs` is the
# entry it compiles. Changing either name means changing it here, in CLAUDE.md and in
# .claude/rules/backend.md, and the primary user rules on a second binary before one is added.
ONLY_BINARY = "journeys"
ENTRY = "main.rs"
# Manifest tables and keys that would add a target linking the whole backend.
EXTRA_TABLES = ("bin", "test", "bench", "example")
EXTRA_KEYS = ("autotests", "autobenches", "autoexamples")
MOD = re.compile(r"^\s*(?:pub(?:\([^)]*\))?\s+)?mod\s+([A-Za-z_][A-Za-z0-9_]*)\s*([;{])")
OUTER_ATTRIBUTE = re.compile(r"^\s*#\[\s*(path|cfg_attr|cfg)\b")
# What may stand between a refused attribute and the `mod` it applies to, without clearing it.
CARRIES_ON = re.compile(r"^\s*(#\[|///|//!|$)")


def shown(path: pathlib.Path) -> str:
    """`path` as the repository sees it, or as given when it is outside the repository."""
    try:
        return str(path.relative_to(ROOT))
    except ValueError:
        return str(path)


def without_comments(text: str) -> list[str]:
    """The lines of `text` with `/* ... */` removed and `//` endings cut."""
    kept, in_block = [], False
    for raw in text.splitlines():
        line, rest = "", raw
        while rest:
            if in_block:
                end = rest.find("*/")
                in_block, rest = (end < 0), ("" if end < 0 else rest[end + 2:])
            else:
                start, slashes = rest.find("/*"), rest.find("//")
                if 0 <= slashes < (start if start >= 0 else len(rest)):
                    line, rest = line + rest[:slashes], ""
                elif start < 0:
                    line, rest = line + rest, ""
                else:
                    line, rest = line + rest[:start], rest[start + 2:]
                    in_block = True
        kept.append(line)
    return kept


def layout_faults(tests: pathlib.Path) -> list[str]:
    """Rule 1: `tests` holds the one binary's directory and nothing else."""
    faults = []
    for entry in sorted(tests.iterdir()):
        if entry.name != ONLY_BINARY:
            kind = "directory" if entry.is_dir() else "file"
            faults.append(
                f"check-tests: {shown(entry)} is a second {kind} in backend/tests: the backend has"
                f" one test binary, backend/tests/{ONLY_BINARY}/, and every journey is a module of"
                " it."
            )
    if not (tests / ONLY_BINARY / ENTRY).is_file():
        faults.append(
            f"check-tests: {shown(tests / ONLY_BINARY / ENTRY)} is missing: it is the one test"
            " binary's entry."
        )
    return faults


def manifest_faults(path: pathlib.Path) -> list[str]:
    """Rule 2: the manifest names no extra target."""
    manifest = tomllib.loads(path.read_text(encoding="utf-8"))
    faults = [
        f"check-tests: {shown(path)} has a [[{name}]] entry, which builds another binary that links"
        " the whole backend. The primary user rules on one before it is added."
        for name in EXTRA_TABLES if name in manifest
    ]
    package = manifest.get("package", {})
    faults += [
        f"check-tests: {shown(path)} sets `{key}`, which changes which targets Cargo builds. The"
        " one test binary needs no such key."
        for key in EXTRA_KEYS if key in package
    ]
    return faults


def declared(file: pathlib.Path) -> tuple[list[str], list[str]]:
    """The modules `file` declares in a file of their own, and the faults in how it declares them."""
    names, faults, attribute = [], [], ""
    for line in without_comments(file.read_text(encoding="utf-8")):
        found = MOD.match(line)
        if found is None:
            marked = OUTER_ATTRIBUTE.match(line)
            if marked:
                attribute = attribute or marked.group(1)
            elif not CARRIES_ON.match(line):
                attribute = ""
            continue
        if attribute:
            faults.append(
                f"check-tests: {shown(file)} declares `mod {found.group(1)}` under #[{attribute}],"
                " which this layout refuses: every module is reached by its own name in every build."
            )
        elif found.group(2) == ";":
            names.append(found.group(1))
        attribute = ""
    return names, faults


def reached(entry: pathlib.Path) -> tuple[set[pathlib.Path], list[str]]:
    """Every file `entry` reaches through `mod` declarations, and the faults found on the way."""
    seen, faults, queue = {entry}, [], [entry]
    while queue:
        file = queue.pop()
        names, found = declared(file)
        faults += found
        beside = file.parent if file.name in (ENTRY, "mod.rs") else file.with_suffix("")
        for name in names:
            places = (beside / f"{name}.rs", beside / name / "mod.rs")
            child = next((place for place in places if place.is_file()), None)
            if child is None:
                faults.append(
                    f"check-tests: {shown(file)} declares `mod {name};` but neither {name}.rs nor"
                    f" {name}/mod.rs is beside it."
                )
            elif child not in seen:
                seen.add(child)
                queue.append(child)
    return seen, faults


def unreached_faults(tests: pathlib.Path) -> list[str]:
    """Rule 3: every `.rs` file under the binary's directory is reached from its entry."""
    folder = tests / ONLY_BINARY
    if not (folder / ENTRY).is_file():
        return []
    seen, faults = reached(folder / ENTRY)
    for file in sorted(folder.rglob("*.rs")):
        if file not in seen:
            faults.append(
                f"check-tests: {shown(file)} is never compiled: no `mod` line from"
                f" backend/tests/{ONLY_BINARY}/{ENTRY} reaches it, so its tests never run."
            )
    return faults


def faults_of(backend: pathlib.Path) -> list[str]:
    """Every fault in `backend`, by all three rules."""
    tests = backend / "tests"
    return layout_faults(tests) + manifest_faults(backend / "Cargo.toml") + unreached_faults(tests)


def main() -> int:
    faults = faults_of(ROOT / "backend")
    for fault in faults:
        print(fault)
    if faults:
        print(f"check-tests: {len(faults)} fault(s)")
        return 1
    print(f"check-tests: one backend test binary (backend/tests/{ONLY_BINARY}), every file reached")
    return 0


if __name__ == "__main__":
    sys.exit(main())
