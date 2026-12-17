/**
 * The bundled catalog is internally consistent: every skill declares exactly
 * the guardrails its folder exports, and a child skill runs the rules it
 * inherits. A rule the frontmatter leaves out is still run, but the catalog,
 * the guardrails report and the docs all read the frontmatter, so they lie.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { getGuardrails, setSkillGuardrails } from "../../guardrails/engine/_registry.js";
import { loadLayerGuardrails } from "../_guardrails.js";

test("every bundled skill declares exactly the guardrails it exports", async () => {
  const loaded = await loadLayerGuardrails();
  const drift = loaded.problems.filter((problem) => problem.layer === "native" && /does not (declare|export)/.test(problem.reason));

  assert.deepEqual(
    drift.map((problem) => `${problem.skill}: ${problem.reason}`),
    [],
    "no bundled skill drifts from its own declaration",
  );
});

test("a child skill with no rules of its own runs the security rules it inherits", async () => {
  setSkillGuardrails(await loadLayerGuardrails());

  try {
    const ids = new Set(getGuardrails("rule-backend-express").map((rule) => rule.id));

    for (const id of ["cors-explicit", "sql-injection", "error-exposure"]) {
      assert.ok(ids.has(id), `rule-backend-express runs ${id}, which it inherits from rule-backend`);
    }
  } finally {
    setSkillGuardrails(new Map());
  }
});
