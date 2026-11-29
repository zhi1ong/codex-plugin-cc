---
name: codex-result
description: >-
  Show the stored final output and resumable Codex session ID for a finished
  Codex job in the current repository. Supports optional [job-id].
disable-model-invocation: true
---

# Codex Result

Fetch the stored final output for a finished Codex job in this repository.

## Companion script path

Resolve `../../scripts/codex-companion.mjs` relative to the absolute path of this `SKILL.md` file (`<plugin-root>/scripts/codex-companion.mjs`), and execute commands in the user's current workspace directory.

## Steps

Run via `run_command`, preserving an optional `[job-id]` argument if provided:

```bash
node "<plugin-root>/scripts/codex-companion.mjs" result <user-args>
```

## Output rules

- Present the full command output verbatim. Do not summarize, paraphrase, or condense it.
- Preserve all details including job ID, status, verdict, summary, findings, exact file paths and line numbers, error messages, `codex resume <session-id>`, and follow-up commands.
- Do not make code edits after presenting review results unless explicitly instructed by the user.
