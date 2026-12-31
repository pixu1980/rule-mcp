/** The check context exposes parsed skill metadata to rules. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { checkCode, setSkillGuardrails } from "../index.js";

test("checkCode hands the parsed skill metadata to every rule", () => {
  setSkillGuardrails(
    new Map([
      [
        "rule-platform-auth",
        {
          name: "rule-platform-auth",
          layer: "native",
          dir: "",
          inherits: [],
          guardrails: [
            {
              id: "probe-skill-metadata",
              label: "probe",
              description: "probe",
              check: (_code, context) => ({
                pass: context.metadata?.name === "rule-platform-auth" && context.metadata?.frameworks?.includes("auth") === true,
                failCount: 0,
                detail: [],
              }),
            },
          ],
        },
      ],
    ]),
  );

  const report = checkCode("rule-platform-auth", "body\n", { fileName: "sample.js" });

  assert.equal(
    report.failed.some((failure) => failure.id === "probe-skill-metadata"),
    false,
    "the probe sees metadata.name and metadata.frameworks",
  );
});
