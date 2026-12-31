/** Red suite for solidjs-no-props-destructuring: props stay whole and are read as props.X. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadLayerGuardrails } from "@mcp/core/layers/_guardrails.js";

const layered = await loadLayerGuardrails();
const rule = (layered.get("rule-frontend-solidjs")?.guardrails ?? []).find((entry) => entry.id === "solidjs-no-props-destructuring");
assert.ok(rule, "rule not found: solidjs-no-props-destructuring");

const check = (code, fileName = "src/components/TodoItem.jsx") => rule.check(code, { fileName });

test("solidjs-no-props-destructuring rejects destructured params and props destructuring", () => {
  for (const code of [
    "export function TodoItem({ todo }) {\n  return <article>{todo.title}</article>;\n}\n",
    "const { todo } = props;\n",
    "export const TodoItem = ({ todo }) => <article>{todo.title}</article>;\n",
  ]) {
    const report = check(code);
    assert.equal(report.pass, false, code);
    assert.match(report.detail.join(" "), /props/i);
  }
});

test("solidjs-no-props-destructuring accepts props.X and skips non-source files", () => {
  assert.equal(check("export function TodoItem(props) {\n  return <article>{props.todo.title}</article>;\n}\n").pass, true);
  assert.equal(check("export function TodoItem(props) {\n  return <article>{props.todo.title}</article>;\n}\n", "README.md").pass, true);
  assert.match(check("const { a } = props;\n", "README.md").note, /skip/i);
});
