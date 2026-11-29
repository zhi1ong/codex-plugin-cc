---
name: codex-cancel
description: >-
  Cancel an active background Codex job in the current repository. Supports
  optional [job-id].
disable-model-invocation: true
---

# Codex Cancel

Cancel an active background Codex job in this repository.

## Companion script path

Resolve `../../scripts/codex-companion.mjs` relative to the absolute path of this `SKILL.md` file (`<plugin-root>/scripts/codex-companion.mjs`), and execute commands in the user's current workspace directory.

## Steps

Run via `run_command`, preserving an optional `[job-id]` argument if provided:

```bash
node "<plugin-root>/scripts/codex-companion.mjs" cancel <user-args>
```

Return the command output verbatim to the user.
