/** Both preview templates parse as YAML and every TODO marker says what to replace. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";

const TEMPLATES = ["skills/rule-devops-deploy-preview/references/templates/.gitlab-ci.preview.yml", "skills/rule-devops-deploy-preview/references/templates/review-app.yaml"];
const TODO = /#\s*TODO\b([^\n]*)/gu;

test("both preview templates parse as YAML and ship labelled TODO markers", () => {
  for (const file of TEMPLATES) {
    const text = readFileSync(file, "utf8");
    const parsed = GUARDRAIL_HELPERS.parseYaml(text);
    assert.ok(parsed && typeof parsed === "object", `${file}: parsed YAML must be an object`);

    const markers = [...text.matchAll(TODO)].map((match) => match[1] ?? "");
    assert.ok(markers.length >= 1, `${file}: template must ship at least one TODO marker`);
    for (const rest of markers) {
      assert.match(rest, /^[^:]*:\s*\S+/u, `${file}: TODO marker must be labelled (${rest.trim()})`);
    }
  }
});
