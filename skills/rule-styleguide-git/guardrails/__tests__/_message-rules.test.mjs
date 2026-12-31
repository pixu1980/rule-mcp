/** Red suite for the six commit-message guardrails owned by rule-styleguide-git. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { COMMIT_TYPES, SUBJECT_PATTERN, isSystemSubject, parseCommitMessage } from "@mcp/core/commit/_rule.js";

import { commitBodyWrap } from "../_body-wrap.js";
import { commitDcoTrailer } from "../_dco-trailer.js";
import { commitNoWip } from "../_no-wip.js";
import { commitScopeRequired } from "../_scope-required.js";
import { commitSubjectLength } from "../_subject-length.js";
import { commitSubjectPattern } from "../_subject-pattern.js";
import { COMMIT_TYPES as SKILL_TYPES, SUBJECT_PATTERN as SKILL_PATTERN, isSystemSubject as skillIsSystemSubject, parseCommitMessage as skillParse } from "../_message.js";
import { GUARDRAILS } from "../index.js";

const CONTEXT = { fileName: ".git/COMMIT_EDITMSG" };
const SIGNED = "\n\nSigned-off-by: Pat Example <pat@example.org>\n";

const check = (rule, text, context = {}) => rule.check(text, { ...CONTEXT, ...context });

test("the six commit message rules are registered in the skill", () => {
  const ids = new Set(GUARDRAILS.map((rule) => rule.id));
  for (const id of ["commit-body-wrap", "commit-dco-trailer", "commit-no-wip", "commit-scope-required", "commit-subject-length", "commit-subject-pattern"]) {
    assert.ok(ids.has(id), `missing ${id}`);
  }
});

test("the message rules skip files that are not commit messages", () => {
  for (const rule of GUARDRAILS) {
    const result = rule.check("not a commit message", { fileName: "src/app.js" });
    assert.equal(result.pass, true, `${rule.id} must skip source files`);
    assert.match(result.note, /skip/i);
  }
});

test("the skill mirror agrees with core/_rule.js on types, pattern and system subjects", () => {
  assert.deepEqual(SKILL_TYPES, COMMIT_TYPES);
  assert.equal(SKILL_PATTERN.source, SUBJECT_PATTERN.source);
  assert.equal(SKILL_PATTERN.flags, SUBJECT_PATTERN.flags);
  for (const subject of ["feat(git): add rule", "docs: missing scope", "Merge branch 'x' into 'y'", 'Revert "feat(git): add rule"']) {
    assert.equal(skillIsSystemSubject(subject), isSystemSubject(subject), subject);
    assert.equal(skillParse(subject).valid, parseCommitMessage(subject).valid, subject);
  }
});

test("commit-subject-pattern rejects missing scopes and unknown types, and exempts system messages", () => {
  assert.equal(check(commitSubjectPattern, "feat(git): add rule").pass, true);
  assert.equal(check(commitSubjectPattern, "docs: add rule").pass, false);
  assert.equal(check(commitSubjectPattern, "feature(git): add rule").pass, false);
  assert.equal(check(commitSubjectPattern, "Merge pull request #1 from x").pass, true);
  assert.match(check(commitSubjectPattern, "docs: add rule").suggestion, /type\(scope\)/u);
});

test("commit-scope-required rejects a missing or empty scope", () => {
  assert.equal(check(commitScopeRequired, "fix(git): add rule").pass, true);
  assert.equal(check(commitScopeRequired, "fix: add rule").pass, false);
  assert.equal(check(commitScopeRequired, "fix(): add rule").pass, false);
  assert.equal(check(commitScopeRequired, "feature(git): add rule").pass, true, "the subject pattern owns the type list");
});

test("commit-dco-trailer requires a well-formed Signed-off-by trailer in the body", () => {
  assert.equal(check(commitDcoTrailer, `feat(git): add rule${SIGNED}`).pass, true);
  assert.equal(check(commitDcoTrailer, "feat(git): add rule\n").pass, false);
  assert.equal(check(commitDcoTrailer, "feat(git): add rule\n\nSigned-off-by: Pat Example\n").pass, false, "an email is required");
  assert.equal(check(commitDcoTrailer, "Merge pull request #12 from x").pass, true, "a merge is exempt");
});

test("commit-subject-length accepts up to 72 characters and rejects 73", () => {
  assert.equal(check(commitSubjectLength, "feat(git): add the message guardrails").pass, true);
  assert.equal(check(commitSubjectLength, `feat(git): ${"a".repeat(61)}`).pass, true, "72 characters is allowed");
  assert.equal(check(commitSubjectLength, `feat(git): ${"a".repeat(62)}`).pass, false, "73 characters is rejected");
});

test("commit-body-wrap rejects a body line over 72 columns and ignores the subject and comments", () => {
  assert.equal(check(commitBodyWrap, `feat(git): ${"a".repeat(80)}\n\nshort body\n`).pass, true);
  assert.equal(check(commitBodyWrap, `feat(git): add rule\n\n${"a".repeat(72)}\n`).pass, true);
  assert.equal(check(commitBodyWrap, `feat(git): add rule\n\n${"a".repeat(73)}\n`).pass, false);
  assert.equal(check(commitBodyWrap, `feat(git): add rule\n\n# ${"a".repeat(80)}\n`).pass, true);
});

test("commit-no-wip rejects WIP and fixup! on main, but allows fixup! on a feature branch", () => {
  assert.equal(check(commitNoWip, "feat(git): add rule", { branch: "main" }).pass, true);
  assert.equal(check(commitNoWip, "feat(git): WIP add rule", { branch: "main" }).pass, false);
  assert.equal(check(commitNoWip, "WIP add rule", { branch: "main" }).pass, false);
  assert.equal(check(commitNoWip, "fixup! feat(git): add rule", { branch: "main" }).pass, false);
  assert.equal(check(commitNoWip, "fixup! feat(git): add rule", { branch: "feat/git-rules" }).pass, true);
  assert.equal(check(commitNoWip, "WIP add rule", { branch: "feat/git-rules" }).pass, true);
});
