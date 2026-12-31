/** Optional intelligence provider registry: manifest, trust, negotiation and lazy lifecycle. */
import { strict as assert } from "node:assert";
import { test } from "node:test";

import { CONTRACT_VERSION, createProviderRegistry, createLazyProvider, negotiateCapabilities, negotiateHost, resolveEntrypoint, validateManifest, wrapHost } from "../index.js";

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

test("manifest validation accepts a complete manifest and rejects drift", () => {
  assert.equal(CONTRACT_VERSION, "1.0.0");
  assert.deepEqual(validateManifest(manifest()), { ok: true, errors: [] });
  const missing = validateManifest({ id: "x" });

  assert.equal(missing.ok, false);
  assert.ok(missing.errors.some((error) => error.includes("schemaVersion")));
  const extra = validateManifest({ ...manifest(), module: "./evil.js" });

  assert.equal(extra.ok, false);
  assert.ok(extra.errors.some((error) => error.includes("module")));
  assert.equal(validateManifest(manifest({ schemaVersion: "2.0.0" })).ok, false);
  assert.equal(validateManifest(manifest({ capabilities: "knowledge" })).ok, false);
  assert.equal(validateManifest(null).ok, false);
});

test("entrypoints resolve only through the explicit allowlist", () => {
  const allowlist = ["proposed:adapter-rule-mcp", "@dil-local/adapter-rule-mcp"];

  assert.equal(resolveEntrypoint("proposed:adapter-rule-mcp", allowlist).ok, true);
  const denied = resolveEntrypoint("../../evil.js", allowlist);

  assert.equal(denied.ok, false);
  assert.equal(denied.code, "CAPABILITY_UNAVAILABLE");
  assert.equal(resolveEntrypoint("file:///tmp/evil.js", allowlist).ok, false);
  assert.equal(resolveEntrypoint("/abs/path.js", allowlist).ok, false);
  assert.equal(resolveEntrypoint("@other/pkg", allowlist).ok, false);
  assert.equal(resolveEntrypoint("", allowlist).ok, false);
});

test("host negotiation requires major version 1 and intersects capabilities", () => {
  assert.equal(negotiateHost({ contractVersion: "1.4.0" }).compatible, true);
  const incompatible = negotiateHost({ contractVersion: "2.0.0" });

  assert.equal(incompatible.compatible, false);
  assert.equal(incompatible.code, "UNSUPPORTED_VERSION");
  assert.equal(negotiateHost(null).compatible, false);
  assert.deepEqual(negotiateCapabilities(["knowledge", "context", "workflow"], ["knowledge", "cache"]), {
    supported: ["knowledge"],
    unavailable: ["context", "workflow"],
  });
  assert.deepEqual(negotiateCapabilities(["knowledge", "knowledge"], []), { supported: [], unavailable: ["knowledge"] });
});

test("host wrapper exposes only present methods and reports the rest", () => {
  const host = {
    cache: { get: async () => 1, put: async () => true },
    events: { record: async () => true },
  };
  const wrapped = wrapHost(host);

  assert.equal(wrapped.capabilities.includes("cache"), true);
  assert.equal(wrapped.capabilities.includes("events"), true);
  assert.equal(wrapped.capabilities.includes("checkpoints"), false);
  assert.equal(wrapped.capabilities.includes("approval"), false);
  assert.equal(wrapped.checkpoints.save({}), null);
  assert.equal(wrapped.approval.verify("ref"), false);
});

test("registry registers lazily and initializes on first use only", async () => {
  const calls = { initialize: 0, dispose: 0 };
  const registry = createProviderRegistry({
    allowlist: ["proposed:adapter-rule-mcp"],
    host: { contractVersion: "1.0.0", cache: { get: async () => null, put: async () => true }, events: { record: async () => true } },
  });
  const registered = registry.register(manifest(), () => provider(calls));

  assert.equal(registered.ok, true);
  assert.equal(calls.initialize, 0);
  const entry = registry.get("design-intelligence");

  assert.ok(entry);
  assert.equal(entry.manifest.id, "design-intelligence");
  const resolved = await entry.resolve({ task: "dashboard" });

  assert.equal(resolved.status, "ok");
  assert.equal(calls.initialize, 1);
  await entry.resolve({ task: "second" });
  assert.equal(calls.initialize, 1);
  assert.equal(registry.list().length, 1);
  await entry.dispose();
  assert.equal(calls.dispose, 1);
});

test("unregistered providers leave the host untouched and invalid registration reports why", () => {
  const registry = createProviderRegistry({ allowlist: [], host: { contractVersion: "1.0.0" } });

  assert.equal(registry.get("missing"), null);
  const denied = registry.register(manifest(), () => provider({ initialize: 0, dispose: 0 }));

  assert.equal(denied.ok, false);
  assert.equal(denied.code, "CAPABILITY_UNAVAILABLE");
  const badHost = createProviderRegistry({ allowlist: ["proposed:adapter-rule-mcp"], host: { contractVersion: "2.0.0" } });
  const deniedVersion = badHost.register(manifest(), () => provider({ initialize: 0, dispose: 0 }));

  assert.equal(deniedVersion.ok, false);
  assert.equal(deniedVersion.code, "UNSUPPORTED_VERSION");
});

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
