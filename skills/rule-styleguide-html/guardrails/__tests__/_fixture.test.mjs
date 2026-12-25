/** The HTML sample pages pass the boilerplate rules and HTML-validate. */
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { GUARDRAILS } from "../index.js";

const DIR = fileURLToPath(new URL("../../../../scripts/__tests__/fixtures/html/", import.meta.url));
const PAGES = ["content.html", "forms.html", "modern.html"];
const HTML_VALIDATE = "11.30.0";
const NEW_RULES = new Set(["html-boilerplate", "html-valid-nesting", "html-no-obsolete-elements", "html-img-dimensions", "html-landmarks"]);

const sharedShell = (page) => page.slice(0, page.indexOf("</head>")).replaceAll(/\s+/gu, " ").trim();

test("every sample page carries the same boilerplate and passes the five HTML rules", () => {
  const contents = PAGES.map((name) => ({ name, code: readFileSync(join(DIR, name), "utf8") }));
  const shells = contents.map((page) => sharedShell(page.code));

  for (const shell of shells) {
    assert.equal(shell, shells[0], `${PAGES.join(", ")} must carry the same boilerplate`);
  }

  for (const { name, code } of contents) {
    for (const rule of GUARDRAILS.filter((entry) => NEW_RULES.has(entry.id))) {
      const result = rule.check(code, { fileName: name });
      assert.equal(result.pass, true, `${rule.id} must pass for ${name}: ${JSON.stringify(result.detail ?? [])}`);
    }
  }
});

test("the sample pages pass html-validate", () => {
  const files = readdirSync(DIR).filter((name) => name.endsWith(".html"));
  assert.deepEqual([...files].sort(), [...PAGES].sort(), "every sample page is listed");

  const result = spawnSync("pnpm", ["dlx", `html-validate@${HTML_VALIDATE}`, "--rule=void-style:off", ...PAGES], {
    cwd: DIR,
    encoding: "utf8",
    timeout: 120_000,
  });

  assert.equal(result.status, 0, `${result.stdout ?? ""}${result.stderr ?? ""}`);
});
