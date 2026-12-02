---
name: codex-review
description: >-
  Run a read-only Codex code review against local git state (uncommitted
  changes or a base branch). Supports --wait, --background, --base <ref>,
  --scope auto|working-tree|branch, and --lang <language>.
disable-model-invocation: true
---

# Codex Review

Run a normal read-only Codex review through the bundled companion runtime.

## Companion script path

Resolve `../../scripts/codex-companion.mjs` relative to the absolute path of this `SKILL.md` file (`<plugin-root>/scripts/codex-companion.mjs`), and execute commands in the user's current workspace directory.

## Core constraints

- This command is strictly **review-only**.
- Do **not** fix issues, edit files, apply patches, or suggest that you are about to make changes.
- Your only job is to run the review and return Codex's output verbatim to the user.
- `/codex-review` uses Codex's built-in native reviewer. It does not support staged-only review, unstaged-only review, or extra custom focus text. If the user asks for custom focus instructions or design-level pressure-testing, direct them to `/codex-adversarial-review`.

## Execution mode rules

Inspect any arguments the user provided with `/codex-review` (such as `--wait`, `--background`, `--base <ref>`, `--scope auto|working-tree|branch`, `--lang <language>`):

1. If the user passed `--wait`, do not ask. Run in the foreground.
2. If the user passed `--background`, do not ask. Run in the background.
3. Otherwise, estimate the review size first via `run_command`:
   - For working-tree review: run `git status --short --untracked-files=all`, `git diff --shortstat --cached`, and `git diff --shortstat`.
   - For base-branch review (`--base <ref>`): run `git diff --shortstat <base>...HEAD`.
   - Treat untracked files or directories as reviewable work even when `git diff --shortstat` is empty.
   - Only conclude there is nothing to review when the relevant working-tree status is empty or the explicit branch diff is empty.
   - Recommend waiting only when the review is clearly tiny (roughly 1–2 files total and no sign of a broader directory-sized change).
   - In every other case, including unclear size, recommend background.
   - When in doubt, run the review instead of declaring there is nothing to review.
   - Call `ask_question` once with two options, placing the recommended option first with the `(Recommended)` prefix:
     - `Wait for results`
     - `Run in background`

## Argument handling

- Preserve the user's flags (`--base`, `--scope`, `--wait`, `--background`, `--lang`) exactly.
- Language matching: if the user explicitly passed `--lang <language>`, preserve it as-is. Otherwise, if the user explicitly requested a specific output language in their message, pass that via `--lang <language>`. Otherwise, if the user's current conversation language is not English (for example Simplified Chinese), automatically pass `--lang <language>` (e.g. `--lang zh-CN`) before `<user-args>` when invoking `codex-companion.mjs` so Codex writes the review directly in the user's language.
- Apart from passing `--lang` to match the user's language, do not add extra review instructions or rewrite the user's intent.

## Foreground flow

Run via `run_command` (`WaitMsBeforeAsync: 10000`, `NotificationTimeoutSeconds: 600`):

```bash
node "<plugin-root>/scripts/codex-companion.mjs" review [--lang <language>] <user-args>
```

- If `run_command` backgrounds automatically while Codex is still reviewing, stop calling tools and wait for the completion notification. Once complete, read the full output and return it verbatim.
- Do not paraphrase, summarize, or add commentary before or after Codex's output.
- Do not fix any issues mentioned in the review output.

## Background flow

Launch via `run_command` (`WaitMsBeforeAsync: 500`, `NotificationTimeoutSeconds: 600`):

```bash
node "<plugin-root>/scripts/codex-companion.mjs" review --background [--lang <language>] <user-args>
```

- Do not wait or poll in a loop after launching.
- Tell the user: "Codex review started in the background. Check `/codex-status` for progress, or wait for the completion notification."
