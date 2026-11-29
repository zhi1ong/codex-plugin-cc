---
name: codex-status
description: >-
  Show active and recent Codex jobs for the current repository. Supports
  optional [job-id], --wait, --timeout-ms <ms>, and --all.
disable-model-invocation: true
---

# Codex Status

Inspect running and recent Codex jobs for the current repository.

## Companion script path

Resolve `../../scripts/codex-companion.mjs` relative to the absolute path of this `SKILL.md` file (`<plugin-root>/scripts/codex-companion.mjs`), and execute commands in the user's current workspace directory.

## Steps

Run via `run_command`, preserving any user-supplied arguments (`[job-id]`, `--wait`, `--timeout-ms <ms>`, `--all`):

```bash
node "<plugin-root>/scripts/codex-companion.mjs" status <user-args>
```

## Output rules

- If the user did **not** pass a job ID:
  - Render the command output as a single compact Markdown table covering active and recent jobs in this workspace.
  - Preserve actionable fields: job ID, kind, status, phase, elapsed/duration, Codex session ID, summary, and follow-up commands (`/codex-status`, `/codex-result`, `/codex-cancel`).
  - Keep it concise with no extra prose outside the table.
- If the user **did** pass a job ID:
  - Present the full command output verbatim. Do not summarize or condense it.
