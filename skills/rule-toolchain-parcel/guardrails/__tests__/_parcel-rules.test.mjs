/** Unit fixtures for the two Parcel guardrails: each rejects its violation and passes the safe shape. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { GUARDRAIL_HELPERS } from "@mcp/core/guardrails/_helpers.js";

import { parcelEnvAllowlist } from "../_env-allowlist.js";
import { parcelNoClientSecretEnv } from "../_no-client-secret-env.js";

const manifest = (body) => JSON.stringify(body);
const check = (code, context = {}) => parcelEnvAllowlist.check(code, { helpers: GUARDRAIL_HELPERS, ...context });

test("parcel-env-allowlist rejects a Parcel manifest with no allowlist and passes the allowlist or false", () => {
  const bad = manifest({ devDependencies: { parcel: "2.16.4" } });
  const goodList = manifest({
    devDependencies: { parcel: "2.16.4" },
    "@parcel/transformer-js": { inlineEnvironment: ["SENTRY_*"] },
  });
  const goodOff = manifest({
    devDependencies: { parcel: "2.16.4" },
    "@parcel/transformer-js": { inlineEnvironment: false },
  });
  const other = manifest({ dependencies: { react: "19.0.0" } });
  const config = { fileName: "package.json" };

  assert.equal(check(bad, config).pass, false, "no allowlist leaves every read public");
  assert.equal(check(goodList, config).pass, true, "a glob allowlist controls the names");
  assert.equal(check(goodOff, config).pass, true, "false disables inlining");
  assert.match(check(other, config).note, /skip/i);
  assert.match(check("export const x = 1;\n", config).note, /skip/i);
  assert.equal(
    check(manifest({ devDependencies: { parcel: "2.16.4" }, "@parcel/transformer-js": { inlineEnvironment: [] } }), config).pass,
    false,
    "an empty list is not an allowlist",
  );
});

test("parcel-no-client-secret-env rejects secret-looking names and passes public reads", () => {
  const bad = "const key = process.env.STRIPE_SECRET_KEY;\n";
  const bracket = 'const token = process.env["ACCESS_TOKEN"];\n';
  const destructured = "const { API_KEY, APP_NAME } = process.env;\n";
  const good = "const url = process.env.PUBLIC_API_URL;\nconst dsn = process.env.SENTRY_DSN;\n";

  assert.equal(parcelNoClientSecretEnv.check(bad).pass, false, "a secret name in client code is public");
  assert.equal(parcelNoClientSecretEnv.check(bad).failCount, 1);
  assert.equal(parcelNoClientSecretEnv.check(bracket).pass, false, "bracket access reads the same variable");
  assert.equal(parcelNoClientSecretEnv.check(destructured).pass, false, "destructuring hides nothing");
  assert.match(parcelNoClientSecretEnv.check(destructured).detail.join(" "), /API_KEY/);
  assert.equal(parcelNoClientSecretEnv.check(good).pass, true, "public names stay allowed");
});
