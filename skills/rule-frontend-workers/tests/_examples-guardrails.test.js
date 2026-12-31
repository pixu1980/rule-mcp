/** The shipped example JS files pass the catalog's JavaScript guardrails. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { checkExamples } from "../../../scripts/ci/example-lint/index.mjs";

test("every non-test example under the skills examples trees passes the catalog guardrails", async () => {
  const { files, failures } = await checkExamples();
  assert.ok(files.length > 0, "the example glob must match files");
  assert.deepEqual(failures, [], `example guardrail failures: ${JSON.stringify(failures)}`);
});
