# Codex Plugin for Antigravity

Use your local Codex CLI from inside Antigravity to run code reviews, adversarial design reviews, and delegated coding tasks.

## Available Commands

- `/codex-review` — Run a read-only Codex code review on uncommitted changes or against a base branch (runs in background by default; supports `--wait`, `--background`, `--base <ref>`, `--lang <language>`).
- `/codex-adversarial-review` — Run a steerable challenge review questioning design choices, tradeoffs, assumptions, and failure modes (runs in background by default; supports `--wait`, `--background`, `--lang <language>`, and extra focus text).
- `/codex-rescue` — Delegate debugging, investigation, or an explicit fix task to Codex via the `codex-rescue` subagent (`--background`, `--wait`, `--resume`, `--fresh`, `--model`, `--effort`).
- `/codex-status` — Inspect running and recent Codex jobs for the current repository.
- `/codex-result` — Print the stored final output and `codex resume <session-id>` command for a finished job.
- `/codex-cancel` — Cancel an active background Codex job.
- `/codex-setup` — Check local Node.js, Codex CLI, and authentication status.

## Requirements

- Local [Codex CLI](https://developers.openai.com/codex/cli/) (`npm install -g @openai/codex`) signed in via `codex login` (ChatGPT subscription or OpenAI API key)
- Node.js 18.18 or later

## Notes

- All review runs and post-review verifications are strictly read-only; when findings are returned, Antigravity verifies each finding against the code and asks you via multi-select which ones to fix before making any edits.
- Non-English review conversations automatically pass `--lang <language>` (can be overridden explicitly) while preserving existing `developer_instructions` from your Codex config.
- Uses your existing `~/.codex/config.toml` and project `.codex/config.toml` settings.
- Background `codex app-server` broker sessions shut down automatically after 15 minutes of inactivity (configurable via `CODEX_COMPANION_BROKER_IDLE_TIMEOUT_MS`).
