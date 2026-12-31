/** Optional intelligence provider lifecycle: lazy init, failures, registry handles and dispose. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { createLazyProvider, createProviderRegistry, wrapHost } from "../index.js";

/** A manifest that satisfies the provider schema. */
function manifest(overrides = {}) {
  return {
    schemaVersion: "1.0.0",
    id: "design-intelligence",
    version: "0.0.0",
    contractVersion: "1.0.0",
    capabilities: ["knowledge", "context"],
    entrypoint: "proposed:adapter-rule-mcp",
    requires: { hostApi: "audit-required" },
    ...overrides,
  };
}

/** A provider double tracking its lifecycle. */
function provider(calls) {
  return {
    initialize: async () => {
      calls.initialize += 1;

      return { status: "ready" };
    },
    resolve: async (request) => ({ status: "ok", request }),
    retrieve: async (query) => ({ status: "ok", results: [query] }),
    dispose: async () => {
      calls.dispose += 1;

      return { status: "disposed" };
    },
  };
}

test("provider failures return the shared error envelope without throwing", async () => {
  const failing = {
    initialize: async () => ({ status: "ready" }),
    resolve: async () => {
      throw Object.assign(new Error("boom"), { code: "CONFLICT" });
    },
  };
  const entry = createLazyProvider(manifest(), failing, wrapHost({}));
  const result = await entry.resolve({});

  assert.equal(result.status, "error");
  assert.equal(result.code, "CONFLICT");
  const broken = createLazyProvider(
    manifest(),
    {
      initialize: async () => {
        throw new Error("init down");
      },
    },
    wrapHost({}),
  );
  const unavailable = await broken.resolve({});

  assert.equal(unavailable.status, "error");
  assert.equal(unavailable.code, "CAPABILITY_UNAVAILABLE");
  assert.equal(await broken.resolve({}).then((value) => value.code), "CAPABILITY_UNAVAILABLE");
});

test("registry.get returns one lazy provider instance across repeated lookups", async () => {
  const calls = { initialize: 0, dispose: 0 };
  let factories = 0;
  const registry = createProviderRegistry({ allowlist: ["proposed:adapter-rule-mcp"], host: { contractVersion: "1.0.0" } });
  assert.equal(
    registry.register(manifest(), () => {
      factories += 1;
      return provider(calls);
    }).ok,
    true,
  );
  const first = registry.get("design-intelligence");
  const second = registry.get("design-intelligence");

  assert.equal(first, second, "the handle is shared");
  await first.resolve({ task: "one" });
  await second.resolve({ task: "two" });
  assert.equal(factories, 1, "the factory runs once");
  assert.equal(calls.initialize, 1, "initialization runs once");
  await first.dispose();
  assert.equal(calls.dispose, 1);
  await second.resolve({ task: "three" });
  assert.equal(factories, 2, "dispose resets the instance for the next use");
  assert.equal(calls.initialize, 2);
});

test("a lazy provider resets after dispose and returns an envelope when dispose fails", async () => {
  let fail = true;
  let disposed = 0;
  const recovering = {
    initialize: async () => {
      if (fail) {
        throw new Error("not ready");
      }
    },
    resolve: async () => ({ status: "ok" }),
    dispose: async () => {
      disposed += 1;
      return { status: "disposed" };
    },
  };
  const wrapper = createLazyProvider(manifest(), recovering, wrapHost({}));
  assert.equal((await wrapper.resolve({})).code, "CAPABILITY_UNAVAILABLE");
  fail = false;
  await wrapper.dispose();
  assert.equal(disposed, 1);
  assert.equal((await wrapper.resolve({})).status, "ok", "dispose resets the failed state");

  const failingDispose = createLazyProvider(
    manifest(),
    {
      initialize: async () => ({ status: "ready" }),
      dispose: async () => {
        throw Object.assign(new Error("dispose failed"), { code: "DISPOSE_FAILED" });
      },
    },
    wrapHost({}),
  );
  const result = await failingDispose.dispose();
  assert.equal(result.status, "error");
  assert.equal(result.code, "DISPOSE_FAILED");
});
