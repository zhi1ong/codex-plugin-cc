# Codex Plugin Guardrails

When presenting output from the Codex plugin (`codex-companion.mjs` or the `codex-rescue` subagent):

- Preserve Codex's verdict, summary, findings, file paths, line numbers, and next steps verbatim.
- For code reviews (`/codex-review`, `/codex-adversarial-review`), keep findings ordered by severity and preserve evidence boundaries (facts vs. inferences vs. open questions).
- **CRITICAL**: After presenting Codex review findings, STOP. Do not edit files, apply patches, or auto-fix issues unless the user explicitly asks which issues to fix.
- If Codex made edits during `/codex-rescue`, state that explicitly and preserve any touched-file details returned by Codex.
- For `/codex-rescue`, never replace a failed or uninvoked Codex run with an Antigravity-side implementation attempt. Report the error (including actionable stderr lines) and stop.
- If Codex reports missing installation or authentication, direct the user to run `/codex-setup` and do not improvise alternate authentication flows.
