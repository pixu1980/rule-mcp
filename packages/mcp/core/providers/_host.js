/** Host wrapper: exposes only methods the injected host really provides. */

const EMPTY_RESULTS = {
  cacheGet: null,
  cachePut: false,
  eventsRecord: false,
  checkpointsLoad: null,
  checkpointSave: null,
  approvalVerify: false,
};

/**
 * Wrap an injected host. Missing methods are reported as absent capabilities, never faked.
 * @param {any} host
 */
export function wrapHost(host) {
  const safe = host && typeof host === "object" ? host : {};
  const cache = safe.cache && typeof safe.cache.get === "function" && typeof safe.cache.put === "function" ? safe.cache : null;
  const events = safe.events && typeof safe.events.record === "function" ? safe.events : null;
  const checkpoints = safe.checkpoints && typeof safe.checkpoints.load === "function" && typeof safe.checkpoints.save === "function" ? safe.checkpoints : null;
  const approval = safe.approval && typeof safe.approval.verify === "function" ? safe.approval : null;
  const capabilities = [];

  if (cache) {
    capabilities.push("cache");
  }

  if (events) {
    capabilities.push("events");
  }

  if (checkpoints) {
    capabilities.push("checkpoints");
  }

  if (approval) {
    capabilities.push("approval");
  }

  return {
    capabilities,
    cache: {
      get: cache ? (key) => cache.get(key) : () => EMPTY_RESULTS.cacheGet,
      put: cache ? (key, value) => cache.put(key, value) : () => EMPTY_RESULTS.cachePut,
    },
    events: {
      record: events ? (event) => events.record(event) : () => EMPTY_RESULTS.eventsRecord,
    },
    checkpoints: {
      load: checkpoints ? (id) => checkpoints.load(id) : () => EMPTY_RESULTS.checkpointsLoad,
      save: checkpoints ? (state) => checkpoints.save(state) : () => EMPTY_RESULTS.checkpointSave,
    },
    approval: {
      verify: approval ? (reference) => approval.verify(reference) : () => EMPTY_RESULTS.approvalVerify,
    },
  };
}
