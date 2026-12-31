/** Red suite for angular-no-ngmodule: standalone components, no NgModule. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-angular")?.guardrails ?? []).find((entry) => entry.id === "angular-no-ngmodule");
assert.ok(rule, "rule not found: angular-no-ngmodule");

const check = (code, fileName = "src/app/app.component.ts") => rule.check(code, { fileName });

test("angular-no-ngmodule rejects an @NgModule decorator", () => {
  const report = check("@NgModule({ declarations: [] })\nexport class AppModule {}\n", "src/app/app.module.ts");
  assert.equal(report.pass, false);
  assert.match(report.detail.join(" "), /NgModule/i);
});

test("angular-no-ngmodule accepts standalone components and skips non-TS files", () => {
  assert.equal(check('@Component({ selector: "app-root", standalone: true })\nexport class AppComponent {}\n').pass, true);
  assert.match(check("@NgModule({})", "README.md").note, /skip/i);
});
