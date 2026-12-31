/** CSS fixture and selector strategy: the case-study stylesheet parses and uses attribute selectors only. */
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import test from "node:test";
import { JSDOM } from "jsdom";

const fixture = readFileSync(new URL("../../../rule-ui-design-system/case-studies/fixture.css", import.meta.url), "utf8");
const withoutComments = fixture.replaceAll(/\/\*[\s\S]*?\*\//gu, " ");

test("the CSS fixture parses into a stylesheet", () => {
  const dom = new JSDOM(`<style>${fixture}</style>`);
  const rules = dom.window.document.styleSheets[0].cssRules;

  assert.ok(rules.length > 0, "fixture.css produces parsed CSS rules");
  assert.ok(
    [...rules].some((rule) => rule.cssText.startsWith("@layer")),
    "the cascade layer statement parses",
  );
});

test("the fixture selectors use elements, data-part and state attributes, never classes or ids", () => {
  assert.doesNotMatch(withoutComments, /(?:^|[\s,])[.#][a-z_-]/iu, "no class or id selector");
  assert.match(fixture, /\[data-part="[^"]+"\]/u);
  assert.match(fixture, /\[data-state="[^"]+"\]/u);
  assert.match(fixture, /\[aria-[a-z-]+="[^"]+"\]/u);
  assert.match(fixture, /button\[data-demo-state="hover"\]/u);
});
