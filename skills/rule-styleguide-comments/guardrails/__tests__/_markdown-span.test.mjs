/** Markdown span check: the comments skill keeps every inline code span on one line. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";

const skill = readFileSync(new URL("../../SKILL.md", import.meta.url), "utf8");

test("every inline code span in the comments skill opens and closes on one line", () => {
  let fence = false;

  for (const [index, line] of skill.split("\n").entries()) {
    if (/^(```|~~~)/u.test(line.trim())) {
      fence = !fence;
      continue;
    }

    if (fence) {
      continue;
    }

    const backticks = [...line.replaceAll(/\\`/gu, "").matchAll(/`/gu)].length;

    assert.equal(backticks % 2, 0, `unbalanced inline code span on line ${index + 1}: ${line}`);
  }
});
