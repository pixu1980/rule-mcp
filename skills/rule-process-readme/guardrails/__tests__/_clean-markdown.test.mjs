import { strict as assert } from "node:assert";
import { test } from "node:test";

import { cleanMarkdown } from "../_readme-doc.js";

test("cleanMarkdown removes nested or reconstructed HTML comment openers", () => {
  assert.equal(cleanMarkdown("<!<!-- -->--text"), "text");
  assert.doesNotMatch(cleanMarkdown("<!--<!-- inner --> --> visible"), /<!--/u);
});
