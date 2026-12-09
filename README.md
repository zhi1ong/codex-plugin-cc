# Codex Plugin for Antigravity

Use your local [Codex CLI](https://developers.openai.com/codex/cli/) from inside Google Antigravity (`agy` / Antigravity App / IDE extensions) for code reviews and delegated tasks.

> Adapted from [openai/codex-plugin-cc](https://github.com/openai/codex-plugin-cc) for the Antigravity native plugin system.

## What You Get

Because Antigravity plugin skills use lowercase kebab-case names (`/<skill-name>`), the slash commands are exposed as:

- `/codex-review` — Normal read-only Codex review against local git state
- `/codex-adversarial-review` — Steerable challenge review that questions design choices, assumptions, and tradeoffs
- `/codex-rescue` — Delegate investigation or implementation tasks to Codex via the `codex-rescue` subagent
- `/codex-status` — Inspect active and recent Codex jobs for the current repository
- `/codex-result` — Retrieve stored final output and `codex resume <session-id>` for a finished job
- `/codex-cancel` — Cancel an active background Codex job
- `/codex-setup` — Check Node.js, Codex CLI, and authentication readiness

*(Note: Claude Code lifecycle hooks — `SessionStart`, `SessionEnd`, `Stop` review gate — and `/codex:transfer` are intentionally omitted in this Antigravity adaptation. The shared `app-server-broker` automatically shuts down after 15 minutes of inactivity.)*

## Requirements

- **ChatGPT subscription or OpenAI API key** configured in local Codex CLI (`codex login`)
- **Node.js 18.18 or later**

## Install in Antigravity

### Option 1: Global manual install (App & CLI)

Symlink or copy `plugins/codex` into `~/.gemini/config/plugins/codex`:

```bash
mkdir -p ~/.gemini/config/plugins
ln -s "$(pwd)/plugins/codex" ~/.gemini/config/plugins/codex
```

### Option 2: Workspace-only install

Symlink or copy `plugins/codex` into `<your-project>/.agents/plugins/codex`:

```bash
mkdir -p /path/to/project/.agents/plugins
ln -s "$(pwd)/plugins/codex" /path/to/project/.agents/plugins/codex
```

### Option 3: Via Antigravity CLI (`agy`)

```bash
agy plugin validate --strict ./plugins/codex
agy plugin install ./plugins/codex
agy plugin list
```

After installing, run `/codex-setup` in Antigravity to verify Codex CLI and authentication. If Codex is missing, `/codex-setup` can install it via `npm install -g @openai/codex`; if not logged in, run `codex login`.

## Usage

### `/codex-review`

Runs a read-only Codex review on your current uncommitted changes or branch diff against a base branch (runs in the background by default; pass `--wait` to wait in the foreground). Non-English conversations automatically match the user's language, and `--lang <language>` overrides it explicitly. When findings are returned, Antigravity automatically verifies them against the code and asks which ones you want to fix before making any edits.

```text
/codex-review
/codex-review --base main
/codex-review --lang zh-CN
/codex-review --background
/codex-review --wait
```

### `/codex-adversarial-review`

Runs a steerable read-only review that challenges design choices, tradeoffs, hidden assumptions, and failure modes (runs in the background by default; pass `--wait` to wait in the foreground). Uses the same target and language flags (`--base`, `--scope`, `--lang`) as `/codex-review` and accepts custom focus text. When findings are returned, Antigravity automatically verifies them against the code and asks which ones you want to fix before making any edits.

```text
/codex-adversarial-review
/codex-adversarial-review --base main challenge whether this was the right caching and retry design
/codex-adversarial-review --lang zh-CN --background look for race conditions and question the chosen approach
```

### `/codex-rescue`

Delegates debugging, investigation, or coding tasks to Codex through the `codex-rescue` subagent.

```text
/codex-rescue investigate why the tests started failing
/codex-rescue fix the failing test with the smallest safe patch
/codex-rescue --resume apply the top fix from the last run
/codex-rescue --model gpt-5.4-mini --effort medium investigate the flaky integration test
/codex-rescue --model spark fix the issue quickly
/codex-rescue --background investigate the regression
```

- If you do not pass `--model` or `--effort`, Codex uses your local `~/.codex/config.toml` defaults.
- `spark` maps to `gpt-5.3-codex-spark`.

### `/codex-status`, `/codex-result`, `/codex-cancel`

```text
/codex-status
/codex-status <job-id>
/codex-result
/codex-result <job-id>
/codex-cancel
/codex-cancel <job-id>
```

### `/codex-setup`

Checks whether Node.js, npm, Codex CLI, and Codex authentication are ready.

```text
/codex-setup
```

## Development & Tests

```bash
npm test
npm run check-version
```
