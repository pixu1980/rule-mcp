/**
 * @module packages/__tests__/route
 *
 * The preview answers the way the published site does.
 *
 * GitHub Pages serves `/docs/install` from `docs/install.html`; the preview must
 * too, or a page that works in production 404s on the machine where it is being
 * reviewed and the reader looks for the wrong problem.
 */

import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

import { routeFile } from "../_route.mjs";

const out = mkdtempSync(join(tmpdir(), "rule-mcp-route-"));
const page = (rel) => {
  const file = join(out, rel);

  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, "<!doctype html>", "utf8");
};

after(() => rmSync(out, { recursive: true, force: true }));

page("index.html");
page("docs/install.html");
page("docs/analysis/intercom.html");
page("docs/guide/index.html");

test("a path with an extension is served as it is", () => {
  assert.equal(routeFile(out, "/docs/install.html"), join(out, "docs/install.html"));
});

test("an extensionless path falls back to .html, as the host does", () => {
  assert.equal(routeFile(out, "/docs/install"), join(out, "docs/install.html"));
  assert.equal(routeFile(out, "/docs/analysis/intercom"), join(out, "docs/analysis/intercom.html"));
});

test("a directory serves its index, with and without the trailing slash", () => {
  assert.equal(routeFile(out, "/"), join(out, "index.html"));
  assert.equal(routeFile(out, "/docs/guide"), join(out, "docs/guide/index.html"));
  assert.equal(routeFile(out, "/docs/guide/"), join(out, "docs/guide/index.html"));
});

test("nothing there is null, and a path that climbs out is null too", () => {
  assert.equal(routeFile(out, "/docs/missing"), null);
  assert.equal(routeFile(out, "/../../etc/passwd"), null);
});
