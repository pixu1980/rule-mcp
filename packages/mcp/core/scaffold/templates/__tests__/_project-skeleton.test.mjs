/** Project-skeleton templates live beside the component lookup. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { getProjectSkeleton, listProjectSkeletons } from "../index.js";

test("the web and react project skeletons are listed with their files", () => {
  const skeletons = listProjectSkeletons();

  assert.deepEqual(skeletons.map((entry) => entry.name).sort(), ["react", "web"]);
  assert.ok(skeletons.find((entry) => entry.name === "web").files.includes("index.html"));
  assert.ok(skeletons.find((entry) => entry.name === "react").files.includes("src/main.tsx"));
});

test("getProjectSkeleton returns the moved body content and null for unknown names", () => {
  const web = getProjectSkeleton("web");
  const react = getProjectSkeleton("react");

  assert.match(web.body, /Generic frontend setup/);
  assert.match(react.body, /Required libraries/);
  assert.match(react.body, /Quality gates/);
  assert.equal(getProjectSkeleton("does-not-exist"), null);
});
