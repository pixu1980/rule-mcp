import { describe, expect, it, vi } from "vitest";

import { createLatestSearch, once, pages, processWithSignal, retry, settleAll } from "./_async.js";

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

describe("async examples", () => {
  it("deduplicates concurrent identical work and releases the key", async () => {
    const gate = deferred();
    const fn = vi.fn(async () => {
      await gate.promise;
      return "loaded";
    });
    const first = once("users", fn);
    const second = once("users", fn);

    await Promise.resolve();
    expect(fn).toHaveBeenCalledTimes(1);
    gate.resolve();
    expect(await first).toBe("loaded");
    expect(await second).toBe("loaded");
    expect(await once("users", async () => "next")).toBe("next");
  });

  it("retries a transient failure and resolves when the retry succeeds", async () => {
    let calls = 0;
    const wait = vi.fn(async () => {});
    const fn = async () => {
      calls += 1;

      if (calls === 1) {
        throw new Error("temporary");
      }

      return "ok";
    };

    await expect(retry(fn, { attempts: 3, delay: 50, wait })).resolves.toBe("ok");
    expect(calls).toBe(2);
    expect(wait).toHaveBeenCalledTimes(1);
  });

  it("ignores a stale response that arrives after the newest one", async () => {
    const first = deferred();
    const second = deferred();
    const search = createLatestSearch((query) => (query === "j" ? first.promise : second.promise));
    const older = search("j");
    const newer = search("jav");

    second.resolve(["java"]);
    await expect(newer).resolves.toEqual(["java"]);
    first.resolve(["javascript"]);
    await expect(older).resolves.toEqual(["java"]);
  });

  it("collects settled results without failing the batch", async () => {
    const result = await settleAll([Promise.resolve(1), Promise.reject(new Error("no")), Promise.resolve(3)]);

    expect(result.ok).toEqual([1, 3]);
    expect(result.failed).toHaveLength(1);
  });

  it("streams pages lazily and stops at the end", async () => {
    const loadPage = vi.fn(async (url) => (url === "p1" ? { data: ["a"], nextPage: "p2" } : { data: ["b"], nextPage: null }));
    const seen = [];

    for await (const page of pages(loadPage, "p1")) {
      seen.push(page);
    }

    expect(seen).toEqual([["a"], ["b"]]);
    expect(loadPage).toHaveBeenCalledTimes(2);
  });

  it("stops an async loop when its AbortSignal is aborted", async () => {
    const controller = new AbortController();
    const handle = vi.fn(async (value) => {
      if (value === 1) {
        controller.abort(new Error("stop"));
      }

      return value * 2;
    });

    await expect(processWithSignal([1, 2], controller.signal, handle)).rejects.toThrow("stop");
    expect(handle).toHaveBeenCalledTimes(1);
  });
});
