/** Provider registry: allowlist, manifest check, host negotiation and lazy entries. */
import { createLazyProvider } from "./_lazy.js";
import { validateManifest } from "./_manifest.js";
import { negotiateHost } from "./_negotiate.js";
import { resolveEntrypoint } from "./_trust.js";
import { wrapHost } from "./_host.js";

/**
 * Create an empty registry bound to one injected host.
 * @param {{allowlist?: string[], host?: any}} [options]
 */
export function createProviderRegistry(options = {}) {
  const allowlist = Array.isArray(options.allowlist) ? options.allowlist : [];
  const host = wrapHost(options.host);
  const hostCheck = negotiateHost(options.host);
  const entries = new Map();
  const handles = new Map();

  return {
    register(manifest, factory) {
      const providerContract = negotiateHost({ contractVersion: manifest?.contractVersion });

      if (!providerContract.compatible) {
        return { ...providerContract, ok: false };
      }

      const valid = validateManifest(manifest);

      if (!valid.ok) {
        return { ok: false, code: "INVALID_INPUT", errors: valid.errors };
      }

      const trusted = resolveEntrypoint(manifest.entrypoint, allowlist);

      if (!trusted.ok) {
        return trusted;
      }

      if (!hostCheck.compatible) {
        return { ...hostCheck, ok: false };
      }

      if (entries.has(manifest.id)) {
        return { ok: false, code: "CONFLICT", message: `Provider ${manifest.id} is already registered.` };
      }

      if (typeof factory !== "function") {
        return { ok: false, code: "INVALID_INPUT", message: "Provider factory must be a function." };
      }

      entries.set(manifest.id, { manifest, factory });

      return { ok: true, id: manifest.id };
    },

    get(id) {
      const entry = entries.get(id);

      if (!entry) {
        return null;
      }

      const existing = handles.get(id);

      if (existing) {
        return existing;
      }

      let instance = null;
      const handle = {
        manifest: entry.manifest,
        host,
        resolve: (request) => {
          instance = instance ?? createLazyProvider(entry.manifest, entry.factory(), host);

          return instance.resolve(request);
        },
        retrieve: (query) => {
          instance = instance ?? createLazyProvider(entry.manifest, entry.factory(), host);

          return instance.retrieve(query);
        },
        checkpoint: (state) => {
          instance = instance ?? createLazyProvider(entry.manifest, entry.factory(), host);

          return instance.checkpoint(state);
        },
        dispose: async () => {
          const result = instance ? await instance.dispose() : { status: "disposed" };

          instance = null;

          return result;
        },
      };

      handles.set(id, handle);

      return handle;
    },

    list() {
      return [...entries.values()].map((entry) => entry.manifest);
    },
  };
}
