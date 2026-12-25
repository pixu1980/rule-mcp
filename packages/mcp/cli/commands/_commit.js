/**
 * @module cli/commands/commit
 *
 * `rule-mcp commit-lint`: the gate the `commit-msg` and `pre-push` hooks
 * invoke.
 *
 * Four inputs, one rule source: a message file (what `commit-msg` is handed),
 * a revision range, a ref list from `pre-push`, or no input. A message file
 * runs the base subject rule and the six message guardrails owned by
 * `rule-styleguide-git` from the winning skill layer. The range and push modes
 * keep the base subject check.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { lintMessage, lintPush, lintRange, renderViolations, violationHelp } from "../../core/commit/index.js";
import { currentBranch } from "../../core/git/index.js";
import { resolveSkillDirs } from "../../core/layers/_resolve.js";

/** The prefix every line of the report carries. */
const TAG = "commit-lint";
const MESSAGE_SKILL = "rule-styleguide-git";
const MESSAGE_FILE = ".git/COMMIT_EDITMSG";

/** Load the message guardrails from the winning skill layer. */
async function messageRules(projectDir) {
  const entry = resolveSkillDirs({ cwd: projectDir }).get(MESSAGE_SKILL);

  if (!entry) {
    return [];
  }

  try {
    const module_ = await import(pathToFileURL(join(entry.dir, "guardrails", "index.js")).href);

    return Array.isArray(module_.GUARDRAILS) ? module_.GUARDRAILS : [];
  } catch {
    return [];
  }
}

/** Validate one commit-message file through the base rule and the skill guardrails. */
async function lintMessageFile(options, write, writeError) {
  const text = readFileSync(options.msgFile, "utf8");
  const verdict = lintMessage(text);

  if (verdict.exempt) {
    write(`${TAG}: system-generated message, exempt\n`);

    return 0;
  }

  const projectDir = options.projectDir ?? process.cwd();
  const rules = await messageRules(projectDir);
  const branch = currentBranch(projectDir);
  const failures = [];

  for (const rule of rules) {
    const result = rule.check(text, { fileName: MESSAGE_FILE, branch });

    if (!result.pass) {
      failures.push({
        rule: rule.id,
        detail: (result.detail ?? []).join("; ") || result.label || "violation",
        suggestion: result.suggestion ?? "",
      });
    }
  }

  if (!verdict.valid || failures.length > 0) {
    for (const failure of failures) {
      writeError(`${TAG}: ${failure.rule} rejected - ${failure.detail}\n  fix: ${failure.suggestion}\n`);
    }

    if (verdict.valid) {
      writeError(`\n${TAG}: rejected - ${failures.length} message guardrail(s) blocked\n`);
    } else {
      writeError(`${TAG}: rejected - ${verdict.reason}\n${violationHelp(verdict.subject)}\n`);
    }

    return 1;
  }

  write(`${TAG}: the message follows type(scope).\n`);

  return 0;
}

/**
 * Run the gate.
 *
 * @param {{ msgFile?: string, range?: string, base?: string, head?: string, stdinPush?: boolean, projectDir?: string }} options
 * @param {{ stdin?: string, write?: (text: string) => void, writeError?: (text: string) => void }} [io]
 * @returns {Promise<number>} the process exit code
 */
export async function commitLintCommand(options = {}, io = {}) {
  const { stdin = "", write = (text) => process.stdout.write(text), writeError = (text) => process.stderr.write(text) } = io;

  if (options.msgFile) {
    return lintMessageFile(options, write, writeError);
  }

  const projectDir = options.projectDir ?? process.cwd();
  const range = options.range ?? (options.base ? `${options.base}..${options.head ?? "HEAD"}` : "");

  if (!options.stdinPush && !range) {
    writeError(`${TAG}: --msg-file, --range (or --base), or --stdin-push is required\n`);

    return 1;
  }

  const result = options.stdinPush ? lintPush(projectDir, stdin) : lintRange(projectDir, range);

  if (result.violations.length > 0) {
    for (const line of renderViolations(result.violations)) {
      writeError(`${line}\n`);
    }

    writeError(`\n${TAG}: ${result.violations.length} commit(s) blocked\n${violationHelp()}\n`);

    return 1;
  }

  write(`${TAG}: ${result.linted} commit(s) follow type(scope).\n`);

  return 0;
}
