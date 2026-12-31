/** Unit fixtures for rspack-devtool-not-sourcemap: devtool replaces the old sourcemap key. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { rspackDevtoolNotSourcemap } from "../_devtool-not-sourcemap.js";

const config = { fileName: "rspack.config.mjs" };

test("rspack-devtool-not-sourcemap rejects a sourcemap key and passes devtool", () => {
  const bad = "export default {\n  sourcemap: true,\n};\n";
  const quoted = 'export default {\n  output: {\n    "sourcemap": false,\n  },\n};\n';
  const good = 'export default {\n  devtool: process.env.NODE_ENV === "production" ? false : "cheap-module-source-map",\n};\n';
  const skip = rspackDevtoolNotSourcemap.check(bad, { fileName: "README.md" });

  assert.equal(rspackDevtoolNotSourcemap.check(bad, config).pass, false, "sourcemap is not a Rspack option");
  assert.equal(rspackDevtoolNotSourcemap.check(quoted, config).pass, false, "a quoted sourcemap key is caught too");
  assert.equal(rspackDevtoolNotSourcemap.check(good, config).pass, true, "devtool is the option");
  assert.match(skip.note, /skip/i);
});
