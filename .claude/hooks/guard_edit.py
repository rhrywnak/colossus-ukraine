#!/usr/bin/env python3
"""PreToolUse hook for Edit, Write and MultiEdit: blocks the edits Ukraine never allows.

Exit 2 blocks the tool call; the message on stderr goes back to Claude.
Blocked:
  - .env files, tokens and keys (no secrets);
  - an applied migration, meaning any file under backend/migrations/ already committed
    (data changes only by a new migration);
  - backend/.sqlx/ (written only by `cargo sqlx prepare`);
  - the version line of backend/Cargo.toml or frontend/package.json (the primary user bumps).
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.environ.get("CLAUDE_PROJECT_DIR", os.getcwd())
VERSION_FILES = {"backend/Cargo.toml", "frontend/package.json"}
VERSION_LINE = re.compile(r'^\s*(version\s*=|"version"\s*:)', re.MULTILINE)


# The safeguard files. CC never changes them: the architect does, tested, and the primary user
# merges. stop_checks.py catches a change made any other way (Bash, a new file).
SAFEGUARDS = ("CLAUDE.md", "CLAUDE.local.md", ".claude/", ".github/", "scripts/check-size.py",
              "clippy.toml", "deny.toml", "rust-toolchain.toml", "backend/clippy.toml",
              "backend/rust-toolchain.toml")


def is_safeguard(rel: str) -> bool:
    return any(rel == s or (s.endswith("/") and rel.startswith(s)) for s in SAFEGUARDS)

def block(reason: str) -> None:
    print(f"BLOCKED by .claude/hooks/guard_edit.py: {reason}", file=sys.stderr)
    sys.exit(2)


def committed(rel: str) -> bool:
    result = subprocess.run(
        ["git", "-C", ROOT, "cat-file", "-e", f"HEAD:{rel}"],
        capture_output=True,
    )
    return result.returncode == 0


def head_text(rel: str) -> str:
    result = subprocess.run(
        ["git", "-C", ROOT, "show", f"HEAD:{rel}"], capture_output=True, text=True
    )
    return result.stdout if result.returncode == 0 else ""


def version_lines(text: str) -> list[str]:
    return [line.strip() for line in text.splitlines() if VERSION_LINE.match(line)][:1]


def main() -> None:
    data = json.load(sys.stdin)
    tool_input = data.get("tool_input", {})
    path = tool_input.get("file_path", "")
    if not path:
        return
    rel = os.path.relpath(os.path.abspath(path), ROOT)
    if is_safeguard(rel):
        block(f"{rel} is a safeguard file; CC never changes it. STOP and report what you wanted changed.")
    name = os.path.basename(rel)

    if name == ".env" or name.startswith(".env.") or name.endswith((".token", ".key", ".pem")):
        block(f"{rel} may hold a secret; secrets are never read or written.")
    if rel.startswith("backend/.sqlx/"):
        block("backend/.sqlx/ is written only by `cargo sqlx prepare`.")
    if rel.startswith("backend/migrations/") and committed(rel):
        block(f"{rel} is an applied migration. Add a new migration instead (constitution, Data changes).")
    if rel in VERSION_FILES:
        edits = tool_input.get("edits") or [tool_input]
        for edit in edits:
            old, new = edit.get("old_string", ""), edit.get("new_string", "")
            if version_lines(old) != version_lines(new):
                block(f"the version in {rel} is bumped only by the primary user.")
        content = tool_input.get("content")
        if content is not None and version_lines(content) != version_lines(head_text(rel)):
            block(f"the version in {rel} is bumped only by the primary user.")


if __name__ == "__main__":
    main()
