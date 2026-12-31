/** Unit fixtures for rspack-no-experiments-css: the removed experiments.css flag. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { rspackNoExperimentsCss } from "../_no-experiments-css.js";

const config = { fileName: "rspack.config.mjs" };

test("rspack-no-experiments-css rejects experiments.css and passes the module.rules type form", () => {
  const bad = "export default {\n  experiments: {\n    css: true,\n  },\n};\n";
  const badNested = "export default {\n  experiments: {\n    lazyCompilation: { entries: true },\n    css: true,\n  },\n};\n";
  const good = 'export default {\n  module: {\n    rules: [{ test: /\\.css$/i, type: "css/auto" }],\n  },\n};\n';
  const skip = rspackNoExperimentsCss.check(bad, { fileName: "styles.css" });

  assert.equal(rspackNoExperimentsCss.check(bad, config).pass, false, "experiments.css is removed in 2.x");
  assert.equal(rspackNoExperimentsCss.check(badNested, config).pass, false, "the key is found inside nested experiments");
  assert.equal(rspackNoExperimentsCss.check(good, config).pass, true, "module.rules type is the 2.x form");
  assert.match(skip.note, /skip/i);
});
