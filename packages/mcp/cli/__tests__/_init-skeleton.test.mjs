/** initProject reports the matching project-skeleton template without writing it. */
import { strict as assert } from "node:assert";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

process.env.HOME = mkdtempSync(join(tmpdir(), "rule-init-skeleton-home-"));
process.env.USERPROFILE = process.env.HOME;

const { initProject, renderInit } = await import("../index.js");

test("a plain project gets the web skeleton and a React project the react skeleton", () => {
  const plain = mkdtempSync(join(tmpdir(), "rule-init-plain-"));
  const react = mkdtempSync(join(tmpdir(), "rule-init-react-"));
  writeFileSync(join(react, "package.json"), JSON.stringify({ name: "app", dependencies: { react: "^19.0.0", "react-dom": "^19.0.0" } }));

  try {
    const webResult = initProject({ projectDir: plain, tokensave: false, gitGovernance: false });
    const reactResult = initProject({ projectDir: react, tokensave: false, gitGovernance: false });

    assert.equal(webResult.skeleton.name, "web");
    assert.equal(reactResult.skeleton.name, "react");
    assert.match(renderInit(webResult), /^Skeleton:\s+web project template/mu);
    assert.match(renderInit(reactResult), /^Skeleton:\s+react project template/mu);
  } finally {
    rmSync(plain, { recursive: true, force: true });
    rmSync(react, { recursive: true, force: true });
  }
});
