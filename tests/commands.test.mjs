import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PLUGIN_ROOT = path.join(ROOT, "plugins", "codex");

function read(relativePath) {
  return fs.readFileSync(path.join(PLUGIN_ROOT, relativePath), "utf8");
}

function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(match, "Expected YAML frontmatter block");
  return match[1];
}

test("Antigravity plugin manifest is valid and omits hooks/commands", () => {
  const manifest = JSON.parse(read("plugin.json"));
  assert.equal(manifest.name, "codex");
  assert.equal(manifest.displayName, "Codex");
  assert.match(manifest.version, /^\d+\.\d+\.\d+/);
  assert.ok(manifest.description && manifest.description.length > 10);
  assert.equal(manifest.logo, "assets/logo.svg");
  assert.equal(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), true);
  assert.ok(Array.isArray(manifest.suggestedPrompts));
  assert.equal(manifest.suggestedPrompts.length, 3);

  assert.equal(fs.existsSync(path.join(PLUGIN_ROOT, "hooks.json")), false);
  assert.equal(fs.existsSync(path.join(PLUGIN_ROOT, "hooks")), false);
  assert.equal(fs.existsSync(path.join(PLUGIN_ROOT, "commands")), false);
  assert.equal(fs.existsSync(path.join(PLUGIN_ROOT, ".claude-plugin")), false);
});

test("skills expose exactly the 7 user-facing slash commands with matching frontmatter names", () => {
  const expectedSkills = [
    "codex-adversarial-review",
    "codex-cancel",
    "codex-rescue",
    "codex-result",
    "codex-review",
    "codex-setup",
    "codex-status"
  ];
  const actualSkills = fs.readdirSync(path.join(PLUGIN_ROOT, "skills")).sort();
  assert.deepEqual(actualSkills, expectedSkills);

  for (const skill of expectedSkills) {
    const content = read(path.join("skills", skill, "SKILL.md"));
    const fm = parseFrontmatter(content);
    assert.match(fm, new RegExp(`^name:\\s*${skill}$`, "m"));
    assert.match(fm, /^description:/m);
    assert.doesNotMatch(content, /CLAUDE_PLUGIN_ROOT/);
    assert.doesNotMatch(content, /AskUserQuestion/);
    assert.doesNotMatch(content, /!`/);
    assert.match(content, /\.\.\/\.\.\/scripts\/codex-companion\.mjs/);
  }
});

test("review skills default to background, verify findings before asking to fix, and use Antigravity tools", () => {
  for (const skill of ["codex-review", "codex-adversarial-review"]) {
    const content = read(path.join("skills", skill, "SKILL.md"));
    const fm = parseFrontmatter(content);
    assert.match(fm, /^disable-model-invocation:\s*true$/m);
    assert.match(fm, /background by default/i);
    assert.match(content, /strictly \*\*read-only\*\*/i);
    assert.match(content, /Background flow \(default\)/);
    assert.match(content, /Before launching the review, do \*\*not\*\* call `ask_question`/);
    assert.match(content, /Post-review verification & handoff/);
    assert.match(content, /is_multi_select: true/);
    assert.match(content, /run_command/);
    assert.match(content, /--wait/);
    assert.match(content, /--background/);
    assert.match(content, /--lang/);
    assert.match(content, /verbatim/i);
    assert.match(content, /do \*\*not\*\* edit files/i);
  }
});

test("codex-rescue skill and subagent use Antigravity native delegation", () => {
  const rescueSkill = read("skills/codex-rescue/SKILL.md");
  const agent = read("agents/codex-rescue.md");
  const agentFm = parseFrontmatter(agent);
  const rules = read("rules/AGENTS.md");

  assert.match(rescueSkill, /invoke_subagent/);
  assert.match(rescueSkill, /task-resume-candidate --json/);
  assert.match(rescueSkill, /ask_question/);
  assert.match(rescueSkill, /gpt-5\.3-codex-spark/);
  assert.equal(fs.existsSync(path.join(PLUGIN_ROOT, "skills/codex-rescue/references/prompt-blocks.md")), true);

  assert.match(agentFm, /^name:\s*codex-rescue$/m);
  assert.match(agentFm, /^subagent:\s*true$/m);
  assert.match(agentFm, /^mainAgent:\s*false$/m);
  assert.match(agentFm, /^model:\s*inherit$/m);
  assert.match(agentFm, /- run_command/m);
  assert.doesNotMatch(agentFm, /\bBash\b/);
  assert.doesNotMatch(agentFm, /\bsonnet\b/);
  assert.doesNotMatch(agent, /CLAUDE_PLUGIN_ROOT/);

  assert.match(rules, /Never edit files, apply patches, or auto-fix review findings until the user explicitly chooses/i);
  assert.match(rules, /Post-review verification & handoff/i);
  assert.match(rules, /is_multi_select: true/);
  assert.match(rules, /\/codex-setup/);
});

test("README documents all active Antigravity slash commands", () => {
  const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  for (const cmd of [
    "/codex-review",
    "/codex-adversarial-review",
    "/codex-rescue",
    "/codex-status",
    "/codex-result",
    "/codex-cancel",
    "/codex-setup"
  ]) {
    assert.match(readme, new RegExp(cmd.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
});
