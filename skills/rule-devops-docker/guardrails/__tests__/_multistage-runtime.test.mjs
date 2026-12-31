/** Red suite for docker-multistage-runtime: runtime stage does not run or carry the build toolchain. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-docker")?.guardrails ?? []).find((entry) => entry.id === "docker-multistage-runtime");
assert.ok(rule, "rule not found: docker-multistage-runtime");
const check = (code, fileName = "Dockerfile") => rule.check(code, { fileName });
test("docker-multistage-runtime rejects single-stage or runtime build-toolchain stages", () => {
  for (const code of [
    'FROM node:22-alpine\nRUN pnpm install --frozen-lockfile && pnpm build\nCMD ["node", "dist/server.js"]\n',
    'FROM node:22-alpine AS build\nRUN pnpm build\nFROM node:22-alpine AS runtime\nRUN pnpm install --frozen-lockfile\nCMD ["node", "dist/server.js"]\n',
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /multi-stage|runtime|toolchain/i);
  }
});
test("docker-multistage-runtime accepts a minimal runtime stage and skips non-Dockerfiles", () => {
  assert.equal(
    check('FROM node:22-alpine AS build\nRUN pnpm build\nFROM node:22-alpine AS runtime\nCOPY --from=build /app/dist ./dist\nUSER app\nCMD ["node", "dist/server.js"]\n').pass,
    true,
  );
  assert.match(check("FROM node:22-alpine\nRUN pnpm build\n", "README.md").note, /skip/i);
});
