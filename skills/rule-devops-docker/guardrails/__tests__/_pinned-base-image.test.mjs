/** Red suite for docker-pinned-base-image: base images pin a version, never a floating tag. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-docker")?.guardrails ?? []).find((entry) => entry.id === "docker-pinned-base-image");
assert.ok(rule, "rule not found: docker-pinned-base-image");
const check = (code, fileName = "Dockerfile") => rule.check(code, { fileName });
test("docker-pinned-base-image rejects latest and floating tags", () => {
  for (const code of ["FROM node:latest\n", "FROM node:alpine\n", "FROM node AS build\n"]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /FROM|pin|tag/i);
  }
});
test("docker-pinned-base-image accepts pinned tags and skips non-Dockerfiles", () => {
  assert.equal(check("FROM node:22-alpine AS build\n").pass, true);
  assert.equal(check("FROM node:22.12-alpine AS runtime\n").pass, true);
  assert.match(check("FROM node:latest\n", "README.md").note, /skip/i);
});
