/** Red suite for nestjs-validation-pipe (backlog): ValidationPipe is registered. */
import { strict as assert } from "node:assert";
import test from "node:test";
import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";
const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-backend-nestjs")?.guardrails ?? []).find((entry) => entry.id === "nestjs-validation-pipe");
assert.ok(rule, "rule not found: nestjs-validation-pipe");
const check = (code, fileName = "src/main.ts") => rule.check(code, { fileName });
test("nestjs-validation-pipe rejects a bootstrap with no ValidationPipe", () => {
  const report = check("async function bootstrap() {\n  const app = await NestFactory.create(AppModule);\n  await app.listen(3000);\n}\n");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /validation.?pipe|pipe|validation/i);
});
test("nestjs-validation-pipe accepts a registered ValidationPipe and skips docs", () => {
  assert.equal(
    check(
      "async function bootstrap() {\n  const app = await NestFactory.create(AppModule);\n  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));\n  await app.listen(3000);\n}\n",
    ).pass,
    true,
  );
  assert.match(check("async function bootstrap() { const app = await NestFactory.create(AppModule); }\n", "README.md").note, /skip/i);
});
