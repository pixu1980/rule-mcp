/** Every relative link in the toolchain decision tree resolves to a file. */
import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const asset = join(here, "..", "..", "assets", "templates", "toolchain-decision-tree.md");

test("the toolchain decision tree has no dead relative links", () => {
  const text = readFileSync(asset, "utf8");
  const links = [...text.matchAll(/\]\(([^)]+)\)/gu)].map((match) => match[1]).filter((href) => !/^[a-z]+:/iu.test(href));
  assert.ok(links.length > 0, "the decision tree links its owning skills");
  const broken = links.filter((href) => !existsSync(resolve(dirname(asset), href.split("#", 1)[0])));
  assert.deepEqual(broken, [], "broken relative links in toolchain-decision-tree.md");
});
