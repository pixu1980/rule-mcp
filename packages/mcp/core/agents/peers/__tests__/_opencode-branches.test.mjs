/** OpenCode adapter branches: no default URL, a surfaced permission request, service Basic auth. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { createOpencodeAdapter } from "../_opencode.js";
import { createOpencodeApi } from "../_opencode-api.js";
import { fakeRuntime } from "./_opencode.fixture.mjs";

test("the adapter refuses to guess a server URL, because no default exists", () => {
  assert.throws(() => createOpencodeAdapter({}), /server URL/u);
});

test("a permission request is surfaced, and the adapter never answers it", async () => {
  const runtime = await fakeRuntime();
  const adapter = createOpencodeAdapter({ baseUrl: runtime.baseUrl });

  try {
    const answer = await adapter.permission({ sessionId: "ses_parent" }).run();

    assert.equal(answer.status, 200);
    assert.equal(answer.data.data[0].id, "per_1", "the request reaches a caller who can show it");
    assert.deepEqual(runtime.state.posts, [], "surfacing a request is a read; no reply is posted on the owner's behalf");
  } finally {
    await runtime.close();
  }
});

test("a service password becomes Basic auth on every call", async () => {
  const calls = [];
  const passwordValue = "test-service-credential";
  const api = createOpencodeApi({
    baseUrl: "http://127.0.0.1:1",
    password: passwordValue,
    fetch: async (_url, options) => {
      calls.push(options);

      return { status: 200, ok: true, json: async () => ({}) };
    },
  });

  await api.sessions();

  assert.equal(calls[0].headers.authorization, `Basic ${Buffer.from(`opencode:${passwordValue}`).toString("base64")}`, "the service password authenticates the call");
});
