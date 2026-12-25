/** Async patterns used by the JavaScript skill's Vitest fixture. */

const pending = new Map();

/** Deduplicate concurrent identical work until it settles. */
export function once(key, fn, inFlight = pending) {
  if (!inFlight.has(key)) {
    const promise = Promise.resolve()
      .then(fn)
      .finally(() => inFlight.delete(key));

    inFlight.set(key, promise);
  }

  return inFlight.get(key);
}

/** Retry a failure only while attempts remain, optionally waiting between tries. */
export async function retry(fn, { attempts = 3, delay = 0, wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) } = {}) {
  let lastError;

  for (let index = 0; index < attempts; index += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (index >= attempts - 1) {
        throw error;
      }

      if (delay > 0) {
        await wait(delay * 2 ** index);
      }
    }
  }

  throw lastError;
}

/** Keep only the newest response and ignore a stale one that lands later. */
export function createLatestSearch(fetchResult) {
  let latest = 0;
  let current;

  return async (query) => {
    const request = ++latest;
    const result = await fetchResult(query);

    if (request !== latest) {
      return current;
    }

    current = result;

    return result;
  };
}

/** Collect fulfilled values and rejected reasons without failing early. */
export async function settleAll(tasks) {
  const settled = await Promise.allSettled(tasks);

  return {
    ok: settled.filter((entry) => entry.status === "fulfilled").map((entry) => entry.value),
    failed: settled.filter((entry) => entry.status === "rejected").map((entry) => entry.reason),
  };
}

/** Stream pages lazily and stop when the next pointer is absent. */
export async function* pages(loadPage, firstUrl) {
  let next = firstUrl;

  while (next) {
    const page = await loadPage(next);

    yield page.data;
    next = page.nextPage;
  }
}

/** Stop a loop when its AbortSignal fires. */
export async function processWithSignal(values, signal, handle) {
  const results = [];

  for (const value of values) {
    if (signal?.aborted) {
      throw signal.reason ?? new Error("aborted");
    }

    results.push(await handle(value));
  }

  return results;
}
