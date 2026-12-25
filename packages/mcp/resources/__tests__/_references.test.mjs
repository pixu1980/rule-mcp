/** References are listed once per skill that has them and fetched by name. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

const { serveResource } = await import("../_read.js");
const { listResources } = await import("../index.js");
const { loadAllSkills } = await import("../../core/skills/index.js");

await loadAllSkills();

async function body(uri) {
  const result = await serveResource(uri);

  assert.equal(result.contents.length, 1, `${uri}: a resource serves one body`);

  return result.contents[0];
}

test("a skill with references gets one references listing resource", () => {
  const listings = listResources().filter((entry) => entry.uri === "rule://rule-toolchain-electron/references");

  assert.equal(listings.length, 1);
  assert.equal(listings[0].mimeType, "application/json");
  assert.ok(
    listResources().some((entry) => entry.uri === "rule://rule-process-changelog/references"),
    "existing references folders are served too",
  );
});

test("the references listing gives name, path and size", async () => {
  const listing = await body("rule://rule-toolchain-electron/references");
  const entries = JSON.parse(listing.text);

  assert.equal(listing.mimeType, "application/json");
  assert.ok(entries.some((entry) => entry.name === "main-process.md" && entry.path === "references/main-process.md" && entry.size > 0));
  assert.ok(entries.some((entry) => entry.name === "checklists/decision-matrix.md" && entry.path === "references/checklists/decision-matrix.md"));
  assert.ok(entries.every((entry) => /^references\//u.test(entry.path) && entry.size > 0));
});

test("a reference body is fetched by its relative name", async () => {
  const top = await body("rule://rule-toolchain-electron/references/preload.md");
  const nested = await body("rule://rule-toolchain-electron/references/checklists/decision-matrix.md");

  assert.equal(top.mimeType, "text/markdown");
  assert.match(top.text, /Preload/);
  assert.equal(nested.mimeType, "text/markdown");
  assert.ok(nested.text.length > 0);
});

test("a missing or escaping reference is refused", async () => {
  for (const uri of ["rule://rule-toolchain-electron/references/missing.md", "rule://rule-toolchain-electron/references/..%2FSKILL.md"]) {
    const result = await body(uri);

    assert.equal(result.text, "Reference not found", uri);
  }
});
