/** Red suite for meta-public-env-secret: Secrets never use public env prefixes. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-meta")?.guardrails ?? []).find((entry) => entry.id === "meta-public-env-secret");
assert.ok(rule, "rule not found: meta-public-env-secret");
const FILE_LIST = undefined;
const BAD = "const stripeSecret = import.meta.env.VITE_STRIPE_SECRET_KEY;\n";
const GOOD = "const apiUrl = import.meta.env.VITE_API_URL;\n";
const check = (code, fileName = "src/config/env.ts", fileList = FILE_LIST) => rule.check(code, { fileName, fileList, helpers: GUARDRAIL_HELPERS });
test("meta-public-env-secret rejects the violating sample", () => {
  const report = check(BAD);
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /public|secret|env/i);
});
test("meta-public-env-secret accepts a clean sample and skips non-matching files", () => {
  assert.equal(check(GOOD).pass, true);
  assert.match(rule.check(BAD, { fileName: "README.md", fileList: FILE_LIST, helpers: GUARDRAIL_HELPERS }).note, /skip/i);
});
