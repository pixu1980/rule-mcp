# Diagnose before offloading, measurement and runtime boundaries

Served reference for rule-frontend-workers.

Offloading the wrong thing to a background thread costs a worker, a clone, and a
round trip, and improves nothing. Establish which of the two failure modes you
have before writing any worker code.

| Symptom                                     | Bottleneck                   | Fix                                                                   |
| ------------------------------------------- | ---------------------------- | --------------------------------------------------------------------- |
| Spinner spins, page still scrolls and types | Waiting on the network       | Fewer round trips, smaller payload, streaming, caching. Not a worker. |
| Page frozen: no scroll, no hover, no caret  | Computing on the main thread | Move it to a background thread, or chunk and yield                    |
| Frozen only while a list renders            | DOM volume                   | Virtualise the list; a worker cannot touch the DOM                    |
| Frozen right after a third-party tag loads  | Someone else's script        | Remove, defer, or move it server-side                                 |

Confirm with the Performance panel: a solid yellow block of scripting is
CPU-bound and belongs in a worker; a flat gap followed by a short burst is
waiting, and no amount of parallelism will shorten it. Record the LoAF
`blockingDuration` now so you have a before number.

Instrument before and after. A worker that moves 8 ms of work is churn, and
"it feels faster" is not a measurement.

```js
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (entry.blockingDuration <= 50) {
      continue;
    }
    const worst = entry.scripts.reduce((a, b) => (a.duration > b.duration ? a : b));

    report({
      blocking: entry.blockingDuration,
      source: `${worst.sourceURL}:${worst.sourceFunctionName}`,
    });
  }
}).observe({ type: "long-animation-frame", buffered: true });
```

| Signal                  | Where                               | Target                             |
| ----------------------- | ----------------------------------- | ---------------------------------- |
| INP (field, p75)        | `web-vitals` library, CrUX          | < 200 ms                           |
| Long task               | `longtask` entries                  | none over 50 ms during interaction |
| LoAF `blockingDuration` | `long-animation-frame` entries      | < 50 ms                            |
| TBT (lab)               | Lighthouse CI                       | < 200 ms                           |
| Worker round trip       | `performance.measure` on both sides | task time ≫ clone + hop time       |

LoAF supersedes `longtask` for diagnosis: it covers the whole frame - rAF
callbacks, style, layout, `ResizeObserver`, `IntersectionObserver` - and
attributes per script with `sourceURL` and `sourceFunctionName`. `longtask` gives
you a duration and almost no attribution. Chromium-only today, so keep `longtask`
as the cross-browser floor.

## What a worker can and cannot do

The worker global is `self` (a `DedicatedWorkerGlobalScope`), not `window`.

**Available:** `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `IndexedDB`,
File and File System APIs, Web Crypto, the Performance APIs, `Canvas`/`WebGL`/`WebGPU`
via `OffscreenCanvas`, `BroadcastChannel`, `MessageChannel`, `structuredClone`,
`atob`/`btoa`, timers, `requestAnimationFrame` (dedicated workers), `WebAssembly`,
and nested same-origin workers.

**Absent:** the DOM (`document`, `window`, `parent`), `localStorage` and
`sessionStorage` (use `IndexedDB`), `alert`/`confirm`/`prompt`, and any direct
reference to main-thread variables or functions.

The storage rule catches people: a task that reads a token from `localStorage`
cannot be moved as-is. Pass the value in with the request, or move the whole
data layer to `IndexedDB`.

## Shared workers

One worker instance shared by every same-origin tab, window, and iframe.
Communication goes through a port rather than the worker object.

```js
// every tab runs this
const shared = new SharedWorker(new URL("./shared.js", import.meta.url), { type: "module" });

shared.port.onmessage = ({ data }) => render(data); // assigning onmessage starts the port
shared.port.postMessage({ type: "subscribe" });
```

```js
// shared.js - one connection list, one upstream socket for all tabs
const ports = new Set();

self.onconnect = ({ ports: [port] }) => {
  ports.add(port);
  port.onmessage = ({ data }) => {
    for (const peer of ports) {
      peer.postMessage(handle(data));
    }
  };

  port.start(); // required when you attach a listener instead of onmessage
};
```

The worker shuts down when nothing references it. `new SharedWorker(url, { extendedLifetime: true })`
keeps it alive briefly after the last port closes, which is enough to flush
analytics or persist state during a navigation.

Use it for what genuinely must be single-instance across tabs: one WebSocket,
one poll loop, one cache warm-up. For plain change notification between tabs,
`BroadcastChannel` is simpler and needs no worker. Note that Android WebView has
no `SharedWorker`.
