/** Red suite for compose-hardening: compose avoids privileged, root, latest and socket mounts. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-devops-docker")?.guardrails ?? []).find((entry) => entry.id === "compose-hardening");
assert.ok(rule, "rule not found: compose-hardening");
const check = (code, fileName = "docker-compose.yml") => rule.check(code, { fileName, helpers: GUARDRAIL_HELPERS });
test("compose-hardening rejects privileged, host socket, root and latest image", () => {
  for (const code of [
    "services:\n  app:\n    privileged: true\n",
    "services:\n  app:\n    volumes:\n      - /var/run/docker.sock:/var/run/docker.sock\n",
    "services:\n  app:\n    user: root\n",
    "services:\n  app:\n    image: app:latest\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /privileged|socket|root|latest|compose/i);
  }
});
test("compose-hardening accepts hardened compose and skips non-compose files", () => {
  assert.equal(check('services:\n  app:\n    image: registry.example.com/app:1.2.3\n    restart: unless-stopped\n    user: "1000:1000"\n').pass, true);
  assert.match(check("privileged: true\n", "Dockerfile").note, /skip/i);
});
