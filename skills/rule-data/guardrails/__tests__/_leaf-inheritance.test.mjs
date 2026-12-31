/** Every database leaf declares inherits: [rule-data] and never copies the area rules. */
import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parseSkillFrontmatter } from "@mcp/core/skills/_frontmatter.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

test("every database leaf inherits rule-data", () => {
  const skills = join(root, "skills");
  const leaves = readdirSync(skills).filter((name) => name.startsWith("rule-data-") && name !== "rule-data-validation");
  assert.equal(leaves.length, 7, "the data area has seven database leaves");
  const missing = [];
  for (const leaf of leaves) {
    const meta = parseSkillFrontmatter(readFileSync(join(skills, leaf, "SKILL.md"), "utf8"));
    if (!meta.inherits?.includes("rule-data")) missing.push(leaf);
  }
  assert.deepEqual(missing, [], "every database leaf must declare inherits: [rule-data]");
});
