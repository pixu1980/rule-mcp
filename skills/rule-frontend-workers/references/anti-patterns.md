# Anti-patterns, wrong tool and review checklist

Served reference for rule-frontend-workers.

Work that must touch the DOM cannot move. Break it into chunks and yield instead.
A task over **50 ms** is a long task; everything past 50 ms is blocking time.

```js
/**
 * Run a job queue without blocking input for more than `budget` ms.
 * @param {Array<() => void>} jobs
 * @param {number} [budget=50]
 * @returns {Promise<void>}
 */
async function runJobs(jobs, budget = 50) {
  let lastYield = performance.now();

  for (const job of jobs) {
    job();
    if (performance.now() - lastYield > budget) {
      await yieldToMain();
      lastYield = performance.now();
    }
  }
}

/**
 * Yield to the main thread, preferring prioritized continuation.
 * @returns {Promise<void>}
 */
function yieldToMain() {
  if (globalThis.scheduler?.yield) {
    return scheduler.yield();
  }

  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}
```

Ranking, best first:

1. **`scheduler.yield()`** - resumes _before_ other queued tasks, so the work
   still finishes promptly. Chrome/Edge 129+, Firefox 142+. Not in Safari.
2. **`scheduler.postTask()`** with `priority: "user-blocking" | "user-visible" |
"background"`, a `TaskController` for reprioritization and abort, and a
   promise result. Same support gap: no Safari.
3. **`setTimeout(fn, 0)`** - the universal fallback. Queues at the back, and
   after five nested timeouts browsers clamp to a 5 ms minimum.
4. **`requestIdleCallback()`** - only for genuinely discardable work
   (prefetch, logging, warm-up). Never for anything the user is waiting on.

Do not use `isInputPending()` as a yield gate: it can report `false` while input
is pending, and yielding also matters for rendering, not just input.

| Anti-pattern                                         | Why it fails                                                     |
| ---------------------------------------------------- | ---------------------------------------------------------------- |
| `new Worker()` per request                           | Startup and compile cost exceed the work                         |
| Moving `fetch` into a worker "for parallelism"       | Network already waits off-thread; only the parsing moves         |
| Passing a class instance and expecting methods       | Structured clone keeps data, drops prototypes                    |
| `JSON.parse(JSON.stringify(x))` before `postMessage` | Doubles the copy; `postMessage` already clones                   |
| Sending a 40 MB array as a plain array               | Use a typed array and transfer the buffer                        |
| Reading a buffer after transferring it               | It is detached; `byteLength === 0`                               |
| A worker per component instance                      | Memory blow-up; pool instead                                     |
| `Atomics.wait()` on the main thread                  | Throws by design - use `Atomics.waitAsync()`                     |
| Bumping the pool to `hardwareConcurrency * 2`        | Oversubscription; there is no I/O to hide                        |
| Shipping a worker without a `terminate()` path       | Leaks across route changes                                       |
| `postMessage({ fn: fn.toString() })` to send logic   | The closure is gone; captured values are undefined in the worker |
| A task that reads `localStorage`                     | Not available in workers - pass the value in, or use `IndexedDB` |
| Offloading a task under ~10 ms                       | Message hop plus clone costs more than the task                  |
| Building the worker from a `blob:` URL by default    | Inherits the page CSP, breaks source maps and bundler chunking   |
| Measuring with `console.time` on a fast laptop       | Field INP is the only verdict                                    |

Analytics and tag managers are often the largest main-thread cost, and you cannot
rewrite them. Options, in order of preference:

1. Remove or defer the script. Measure what it actually earns first.
2. Move tagging server-side (server-side GTM, edge tag managers such as
   Cloudflare Zaraz) so the browser makes one request instead of twenty.
3. `Partytown` proxies third-party scripts into a worker via synchronous
   service-worker interception. Still beta; it breaks on scripts that inject
   many DOM nodes, and it adds its own moving parts. Treat as a last resort and
   verify the tags still fire.

```
┌────────────────────────────────────────────────────────────────┐
│  Waiting (network, IDB)      -> async/await, no worker         │
│  Computing + needs DOM       -> chunk + scheduler.yield()      │
│  Computing, no DOM           -> worker pool                    │
│  Canvas / WebGL              -> OffscreenCanvas in a worker    │
│  Shared across tabs          -> SharedWorker / BroadcastChannel│
│  Third-party tags            -> server-side, else Partytown    │
│                                                                │
│  Create:   new Worker(new URL("./w.js", import.meta.url),      │
│                       { type: "module" })                      │
│  Pool:     min(cap, hardwareConcurrency - 1)                   │
│  Envelope: { id, task, payload } / { id, ok, result|error }    │
│  Big data: transfer ArrayBuffer, never copy                    │
│  Shared:   SharedArrayBuffer + COOP/COEP + crossOriginIsolated │
│  Budget:   task < 50ms, INP < 200ms, blockingDuration < 50ms   │
│  Verify:   long-animation-frame + web-vitals in the field      │
└────────────────────────────────────────────────────────────────┘
```

## Checklist

- [ ] Profiled first; the bottleneck is CPU, not network
- [ ] Task module is a pure function, unit-testable without a worker
- [ ] Module worker created with `new URL(..., import.meta.url)`
- [ ] Pool reused, size capped, `dispose()` wired to teardown
- [ ] Envelope carries an `id`; errors reject the matching promise
- [ ] `onerror` and `onmessageerror` both handled
- [ ] Binary payloads transferred, not cloned
- [ ] `crossOriginIsolated` checked before `SharedArrayBuffer`
- [ ] `AbortSignal` passed from the UI; stale results discarded
- [ ] Server-side render guarded against missing `Worker`
- [ ] LoAF/INP measured before and after, in the field
- [ ] `pnpm run test` and `rule_tool_check` pass
