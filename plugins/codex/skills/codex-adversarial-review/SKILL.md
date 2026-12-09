---
name: codex-adversarial-review
description: >-
  Run a steerable read-only Codex review that challenges implementation
  approach, design choices, tradeoffs, and failure modes. Runs in the
  background by default; supports --wait, --background, --base <ref>,
  --scope auto|working-tree|branch, --lang <language>, and custom focus text.
disable-model-invocation: true
---

# Codex Adversarial Review

Run an adversarial Codex review through the bundled companion runtime to pressure-test design choices, tradeoffs, hidden assumptions, and failure modes.

## Companion script path

Resolve `../../scripts/codex-companion.mjs` relative to the absolute path of this `SKILL.md` file (`<plugin-root>/scripts/codex-companion.mjs`), and execute commands in the user's current workspace directory.

## Core constraints

- The review run and verification pass are strictly **read-only**: do **not** edit files, apply patches, or auto-fix issues before the user explicitly selects which findings to fix.
- Always present Codex's review output **verbatim** (do not rewrite, drop, or hide Codex's verdict, findings, priorities, file paths, or line numbers).
- Preserve the user's focus text verbatim; do not weaken the adversarial framing.
- Uses the same review target selection as `/codex-review` (`--base <ref>`, `--scope auto|working-tree|branch`). It does not support `--scope staged` or `--scope unstaged`. Unlike `/codex-review`, it accepts extra focus text after the flags.

## Execution mode rules

Inspect any arguments and focus text the user provided with `/codex-adversarial-review`:

1. If the user passed `--wait` (or explicitly asked to wait for results in the foreground), run in the foreground.
2. Otherwise (including when `--background` is passed or neither flag is specified), run in the background immediately.
3. Before launching the review, do **not** call `ask_question` and do **not** run a pre-flight `git status` / `git diff` size check.

## Argument handling

- Preserve the user's flags (`--base`, `--scope`, `--wait`, `--background`, `--lang`) and focus text verbatim.
- Language matching: if the user explicitly passed `--lang <language>`, preserve it as-is. Otherwise, if the user explicitly requested a specific output language in their message, pass that via `--lang <language>`. Otherwise, if the user's current conversation language is not English (for example Simplified Chinese), automatically pass `--lang <language>` (e.g. `--lang zh-CN`) before any user flags or focus text so Codex writes the adversarial review directly in the user's language.

## Background flow (default)

Launch via `run_command` (`WaitMsBeforeAsync: 500`, `NotificationTimeoutSeconds: 600`):

```bash
node "<plugin-root>/scripts/codex-companion.mjs" adversarial-review --background [--lang <language>] <user-args-and-focus>
```

- If the command exits immediately with an error, report the error verbatim and stop.
- If the command completes synchronously with exit code 0, follow **Post-review verification & handoff** below directly.
- Otherwise (running in the background), do not wait or poll in a loop after launching; tell the user: "Codex adversarial review started in the background. Check `/codex-status` for progress, or wait for the completion notification."
- When the background task finishes and its completion notification arrives, follow **Post-review verification & handoff** below.

## Foreground flow (`--wait`)

Run via `run_command` (`WaitMsBeforeAsync: 10000`, `NotificationTimeoutSeconds: 600`):

```bash
node "<plugin-root>/scripts/codex-companion.mjs" adversarial-review [--lang <language>] <user-args-and-focus>
```

- If `run_command` backgrounds automatically while Codex is still reviewing, stop calling tools and wait for the completion notification.
- Once complete, follow **Post-review verification & handoff** below.

## Post-review verification & handoff

1. If the review output was truncated, read the full task log (or run `node "<plugin-root>/scripts/codex-companion.mjs" result`) first so no findings are missed.
2. If Codex reports no actionable findings (or the review failed), present Codex's output verbatim and stop.
3. If Codex reports one or more findings, **do not stop after printing them** — continue immediately in read-only mode:
   - Inspect the referenced files, line ranges, and surrounding code (read-only; do **not** edit files yet) to verify whether each finding is **Confirmed**, a **False Positive / Not Applicable**, or **Needs Discussion / Tradeoff**.
   - In the same response where you call `ask_question`, present Codex's full review output **verbatim** first, followed by a clearly separated triage summary (in the user's conversation language) with your verification verdict and brief evidence for each finding — never call `ask_question` without outputting the review and triage text first.
   - Call `ask_question` (`is_multi_select: true`) so the user can choose which issues to address: if 2+ findings are **Confirmed**, place `(Recommended) Fix all confirmed issues` first, followed by each individual finding with its verification status (confirmed first) and a `Do not fix any for now` option; if all findings are **False Positive / Not Applicable**, place `(Recommended) Do not fix any for now` first, followed by each individual finding with its verification status; otherwise list each finding with its verification status (confirmed first, marking a single confirmed finding `(Recommended)`) plus `Do not fix any for now`.
4. Only after the user submits their selection, fix exclusively the selected issues; if the user selects none or skips, make no edits.
