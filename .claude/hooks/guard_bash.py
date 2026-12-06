#!/usr/bin/env python3
"""PreToolUse hook for Bash: blocks the commands Ukraine never lets Claude Code run.

The deny list in .claude/settings.json catches a command when it starts the line. This hook
also catches it inside a pipeline, after `&&` or `;`, or behind `cd x &&`.
Exit 2 blocks the command; the message on stderr goes back to Claude.
"""
import json
import re
import sys

RULES = [
    (r"\bgit\b(\s+(-C|-c)\s+\S+|\s+--[\w-]+(=\S+)?)*\s+(push|merge|tag|rebase)(?![-\w])","CC never pushes, merges, tags or rebases; the primary user does."),
    (r"\bgit\s+reset\s+--hard\b", "a hard reset can destroy work; STOP and report instead."),
    (r"\bgit\s+commit\b.*--no-verify", "commit hooks are never skipped."),
    (r"bump-version", "the primary user bumps versions."),
    (r"\b(cargo|npm)\s+publish\b", "nothing is published from here."),
    (r"\bsqlx\s+migrate\s+revert\b", "migrations only move forward."),
    (r"(^|[;&|(])\s*(sudo\s+)?(ssh|scp|ansible|ansible-playbook)(\s|$)", "servers are changed only through Semaphore by the primary user."),
    (r"""(^|[\s'"=/<>(])\.env(\.[\w-]+)?(?=$|[\s'";|&)<>])""", "secrets are never read; no command may name a .env file."),
    (r"\bpsql\b[^|;&]*\b(INSERT|UPDATE|DELETE|ALTER|DROP|TRUNCATE|CREATE)\b",
     "no hand-run SQL writes (Law 20); change data by a migration or the app's routes."),
]

# Added 2026-11-01. These search the whole command text, quotes included, like the rules above,
# so a command hidden in `bash -c "..."`, `eval`, a pipe into `sh` or a script is still caught.
# They block more than strictly needed (for example a commit message that mentions "git push");
# that is deliberate: a false block costs a rewording, a missed block costs the safeguard.
EXTRA_RULES = [
    (r"\bgit\b.*\b(push|merge|tag|rebase)\b(?!-)", "CC never pushes, merges, tags or rebases; the primary user does. If this is a commit message, reword it."),
    (r"\bgit\b.*\breset\b.*--har", "a hard reset can destroy work; STOP and report instead."),
    (r"\bgit\b.*\bcommit\b.*--no-veri", "commit hooks are never skipped."),
    (r"\bgit\b.*\bcommit\b.*(^|[\s'\"=])-[a-z]*n[a-z]*(?=$|[\s'\"])", "commit hooks are never skipped (-n). If this is a commit message, reword it."),
    (r"core\.hookspath", "commit hooks are never redirected or skipped."),
    (r"disableallhooks|settings\.local\.json", "the safeguards are never switched off or overridden locally."),
    (r"\bgit\b.*\balias\.|GIT_CONFIG_(KEY|COUNT|PARAMETERS)", "git aliases and config from the environment can skip the hooks."),
    (r"\bdropdb\b|\bsqlx\s+database\s+(drop|reset)\b", "databases are never dropped or reset by hand."),
    (r"~/\.(ssh|aws)\b|\.envrc\b|\.env[*?\[]|\.(pem|key|token)(?=$|[\s'\";|&)<>])", "secrets are never read."),
    (r"\b(sudo|env|xargs|exec|nohup|command|time)\b[^;&|]*\s(ssh|scp|ansible|ansible-playbook)(\s|$)|(-c|eval)\s+\$?['\"]\s*(ssh|scp|ansible)",
     "servers are changed only through Semaphore by the primary user."),
    (r"\b(cargo|npm)\b.*\bpublish\b", "nothing is published from here."),
    (r"\bpsql\b.*\b(INSERT|UPDATE|DELETE|ALTER|DROP|TRUNCATE|CREATE|GRANT|REVOKE|COPY|VACUUM)\b",
     "no hand-run SQL writes (Law 20); change data by a migration or the app's routes."),
    (r"\|\s*psql\b|\bpsql\b.*(\s-f\b|--file\b|<)", "no SQL fed to psql from a file or a pipe; the hook cannot see what it does."),
]


def main() -> None:
    data = json.load(sys.stdin)
    command = data.get("tool_input", {}).get("command", "")
    # A line ending in a backslash continues on the next line; check both forms.
    texts = (command, command.replace("\\\n", " "))
    for pattern, reason in RULES:
        if any(re.search(pattern, text, re.IGNORECASE) for text in texts):
            print(f"BLOCKED by .claude/hooks/guard_bash.py: {reason}", file=sys.stderr)
            sys.exit(2)
    for pattern, reason in EXTRA_RULES:
        if any(re.search(pattern, text, re.IGNORECASE | re.DOTALL) for text in texts):
            print(f"BLOCKED by .claude/hooks/guard_bash.py: {reason}", file=sys.stderr)
            sys.exit(2)


if __name__ == "__main__":
    main()
