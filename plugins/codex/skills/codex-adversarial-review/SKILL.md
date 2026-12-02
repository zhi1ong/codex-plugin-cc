---
name: codex-adversarial-review
description: >-
  Run a steerable read-only Codex review that challenges implementation
  approach, design choices, tradeoffs, and failure modes. Supports --wait,
  --background, --base <ref>, --scope auto|working-tree|branch, --lang
  <language>, and custom focus text.
disable-model-invocation: true
---

# Codex Adversarial Review

Run an adversarial Codex review through the bundled companion runtime to pressure-test design choices, tradeoffs, hidden assumptions, and failure modes.

## Companion script path

Resolve `../../scripts/codex-companion.mjs` relative to the absolute path of this `SKILL.md` file (`<plugin-root>/scripts/codex-companion.mjs`), and execute commands in the user's current workspace directory.

## Core constraints

- This command is strictly **review-only**.
- Do **not** fix issues, edit files, apply patches, or suggest that you are about to make changes.
- Your only job is to run the review and return Codex's output verbatim to the user.
- Preserve the user's focus text verbatim; do not weaken the adversarial framing.
- Uses the same review target selection as `/codex-review` (`--base <ref>`, `--scope auto|working-tree|branch`). It does not support `--scope staged` or `--scope unstaged`. Unlike `/codex-review`, it accepts extra focus text after the flags.

## Execution mode rules

Inspect any arguments and focus text the user provided with `/codex-adversarial-review`:

1. If the user passed `--wait`, do not ask. Run in the foreground.
2. If the user passed `--background`, do not ask. Run in the background.
3. Otherwise, estimate the review size first via `run_command`:
   - For working-tree review: run `git status --short --untracked-files=all`, `git diff --shortstat --cached`, and `git diff --shortstat`.
   - For base-branch review (`--base <ref>`): run `git diff --shortstat <base>...HEAD`.
   - Treat untracked files or directories as reviewable work for `auto` or `working-tree` scope even when `git diff --shortstat` is empty.
   - Only conclude there is nothing to review when the relevant scope is actually empty.
   - Recommend waiting only when the scoped review is clearly tiny (roughly 1–2 files total and no sign of a broader directory-sized change).
   - In every other case, including unclear size, recommend background.
   - When in doubt, run the review instead of declaring there is nothing to review.
   - Call `ask_question` once with two options, placing the recommended option first with the `(Recommended)` prefix:
     - `Wait for results`
     - `Run in background`

## Argument handling

- Preserve the user's flags (`--base`, `--scope`, `--wait`, `--background`, `--lang`) and focus text verbatim.
- Language matching: if the user explicitly passed `--lang <language>`, preserve it as-is. Otherwise, if the user explicitly requested a specific output language in their message, pass that via `--lang <language>`. Otherwise, if the user's current conversation language is not English (for example Simplified Chinese), automatically pass `--lang <language>` (e.g. `--lang zh-CN`) before any user flags or focus text so Codex writes the adversarial review directly in the user's language.

## Foreground flow

Run via `run_command` (`WaitMsBeforeAsync: 10000`, `NotificationTimeoutSeconds: 600`):

```bash
node "<plugin-root>/scripts/codex-companion.mjs" adversarial-review [--lang <language>] <user-args-and-focus>
```

- If `run_command` backgrounds automatically while Codex is still reviewing, stop calling tools and wait for the completion notification. Once complete, return the full output verbatim.
- Do not paraphrase, summarize, or add commentary before or after Codex's output.
- Do not fix any issues mentioned in the review output.

## Background flow

Launch via `run_command` (`WaitMsBeforeAsync: 500`, `NotificationTimeoutSeconds: 600`):

```bash
node "<plugin-root>/scripts/codex-companion.mjs" adversarial-review --background [--lang <language>] <user-args-and-focus>
```

- Do not wait or poll in a loop after launching.
- Tell the user: "Codex adversarial review started in the background. Check `/codex-status` for progress, or wait for the completion notification."
