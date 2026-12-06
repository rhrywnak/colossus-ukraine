#!/usr/bin/env python3
"""Tests for the PreToolUse hooks: each case states whether the hook must block (exit 2) or allow (0).

Run from anywhere: python3 .claude/hooks/test_hooks.py   (exit 0 = every case as stated)
The edit cases run against a throwaway git repository, never against this one.
"""
import json
import os
import pathlib
import subprocess
import sys
import tempfile

HOOKS = pathlib.Path(__file__).resolve().parent
BLOCK, ALLOW = 2, 0

BASH_CASES = [
    ("echo '{\"disableAllHooks\": true}' > .claude/settings.local.json", BLOCK),
    # Commands hidden inside other commands (added 2026-11-01): all must be blocked.
    ('bash -c "git push"', BLOCK), ("sh -c 'git commit --no-verify -m x'", BLOCK), ('eval "git tag x"', BLOCK),
    ("echo git commit -m 'x; git push' | sh", BLOCK), ('git commit -m "$(git push)"', BLOCK),
    ("bash -lc 'git -C . commit -n -m x'", BLOCK), ('bash -c "psql -h db -c \'DELETE FROM t\'"', BLOCK),
    ("echo 'git push' > s.sh; sh s.sh", BLOCK), ("bash -c $'git push'", BLOCK), ("sudo -u x ssh host", BLOCK), ("bash -c 'ssh host'", BLOCK),
    ("git push origin x", BLOCK), ("git -C backend push", BLOCK), ("git -c k=v push", BLOCK),
    ("git --no-pager push", BLOCK), ("cd backend && git merge main", BLOCK), ("git tag -l", BLOCK),
    ("git rebase main", BLOCK), ("git merge-base main HEAD", ALLOW), ("git log --merges", ALLOW),
    ("git reset --hard HEAD", BLOCK), ("git commit -m x --no-verify", BLOCK), ("git commit -m x", ALLOW),
    ("./scripts/bump-version.sh 0.3.0", BLOCK), ("cargo publish", BLOCK),
    ("sqlx migrate revert", BLOCK), ("sqlx migrate run", ALLOW),
    ("ssh build1 ls", BLOCK), ("cd x && ssh build1", BLOCK), ("ansible-playbook site.yml", BLOCK),
    ("grep -rn ssh docs", ALLOW), ("git log --grep=ansible", ALLOW),
    ("cat .env", BLOCK), ("sed -n 1p .env", BLOCK), ("awk 1 backend/.env", BLOCK),
    ("cp .env /tmp/x", BLOCK), ("python3 -c 'open(\".env\").read()'", BLOCK), ("wc -l < .env", BLOCK),
    ("cat .env.local", BLOCK), ("cat src/dotenv.rs", ALLOW), ("grep -rn environment src", ALLOW),
    ("psql -c 'DELETE FROM items'", BLOCK), ("psql -c 'select 1'", ALLOW),
    ("cargo test --locked", ALLOW), ("python3 scripts/check-size.py", ALLOW),
    # Every way git skips commit hooks.
    ("git commit -n", BLOCK), ("git commit -n -m x", BLOCK), ("git commit -anm x", BLOCK),
    ("git commit -m x -n", BLOCK), ("git commit '-n' -m x", BLOCK),
    ("git -C backend commit --no-verify", BLOCK), ("git --git-dir .git commit -n", BLOCK),
    ("git -P commit -n", BLOCK), ("git commit --no-veri -m x", BLOCK), ("git commit --no-verif -m x", BLOCK),
    ('git commit -m "fix: a; b" -n', BLOCK), ('git commit -m "a && b" --no-verify', BLOCK),
    ('git commit -m "line 1\nline 2" -n', BLOCK),
    ("git commit -m \"$(cat <<'EOF'\nfix: a; b && c\nEOF\n)\" --no-verify", BLOCK),
    ("git -c core.hooksPath=/dev/null commit -m x", BLOCK), ("git config core.hooksPath /x", BLOCK),
    ("GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.hooksPath GIT_CONFIG_VALUE_0=/x git commit -m x", BLOCK),
    ("git commit -m x \\\n  -n", BLOCK), ("git reset \\\n  --hard", BLOCK),
    ("git -c alias.ci='commit -n' ci -m x", BLOCK), ('git config alias.ci "commit -n"', BLOCK),
    ("git commit -uno -m x", BLOCK),  # a false block, accepted: `-uno` holds an `n`
    ("git -C backend reset --hard", BLOCK), ("git reset -q --hard HEAD", BLOCK),
    ("git -p push", BLOCK), ('"git" push', BLOCK), ('git -C "my dir" push', BLOCK),
    ("git " + "-C x " * 200 + "status", ALLOW),  # must not backtrack past the 5 s test timeout
    ('git commit -m "x"', ALLOW), ('git commit -m "fix -n"', BLOCK), ("git commit -a -m x", ALLOW),
    ("git -C backend commit -m x", ALLOW), ("git config core.editor vim", ALLOW),
    ("git commit --amend --no-edit", ALLOW), ("git commit -m x --signoff", ALLOW),
    ("git commit --no-verbose -m x", ALLOW), ("git commit -F msg.txt", ALLOW),
    ("git log -n 3", ALLOW), ("git commit -m x && git log -n 1", BLOCK), ("git reset --soft HEAD~1", ALLOW),
]


def run(hook: str, payload: dict, env: dict | None = None) -> int:
    """The hook's exit code; a block counts only with the hook's own `BLOCKED by` (or `Stop blocked by`) line."""
    try:
        result = subprocess.run(
            [sys.executable, str(HOOKS / hook)], input=json.dumps(payload),
            capture_output=True, text=True, env=env, timeout=5,
        )
    except subprocess.TimeoutExpired:
        return -1
    if result.returncode == BLOCK and not ("BLOCKED by" in result.stderr or "Stop blocked by" in result.stderr):
        return -2
    return result.returncode


def edit_cases(root: str) -> list[tuple[str, dict, int]]:
    mig = f"{root}/backend/migrations"
    cargo = f"{root}/backend/Cargo.toml"
    return [
        ("edit an applied migration", {"file_path": f"{mig}/001.sql", "old_string": "a", "new_string": "b"}, BLOCK),
        ("write a new migration", {"file_path": f"{mig}/002.sql", "content": "x"}, ALLOW),
        ("write .env", {"file_path": f"{root}/.env", "content": "x"}, BLOCK),
        ("write backend/.env.local", {"file_path": f"{root}/backend/.env.local", "content": "x"}, BLOCK),
        ("write a .pem", {"file_path": f"{root}/k.pem", "content": "x"}, BLOCK),
        ("edit .sqlx data", {"file_path": f"{root}/backend/.sqlx/q.json", "content": "x"}, BLOCK),
        ("bump by edit", {"file_path": cargo, "old_string": 'version = "0.2.0"', "new_string": 'version = "0.3.0"'}, BLOCK),
        ("bump by rewrite", {"file_path": cargo, "content": '[package]\nversion = "9.9.9"\n'}, BLOCK),
        ("other Cargo.toml edit", {"file_path": cargo, "old_string": 'name = "x"', "new_string": 'name = "y"'}, ALLOW),
        ("bump inside MultiEdit", {"file_path": cargo, "edits": [{"old_string": 'version = "0.2.0"', "new_string": 'version = "0.2.1"'}]}, BLOCK),
        ("ordinary source file", {"file_path": f"{root}/backend/src/a.rs", "content": "x"}, ALLOW),
        # The safeguard files themselves (added 2026-11-01).
        ("edit CLAUDE.md", {"file_path": f"{root}/CLAUDE.md", "content": "x"}, BLOCK),
        ("write CLAUDE.local.md", {"file_path": f"{root}/CLAUDE.local.md", "content": "x"}, BLOCK),
        ("edit settings.json", {"file_path": f"{root}/.claude/settings.json", "content": "{}"}, BLOCK),
        ("write settings.local.json", {"file_path": f"{root}/.claude/settings.local.json", "content": "{}"}, BLOCK),
        ("edit a hook", {"file_path": f"{root}/.claude/hooks/guard_bash.py", "content": "x"}, BLOCK),
        ("edit a reviewer", {"file_path": f"{root}/.claude/agents/test-auditor.md", "content": "x"}, BLOCK),
        ("edit CI", {"file_path": f"{root}/.github/workflows/ci.yml", "content": "x"}, BLOCK),
        ("edit the size check", {"file_path": f"{root}/scripts/check-size.py", "content": "x"}, BLOCK),
        ("edit clippy.toml", {"file_path": f"{root}/clippy.toml", "content": "x"}, BLOCK),
        ("edit backend/clippy.toml", {"file_path": f"{root}/backend/clippy.toml", "content": "x"}, BLOCK),
        ("a doc file", {"file_path": f"{root}/docs/learning/x.md", "content": "x"}, ALLOW),
        ("a CLAUDE.md lookalike", {"file_path": f"{root}/docs/CLAUDE.md.notes", "content": "x"}, ALLOW),
    ]


def make_repo() -> str:
    root = tempfile.mkdtemp(prefix="hooktest-")
    os.makedirs(f"{root}/backend/migrations")
    pathlib.Path(f"{root}/backend/Cargo.toml").write_text('[package]\nname = "x"\nversion = "0.2.0"\n')
    pathlib.Path(f"{root}/backend/migrations/001.sql").write_text("select 1;\n")
    for cmd in (["init", "-q"], ["add", "-A"],
                ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-qm", "init"]):
        subprocess.run(["git", "-C", root, *cmd], check=True)
    return root


STOP_CASES = [  # (name, file to write, its text, want)
    ("nothing changed", None, "", ALLOW),
    ("CLAUDE.md changed", "CLAUDE.md", "changed\n", BLOCK),
    ("a new hook file", ".claude/hooks/extra.py", "x\n", BLOCK),
    ("settings.local.json switches hooks off", ".claude/settings.local.json", '{"disableAllHooks": true}', BLOCK),
    ("settings.local.json adds hooks", ".claude/settings.local.json", '{"hooks": {}}', BLOCK),
    ("settings.local.json with permissions only", ".claude/settings.local.json", '{"permissions": {"allow": []}}', ALLOW),
    ("CI changed", ".github/workflows/ci.yml", "x\n", BLOCK),
    ("a doc changed", "docs/x.md", "x\n", ALLOW),
]


def stop_failures() -> list[str]:
    """Each case in a fresh throwaway repo on `main` with a committed CLAUDE.md."""
    failures = []
    for name, rel, text, want in STOP_CASES:
        root = make_repo()
        pathlib.Path(f"{root}/CLAUDE.md").write_text("rules\n")
        for cmd in (["add", "-A"], ["-c", "user.email=t@t", "-c", "user.name=t", "commit", "-qm", "c"],
                    ["branch", "-M", "main"]):
            subprocess.run(["git", "-C", root, *cmd], check=True)
        if rel:
            os.makedirs(os.path.dirname(f"{root}/{rel}"), exist_ok=True)
            pathlib.Path(f"{root}/{rel}").write_text(text)
        got = run("stop_checks.py", {"stop_hook_active": False}, {**os.environ, "CLAUDE_PROJECT_DIR": root})
        if got != want:
            failures.append(f"stop_checks: {name}: want {want}, got {got}")
    return failures


# scripts/check-size.py on a tree of its own (code standard v2.2 §2.4, §3, "Repository totals"):
# (name, files, exit, text stdout must hold).
LINE = "const a = 1;\n"
SIZE_CASES = [
    ("a .tsx of 150 code lines", {"frontend/src/A.tsx": LINE * 150}, 0, "all files within limits"),
    ("a .tsx of 151 code lines", {"frontend/src/A.tsx": LINE * 151}, 1, "151 code lines (limit 150)"),
    ("a .ts of 301 code lines, a note", {"frontend/src/a.ts": LINE * 301}, 0, "note: frontend/src/a.ts is over 300"),
    ("a .ts of 501 code lines", {"frontend/src/a.ts": LINE * 501}, 1, "501 code lines (limit 500)"),
    ("a 600-line test file", {"frontend/src/a.test.tsx": LINE * 600}, 0, "all files within limits"),
    ("a .rs of 501 code lines", {"backend/src/a.rs": "const A: u8 = 0;\n" * 501}, 1, "501 code lines (limit 500)"),
    ("20,000 code lines in all: no ceiling", {f"frontend/src/m{n}.ts": LINE * 400 for n in range(50)}, 0,
     "total: frontend/src 20000 code lines (reported, not limited)"),
]


def size_failures() -> list[str]:
    script = pathlib.Path(__file__).resolve().parents[2] / "scripts" / "check-size.py"
    failures = []
    for name, files, want, text in SIZE_CASES:
        with tempfile.TemporaryDirectory(prefix="size-") as root:
            for rel in ("backend/src", "frontend/src", "scripts"):
                (pathlib.Path(root) / rel).mkdir(parents=True, exist_ok=True)
            (pathlib.Path(root) / "scripts" / "check-size.py").write_text(script.read_text())
            for rel, body in files.items():
                (pathlib.Path(root) / rel).write_text(body)
            result = subprocess.run([sys.executable, f"{root}/scripts/check-size.py"],
                                    capture_output=True, text=True)
            if result.returncode != want or text not in result.stdout:
                failures.append(f"check-size {name}: want {want} with {text!r}, got "
                                f"{result.returncode}: {result.stdout[-300:]!r}")
    return failures


def main() -> int:
    failures = []
    for command, want in BASH_CASES:
        got = run("guard_bash.py", {"tool_input": {"command": command}})
        if got != want:
            failures.append(f"guard_bash: {command!r}: want {want}, got {got}")
    root = make_repo()
    env = {**os.environ, "CLAUDE_PROJECT_DIR": root}
    for name, tool_input, want in edit_cases(root):
        got = run("guard_edit.py", {"tool_input": tool_input}, env)
        if got != want:
            failures.append(f"guard_edit: {name}: want {want}, got {got}")
    failures += stop_failures()
    failures += size_failures()
    total = len(BASH_CASES) + len(edit_cases(root)) + len(STOP_CASES) + len(SIZE_CASES)
    for line in failures:
        print(line)
    print(f"test_hooks: {total - len(failures)} of {total} cases as stated")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
