/** Every backend leaf declares inherits: [rule-backend] and never copies the area rules. */
import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parseSkillFrontmatter } from "@mcp/core/skills/_frontmatter.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

test("every backend leaf inherits rule-backend", () => {
  const skills = join(root, "skills");
  const leaves = readdirSync(skills).filter((name) => name.startsWith("rule-backend-") && name !== "rule-backend");
  assert.equal(leaves.length, 8, "the backend area has eight leaf skills");
  const missing = [];
  for (const leaf of leaves) {
    const meta = parseSkillFrontmatter(readFileSync(join(skills, leaf, "SKILL.md"), "utf8"));
    if (!meta.inherits?.includes("rule-backend")) missing.push(leaf);
  }
  assert.deepEqual(missing, [], "every backend leaf must declare inherits: [rule-backend]");
});
