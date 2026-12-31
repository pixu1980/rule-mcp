/** Lazy provider lifecycle: initialize on first call, fail closed, never throw to callers. */

/** @param {string} code @param {string} message */
function errorEnvelope(code, message) {
  return { status: "error", code, message };
}

/**
 * Wrap one provider instance. The provider is initialized once on first use.
 * @param {any} manifest @param {any} provider @param {any} host
 */
export function createLazyProvider(manifest, provider, host) {
  let initialized = false;
  let broken = false;

  const ensureReady = async () => {
    if (broken) {
      return errorEnvelope("CAPABILITY_UNAVAILABLE", "Provider is unavailable after a failed initialization.");
    }

    if (initialized) {
      return null;
    }

    try {
      if (provider && typeof provider.initialize === "function") {
        await provider.initialize(host);
      }

      initialized = true;
    } catch {
      broken = true;
    }

    if (broken) {
      return errorEnvelope("CAPABILITY_UNAVAILABLE", "Provider is unavailable after a failed initialization.");
    }

    return null;
  };

  const call = async (method, args) => {
    const failure = await ensureReady();

    if (failure) {
      return failure;
    }

    if (!provider || typeof provider[method] !== "function") {
      return errorEnvelope("CAPABILITY_UNAVAILABLE", `Provider does not implement ${method}.`);
    }

    try {
      return await provider[method](...args);
    } catch (error) {
      const code = error && typeof error.code === "string" ? error.code : "CAPABILITY_UNAVAILABLE";

      return errorEnvelope(code, error instanceof Error ? error.message : "Provider call failed.");
    }
  };

  return {
    manifest,
    host,
    resolve: (request) => call("resolve", [request]),
    retrieve: (query) => call("retrieve", [query]),
    checkpoint: (state) => call("checkpoint", [state]),
    async dispose() {
      initialized = false;
      broken = false;

      if (provider && typeof provider.dispose === "function") {
        try {
          return await provider.dispose();
        } catch (error) {
          const code = error && typeof error.code === "string" ? error.code : "CAPABILITY_UNAVAILABLE";

          return errorEnvelope(code, error instanceof Error ? error.message : "Provider dispose failed.");
        }
      }

      return { status: "disposed" };
    },
  };
}
