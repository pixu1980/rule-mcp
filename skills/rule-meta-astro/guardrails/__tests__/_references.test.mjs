/** The meta-astro references are consumed through the served-references surface. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { loadAllSkills } from "@mcp/core/skills/index.js";
import { listResources, readResource } from "@mcp/resources/index.js";

await loadAllSkills(true);

test("rule://rule-meta-astro/references lists and fetches the reference files", async () => {
  assert.ok(listResources().some((entry) => entry.uri === "rule://rule-meta-astro/references"));

  const listing = await readResource("rule://rule-meta-astro/references");
  const entries = JSON.parse(listing.contents[0].text);
  const names = entries.map((entry) => entry.name);

  for (const name of ["file-tree.md", "css.md", "barrel.md", "performance.md", "forms.md", "knowledge/astro-performance-playbook.md"]) {
    assert.ok(names.includes(name), `${name} must be listed`);
  }

  const body = await readResource("rule://rule-meta-astro/references/file-tree.md");
  assert.equal(body.contents[0].mimeType, "text/markdown");
  assert.match(body.contents[0].text, /File Tree Convention/);
});
