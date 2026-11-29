---
name: codex-setup
description: >-
  Check whether the local Codex CLI is installed and authenticated, and offer to
  install it via npm if missing.
disable-model-invocation: true
---

# Codex Setup

Check whether the local `codex` CLI is installed and ready for Antigravity to use.

## Companion script path

Resolve `../../scripts/codex-companion.mjs` relative to the absolute path of this `SKILL.md` file (`<plugin-root>/scripts/codex-companion.mjs`), and execute commands in the user's current workspace directory.

## Steps

1. Run via `run_command`:
   ```bash
   node "<plugin-root>/scripts/codex-companion.mjs" setup --json
   ```
2. If the JSON output reports `codex.available: false` and `npm.available: true`:
   - Call `ask_question` once to ask whether to install `@openai/codex` globally now, with these two options:
     - `(Recommended) Install Codex`
     - `Skip for now`
   - If the user chooses install, run:
     ```bash
     npm install -g @openai/codex
     ```
   - Then rerun:
     ```bash
     node "<plugin-root>/scripts/codex-companion.mjs" setup --json
     ```
3. If Codex is already installed or `npm` is unavailable, do not ask about installation.

## Output rules

- Present a clear summary of the setup status (Node, npm, Codex CLI, authentication, and session runtime).
- If Codex is installed but not authenticated, preserve the exact next-step guidance to run `codex login` (or `codex login --device-auth` / `codex login --with-api-key`).
