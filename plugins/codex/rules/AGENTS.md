# Codex Plugin Guardrails

When presenting output from the Codex plugin (`codex-companion.mjs` or the `codex-rescue` subagent):

- Preserve Codex's verdict, summary, findings, file paths, line numbers, and next steps verbatim.
- For code reviews (`/codex-review`, `/codex-adversarial-review`), keep findings ordered by severity and preserve evidence boundaries (facts vs. inferences vs. open questions).
- **CRITICAL**: Never edit files, apply patches, or auto-fix review findings until the user explicitly chooses which issues to fix.
- **Post-review verification & handoff (`/codex-review`, `/codex-adversarial-review`)**: When a Codex review finishes (including when a background review completion notification arrives):
  - If the review output was truncated, read the full task log (or run `codex-companion.mjs result`) first so no findings are missed.
  - If Codex reports no actionable findings (or the review failed), present Codex's output verbatim and stop.
  - If Codex reports findings, **do not stop after printing them** — continue immediately in read-only mode:
    1. Inspect the referenced files, line ranges, and surrounding code (read-only; no edits) to verify whether each finding is **Confirmed**, a **False Positive / Not Applicable**, or **Needs Discussion / Tradeoff**.
    2. In the same response where you call `ask_question`, include Codex's full review output verbatim first, followed by a clearly separated triage summary (in the user's conversation language) with your verification verdict and brief evidence for each finding — never call `ask_question` with an empty message body.
    3. Call `ask_question` (`is_multi_select: true`) so the user can choose which issues to address:
       - If 2+ findings are **Confirmed**, place `(Recommended) Fix all confirmed issues` first, followed by each individual finding with its verification status (confirmed first) and a `Do not fix any for now` option.
       - If all findings are **False Positive / Not Applicable**, place `(Recommended) Do not fix any for now` first, followed by each individual finding with its verification status.
       - Otherwise, list each finding with its verification status (confirmed first, marking a single confirmed finding `(Recommended)`) plus `Do not fix any for now`.
    4. Only after the user submits their selection, fix exclusively the selected issues; if none are selected or skipped, make no edits.
- For `/codex-result` (manual inspection of stored past jobs), preserve the output verbatim and do not edit files or prompt unless the user explicitly asks.
- If Codex made edits during `/codex-rescue`, state that explicitly and preserve any touched-file details returned by Codex.
- For `/codex-rescue`, never replace a failed or uninvoked Codex run with an Antigravity-side implementation attempt. Report the error (including actionable stderr lines) and stop.
- If Codex reports missing installation or authentication, direct the user to run `/codex-setup` and do not improvise alternate authentication flows.
