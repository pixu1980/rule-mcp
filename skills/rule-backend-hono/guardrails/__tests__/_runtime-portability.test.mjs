/** Red suite for hono-runtime-portability: no Node-only APIs in the edge leaf. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-hono")?.guardrails ?? []).find((entry) => entry.id === "hono-runtime-portability");
assert.ok(rule, "rule not found: hono-runtime-portability");
const check = (code, fileName = "src/routes/file.ts") => rule.check(code, { fileName });
test("hono-runtime-portability rejects Node-only imports and APIs", () => {
  for (const code of ['import fs from "node:fs";\napp.get("/api/file", (c) => c.json(fs.readFileSync(process.cwd() + "/data.json")));\n', 'const buf = Buffer.from("hello");\n']) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /Node|runtime|portability|portable|edge/i);
  }
});
test("hono-runtime-portability accepts Web APIs and skips docs", () => {
  assert.equal(check('app.get("/api/file", async (c) => c.json(await (await fetch("https://cdn.example/data.json")).json()));\n').pass, true);
  assert.match(check('import fs from "node:fs";\n', "README.md").note, /skip/i);
});
