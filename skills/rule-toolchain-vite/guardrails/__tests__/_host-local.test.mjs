/** Unit fixtures for vite-host-local: exposed dev server needs an explicit allowedHosts list. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { viteHostLocal } from "../_host-local.js";

const config = { fileName: "vite.config.ts" };

test("vite-host-local rejects host true or 0.0.0.0 without allowedHosts and passes localhost or explicit list", () => {
  const badTrue = "export default { server: { port: 3000, host: true } };\n";
  const badZero = 'export default { server: { host: "0.0.0.0" } };\n';
  const badAny = "export default { server: { allowedHosts: true } };\n";
  const goodLocal = "export default { server: { port: 3000 } };\n";
  const goodExplicit = 'export default { server: { host: true, allowedHosts: ["dev.example.test"] } };\n';

  assert.equal(viteHostLocal.check(badTrue, config).pass, false, "host true exposes all interfaces without a host list");
  assert.equal(viteHostLocal.check(badZero, config).pass, false, "0.0.0.0 exposes all interfaces");
  assert.equal(viteHostLocal.check(badAny, config).pass, false, "allowedHosts true allows any host");
  assert.equal(viteHostLocal.check(goodLocal, config).pass, true, "localhost is the default");
  assert.equal(viteHostLocal.check(goodExplicit, config).pass, true, "explicit host list permits exposure");
  assert.match(viteHostLocal.check(badTrue, { fileName: "README.md" }).note, /skip/i);
});
