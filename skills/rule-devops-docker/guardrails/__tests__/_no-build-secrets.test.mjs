/** Red suite for docker-no-build-secrets: secrets are not baked into image layers. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-docker")?.guardrails ?? []).find((entry) => entry.id === "docker-no-build-secrets");
assert.ok(rule, "rule not found: docker-no-build-secrets");
const check = (code, fileName = "Dockerfile") => rule.check(code, { fileName });
test("docker-no-build-secrets rejects literal secrets and copying .env", () => {
  for (const code of ["FROM node:22-alpine\nENV NPM_TOKEN=ghp_literalSecret\n", "FROM node:22-alpine\nCOPY .env ./\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /secret|\.env/i);
  }
});
test("docker-no-build-secrets accepts build-time secret mounts and skips non-Dockerfiles", () => {
  assert.equal(check("FROM node:22-alpine\nRUN --mount=type=secret,id=npmrc pnpm install --frozen-lockfile\n").pass, true);
  assert.match(check("ENV NPM_TOKEN=x\n", "README.md").note, /skip/i);
});
