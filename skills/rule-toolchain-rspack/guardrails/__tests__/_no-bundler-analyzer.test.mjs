/** Unit fixtures for rspack-no-bundler-analyzer: --analyze and webpack-bundler-analyzer are gone in 2.x. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { rspackNoBundlerAnalyzer } from "../_no-bundler-analyzer.js";

const script = { fileName: "package.json" };

test("rspack-no-bundler-analyzer rejects --analyze and webpack-bundler-analyzer and passes a plain build", () => {
  const flag = '{\n  "scripts": {\n    "build": "rspack build --analyze"\n  }\n}\n';
  const plugin = 'export default {\n  plugins: [new rspack.BundlerAnalyzer("webpack-bundler-analyzer")],\n};\n';
  const good = '{\n  "scripts": {\n    "build": "rspack build"\n  }\n}\n';
  const skip = rspackNoBundlerAnalyzer.check(flag, { fileName: "README.md" });

  assert.equal(rspackNoBundlerAnalyzer.check(flag, script).pass, false, "--analyze is removed in 2.x");
  assert.equal(rspackNoBundlerAnalyzer.check(plugin, { fileName: "rspack.config.mjs" }).pass, false);
  assert.equal(rspackNoBundlerAnalyzer.check(good, script).pass, true);
  assert.match(skip.note, /skip/i);
});
