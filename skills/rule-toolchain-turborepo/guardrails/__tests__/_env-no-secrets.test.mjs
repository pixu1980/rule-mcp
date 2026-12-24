/** Unit fixtures for turbo-env-no-secrets: secret-looking names stay out of env and globalEnv. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { turboEnvNoSecrets } from "../_env-no-secrets.js";

const config = { fileName: "turbo.json" };

test("turbo-env-no-secrets rejects secret-looking names and passes public ones", () => {
  const badGlobal = '{\n  "globalEnv": ["GITHUB_TOKEN"]\n}\n';
  const badTask = '{\n  "tasks": {\n    "build": { "env": ["DATABASE_PASSWORD"] }\n  }\n}\n';
  const good = '{\n  "globalEnv": ["NODE_ENV"],\n  "tasks": {\n    "build": { "env": ["PUBLIC_API_*"] }\n  }\n}\n';

  assert.equal(turboEnvNoSecrets.check(badGlobal, config).pass, false, "a token in globalEnv is hashed as an input");
  assert.equal(turboEnvNoSecrets.check(badTask, config).pass, false, "a password in env is hashed as an input");
  assert.equal(turboEnvNoSecrets.check(good, config).pass, true, "public variables may enter the hash");
});
