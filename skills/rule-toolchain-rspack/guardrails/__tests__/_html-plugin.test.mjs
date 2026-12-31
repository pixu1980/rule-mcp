/** Unit fixtures for rspack-html-plugin: builtins.html is replaced by HtmlRspackPlugin. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { rspackHtmlPlugin } from "../_html-plugin.js";

const config = { fileName: "rspack.config.mjs" };

test("rspack-html-plugin rejects builtins.html and passes HtmlRspackPlugin", () => {
  const bad = 'export default {\n  builtins: {\n    html: [{ template: "./src/index.html" }],\n  },\n};\n';
  const good = 'import { rspack } from "@rspack/core";\n\nexport default {\n  plugins: [new rspack.HtmlRspackPlugin({ template: "./src/index.html" })],\n};\n';
  const skip = rspackHtmlPlugin.check(bad, { fileName: "index.html" });

  assert.equal(rspackHtmlPlugin.check(bad, config).pass, false, "builtins.html is removed in 2.x");
  assert.match(rspackHtmlPlugin.check(bad, config).detail.join(" "), /builtins\.html/);
  assert.equal(rspackHtmlPlugin.check(good, config).pass, true, "HtmlRspackPlugin is the 2.x plugin");
  assert.match(skip.note, /skip/i);
});
