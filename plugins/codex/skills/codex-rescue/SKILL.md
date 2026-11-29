---
name: codex-rescue
description: >-
  Delegate debugging, investigation, an explicit fix request, or follow-up
  coding work to Codex via the codex-rescue subagent. Supports --background,
  --wait, --resume, --fresh, --model <model|spark>, and --effort
  <none|minimal|low|medium|high|xhigh>.
---

# Codex Rescue

Delegate a substantial investigation, diagnosis, or coding task to Codex through the `codex-rescue` subagent.

## Companion script path

Resolve `../../scripts/codex-companion.mjs` relative to the absolute path of this `SKILL.md` file (`<plugin-root>/scripts/codex-companion.mjs`). Always include this resolved absolute path in the prompt sent to `codex-rescue`.

## Pre-flight and resume check

1. If the user did not supply a task or follow-up instruction, ask what Codex should investigate or fix.
2. Parse any explicit flags from the user's request:
   - Execution mode: `--background` or `--wait` (default to foreground if neither is passed).
   - Thread routing: `--resume` or `--fresh`.
   - Runtime selection: `--model <model|spark>` (map `spark` to `gpt-5.3-codex-spark`) and `--effort <none|minimal|low|medium|high|xhigh>`. Leave unset unless explicitly requested.
3. If neither `--resume` nor `--fresh` was passed, check for a resumable Codex thread first via `run_command`:
   ```bash
   node "<plugin-root>/scripts/codex-companion.mjs" task-resume-candidate --json
   ```
   - If the command reports that Codex is missing or unauthenticated, stop and tell the user to run `/codex-setup`.
   - If `available: true`, call `ask_question` once with two options:
     - `Continue current Codex thread`
     - `Start a new Codex thread`
     Put `(Recommended)` first on `Continue current Codex thread` if the user clearly gave a follow-up instruction ("continue", "keep going", "resume", "apply the top fix", "dig deeper"); otherwise recommend `Start a new Codex thread`.
   - Add `--resume` or `--fresh` according to the user's choice.

## Delegation flow

Invoke the `codex-rescue` subagent using `invoke_subagent`:
- `TypeName`: `"codex-rescue"`
- `Role`: `"Codex Rescue Forwarder"`
- `Prompt`: Include the resolved absolute `<plugin-root>/scripts/codex-companion.mjs` path, all execution/routing/runtime flags, and the user's task text.
  - Optional: when tightening an ambiguous prompt for Codex, consult [prompt-blocks.md](references/prompt-blocks.md), [codex-prompt-recipes.md](references/codex-prompt-recipes.md), or [codex-prompt-antipatterns.md](references/codex-prompt-antipatterns.md), without doing independent repo edits yourself.

## Response rules

- Once `codex-rescue` replies, return Codex's output verbatim to the user without adding commentary, paraphrasing, or follow-up edits.
- Do not ask the subagent to inspect files, poll `/codex-status`, fetch `/codex-result`, call `/codex-cancel`, or do independent work beyond running `codex-companion.mjs task`.
- If Codex fails or cannot be invoked, report the failure clearly and stop; do not substitute an Antigravity-side fix.
