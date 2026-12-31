/** Unit fixtures for ui-no-remote-font: remote fonts need explicit approval. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { uiNoRemoteFont } from "../_no-remote-font.js";

const bad = '@import url("https://fonts.googleapis.com/css2?family=Inter");\n';
const badFace = '@font-face {\n  font-family: Display;\n  src: url("https://cdn.example.test/display.woff2") format("woff2");\n}\n';
const good = '@font-face {\n  font-family: Display;\n  src: url("./fonts/display.woff2") format("woff2");\n}\n';
const allowed = `/* rule-mcp-allow: ui-no-remote-font -- approved brand font CDN */\n${bad}`;

test("ui-no-remote-font rejects remote font hosts and remote @font-face URLs and passes local files", () => {
  assert.equal(uiNoRemoteFont.check(bad, { fileName: "src/base.css" }).pass, false);
  assert.equal(uiNoRemoteFont.check(badFace, { fileName: "src/base.css" }).pass, false);
  assert.equal(uiNoRemoteFont.check(good, { fileName: "src/base.css" }).pass, true);
  assert.equal(uiNoRemoteFont.check(allowed, { fileName: "src/base.css" }).pass, true);
  assert.match(uiNoRemoteFont.check(bad, { fileName: "docs/base.css" }).note, /skip/i);
});
