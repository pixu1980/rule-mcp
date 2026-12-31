/** Optional intelligence provider barrel: trust, negotiation, registry and lazy lifecycle. */
export { CONTRACT_VERSION, validateManifest } from "./_manifest.js";
export { resolveEntrypoint } from "./_trust.js";
export { HOST_MAJOR, negotiateCapabilities, negotiateHost } from "./_negotiate.js";
export { wrapHost } from "./_host.js";
export { createLazyProvider } from "./_lazy.js";
export { createProviderRegistry } from "./_registry.js";
