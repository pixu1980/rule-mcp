/** Every relative link in docs/ must resolve - the site cannot ship dead links. */
import { strict as assert } from "node:assert";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const docs = join(root, "docs");
const LINK = /!?\[[^\]]*\]\(([^)\s]+)\)/gu;

function markdownFiles(dir) {
  const found = [];

  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);

    if (statSync(full).isDirectory()) {
      // Case-study apps moved under docs/ in WS5; their vendored trees and ADR
      // indexes are not handbook links. Skip the same private trees the docs
      // site already excludes from publication.
      if (!["node_modules", ".git", "adr", "handoff", "audits", "plans", "reviews"].includes(entry)) {
        found.push(...markdownFiles(full));
      }
    } else if (entry.endsWith(".md")) {
      found.push(full);
    }
  }

  return found;
}

function deadLinks(files) {
  const dead = [];

  for (const file of files) {
    const text = readFileSync(file, "utf8");

    for (const match of text.matchAll(LINK)) {
      const target = match[1];

      if (/^(?:https?:|mailto:|#)/u.test(target)) {
        continue;
      }

      const hash = target.indexOf("#");
      const path = hash === -1 ? target : target.slice(0, hash);

      if (path === "") {
        continue;
      }

      if (!existsSync(resolve(dirname(file), path))) {
        dead.push(`${file}: ${target}`);
      }
    }
  }

  return dead;
}

test("every relative link in docs/ resolves", () => {
  assert.deepEqual(deadLinks(markdownFiles(docs)), [], "a dead link ships a 404");
});

test("the Markdown fixture sample links resolve", () => {
  const samples = join(root, "scripts", "__tests__", "fixtures", "markdown");

  assert.deepEqual(deadLinks(markdownFiles(samples)), [], "the Markdown sample links must resolve");
});

test("README.md links the five repository governance policies and all resolve locally (OSS-08)", () => {
  const readme = readFileSync(join(root, "README.md"), "utf8");
  const requiredPolicies = ["CONTRIBUTING.md", "GOVERNANCE.md", "CODE_OF_CONDUCT.md", "MAINTAINERS.md", "SECURITY.md"];

  for (const policy of requiredPolicies) {
    assert.ok(readme.includes(`(${policy})`) || readme.includes(`"${policy}"`), `README.md must link ${policy}`);
    assert.ok(existsSync(join(root, policy)), `${policy} must exist at repository root`);
  }
});
