/** Unit fixtures for vite-no-public-secret: no secret carries the VITE_ prefix. */
import { strict as assert } from "node:assert";
import test from "node:test";

import { viteNoPublicSecret } from "../_no-public-secret.js";

test("vite-no-public-secret rejects secret VITE_ names in env files and client code", () => {
  const envBad = "VITE_API_SECRET=hidden\n";
  const codeBad = "const key = import.meta.env.VITE_STRIPE_API_KEY;\n";
  const envGood = "VITE_API_BASE_URL=http://localhost:3000\n";
  const skip = viteNoPublicSecret.check(envBad, { fileName: "README.md" });

  assert.equal(viteNoPublicSecret.check(envBad, { fileName: ".env" }).pass, false, "a VITE_ secret is public");
  assert.equal(viteNoPublicSecret.check(codeBad, { fileName: "src/config.ts" }).pass, false, "client code exposes it");
  assert.match(viteNoPublicSecret.check(codeBad, { fileName: "src/config.ts" }).detail.join(" "), /VITE_STRIPE_API_KEY/);
  assert.equal(viteNoPublicSecret.check(envGood, { fileName: ".env" }).pass, true, "a public URL is allowed");
  assert.match(skip.note, /skip/i);
});
