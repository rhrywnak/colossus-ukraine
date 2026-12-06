#!/usr/bin/env python3
"""Stop hook: before CC ends a turn with changed code, the fast checks must pass.

Backend .rs/.toml changed (against HEAD, or untracked): cargo fmt --check, clippy -D warnings.
Frontend .ts/.tsx changed: tsc --noEmit, eslint.
Any of them: scripts/check-size.py.
Tests are not run here (they take minutes); Claude Code runs them and shows the result.
Exit 2 sends CC back to work with the failures on stderr. The checks run on every stop, including
after a fix, so a fix is checked too. Claude Code ends the turn anyway after eight blocks in a row
with no tool call between them.
"""
import json
import os
import re
import subprocess
import sys

sys.dont_write_bytecode = True  # importing guard_edit must not leave __pycache__/
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import guard_edit  # noqa: E402

ROOT = os.environ.get("CLAUDE_PROJECT_DIR", os.getcwd())


def changed_files() -> list[str]:
    out = subprocess.run(
        ["git", "-C", ROOT, "status", "--porcelain", "--untracked-files=all"],
        capture_output=True, text=True,
    ).stdout
    return [line[3:].split(" -> ")[-1] for line in out.splitlines() if len(line) > 3]


def safeguard_changes() -> str:
    """A safeguard file changed by any route: an edit, a Bash command or a new file."""
    def git(*args: str) -> str:
        return subprocess.run(["git", "-C", ROOT, *args], capture_output=True, text=True).stdout
    base = git("merge-base", "main", "HEAD").strip() or "HEAD"
    paths = git("diff", "--name-only", base).splitlines()
    status = git("status", "--porcelain", "--ignored", "--untracked-files=all", "--",
                 ".claude", "CLAUDE.md", "CLAUDE.local.md", ".github", "scripts")
    paths += [line[3:].split(" -> ")[-1] for line in status.splitlines() if len(line) > 3]
    out = ""
    for path in sorted(set(paths)):
        if "__pycache__/" in path or path == ".claude/settings.local.json":
            continue
        if guard_edit.is_safeguard(path):
            out += f"{path}: a safeguard file changed; restore it (git checkout -- {path}, or remove it if new) and STOP.\n"
    local = os.path.join(ROOT, ".claude", "settings.local.json")
    if os.path.exists(local):
        with open(local, encoding="utf-8") as file:
            if re.search(r'"(hooks|disableAllHooks)"', file.read()):
                out += ".claude/settings.local.json: local settings may not add or switch off hooks.\n"
    return out


def run(cmd: list[str], cwd: str) -> str:
    result = subprocess.run(cmd, cwd=os.path.join(ROOT, cwd), capture_output=True, text=True)
    if result.returncode == 0:
        return ""
    tail = (result.stdout + result.stderr)[-4000:]
    return f"$ (cd {cwd} && {' '.join(cmd)})  exit {result.returncode}\n{tail}\n"


def main() -> None:
    json.load(sys.stdin)
    files = changed_files()
    backend = any(f.startswith("backend/") and f.endswith((".rs", ".toml")) for f in files)
    frontend = any(f.startswith("frontend/") and f.endswith((".ts", ".tsx")) for f in files)
    failures = safeguard_changes()
    if not (backend or frontend or failures):
        return
    if backend:
        failures += run(["cargo", "fmt", "--all", "--check"], "backend")
        failures += run(["cargo", "clippy", "--all-targets", "--locked", "--", "-D", "warnings"], "backend")
    if frontend:
        failures += run(["npx", "tsc", "--noEmit"], "frontend")
        failures += run(["npm", "run", "lint"], "frontend")
    failures += run(["python3", "scripts/check-size.py"], ".")
    if failures:
        print("Stop blocked by .claude/hooks/stop_checks.py; fix these before finishing, or "
              "tell the primary user plainly why they cannot be fixed:\n" + failures,
              file=sys.stderr)
        sys.exit(2)


if __name__ == "__main__":
    main()
