/** Red suite for md-relative-links: internal links use relative paths. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { mdRelativeLinks } from "../_relative-links.js";

const check = (code, fileName = "doc.md") => mdRelativeLinks.check(code, { fileName });

test("md-relative-links passes relative links, anchors and external URLs", () => {
  assert.equal(check("Read [the release guide](./08-release.md#cut).\n").pass, true);
  assert.equal(check("[MCP](https://modelcontextprotocol.io).\n").pass, true);
  assert.equal(check("```md\n[guide](https://github.com/pixu1980/rule-mcp/blob/main/docs/08-release.md)\n```\n").pass, true);
  assert.match(check("[x](https://github.com/a/b/blob/main/x.md)", "notes.mdx").note, /skip/i);
});

test("md-relative-links rejects absolute repository file URLs", () => {
  for (const url of [
    "https://github.com/pixu1980/rule-mcp/blob/main/docs/08-release.md",
    "https://gitlab.com/team/project/-/blob/main/docs/guide.md",
    "https://raw.githubusercontent.com/pixu1980/rule-mcp/main/docs/guide.md",
  ]) {
    const result = check(`See [guide](${url}).\n`);

    assert.equal(result.pass, false, url);
    assert.match(result.detail.join(" "), /github|gitlab|raw|absolute|relative/iu);
    assert.match(result.suggestion, /relative|repository/iu);
  }
});
