/** The pseudo-locale script output renders clean and a hardcoded or clipped page fails. */
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const SCRIPT = fileURLToPath(new URL("../../ci/pseudo-locale/index.mjs", import.meta.url));
const DIR = fileURLToPath(new URL("../fixtures/i18n/pseudo/", import.meta.url));

function pseudoMessages() {
  const result = spawnSync(process.execPath, [SCRIPT, join(DIR, "messages.en.json")], { encoding: "utf8" });

  assert.equal(result.status, 0, result.stderr);

  return JSON.parse(result.stdout);
}

function lookup(messages, path) {
  let value = messages;

  for (const key of path.split(".")) {
    value = value?.[key];
  }

  return value;
}

function render(template, messages) {
  return template.replaceAll(/\{\{([\w.]+)\}\}/gu, (placeholder, key) => {
    const value = lookup(messages, key);

    assert.equal(typeof value, "string", `missing pseudo message for ${key}`);

    return value;
  });
}

function renderProblems(markup) {
  const text = markup.replaceAll(/<script\b[^>]*>[\s\S]*?<\/script>/giu, " ").replaceAll(/<style\b[^>]*>[\s\S]*?<\/style>/giu, " ");
  const problems = [];

  for (const match of text.matchAll(/>([^<>]+)</gu)) {
    const value = match[1].trim();

    if (/[A-Za-z]{2,}/u.test(value) && !/^\[[\s\S]*\]$/u.test(value)) {
      problems.push(`hardcoded text: ${value}`);
    }
  }

  for (const match of text.matchAll(/<([a-z][\w-]*)\b[^>]*data-max-length="(\d+)"[^>]*>([\s\S]*?)<\/\1>/giu)) {
    const tag = match[1];
    const max = match[2];
    const content = match[3];
    const visible = content.replaceAll(/<[^>]*>/gu, "").trim();

    if (visible.length > Number(max)) {
      problems.push(`truncated ${tag}: ${visible.length} > ${max}`);
    }
  }

  return problems;
}

test("the pseudo-locale fixture renders clean with the script output", () => {
  const messages = pseudoMessages();
  const template = readFileSync(join(DIR, "page.html"), "utf8");
  const rendered = render(template, messages);

  assert.deepEqual(renderProblems(rendered), []);
  assert.match(rendered, /data-part="checkout"[^>]*>\[/u, "button text is pseudo-localized");
  assert.match(rendered, /\{count\}/u, "the placeholder survives in the rendered page");
});

test("the render check fails on a hardcoded string or a truncation", () => {
  const messages = pseudoMessages();
  const template = readFileSync(join(DIR, "page.html"), "utf8");
  const hardcoded = render(template.replace("<main>", "<main><p>Hardcoded copy</p>"), messages);
  const clipped = render(template.replace('data-max-length="80"', 'data-max-length="8"'), messages);

  assert.match(renderProblems(hardcoded).join(" "), /hardcoded text/u);
  assert.match(renderProblems(clipped).join(" "), /truncated button/u);
});
