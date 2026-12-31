---
name: rule-frontend-workers
description: >-
  Use when browser JavaScript blocks the main thread. Covers Web Workers, worker pools, transferables, SharedArrayBuffer, OffscreenCanvas, scheduler.yield, and INP/LoAF measurement.
tags:
  - "frontend"
  - "performance"
  - "workers"
  - "concurrency"
  - "web-worker"
  - "offscreen-canvas"
  - "inp"
frameworks: [all]
guardrails:
  - workers-examples-pass-guardrails
  - workers-aux-served
  - workers-listed-in-dispatcher
  - workers-no-duplicate-budget-numbers
  - workers-owner-named
  - workers-no-stale-skill-id
  - worker-no-dom
  - worker-transferable
---

# rule-frontend-workers - Off-Main-Thread JavaScript

Framework-neutral skill for moving browser work off the main thread.
Applies on top of any framework skill (React, Vue, Svelte, Angular, Astro, vanilla).

Runnable reference implementation: [references/examples/src/workers/index.js](references/examples/src/workers/index.js).
Protocol and anti-pattern details: [references/patterns.md](references/patterns.md).

## When to activate

- A click, keypress, or scroll freezes the UI
- `INP` is above 200 ms, or `blockingDuration` shows long animation frames
- Heavy synchronous JavaScript: parsing, diffing, compressing, encoding, crypto,
  image or audio processing, search indexing, large-array transforms, WASM calls
- Canvas or WebGL rendering competes with UI updates
- A third-party script dominates the main thread

Do **not** activate for: network waiting, `IndexedDB` reads, `fetch` of small
payloads, or anything already asynchronous. Those do not run on the main thread
in the first place - see [Diagnose before offloading](#diagnose-before-offloading).

## Mental model

The browser gives a page **one main thread**. It runs your JavaScript, style,
layout, paint, and event dispatch. Concurrency for I/O comes from delegation:
`fetch`, `IndexedDB`, and timers are handed to the browser's own subsystems and
surface back as tasks. Nothing in your JavaScript runs in parallel there - there
is exactly one call stack.

A **Web Worker** is a different thing: a separate JavaScript realm with its own
global scope (`self`, a `DedicatedWorkerGlobalScope`), its own event loop, and no
DOM. That isolation is why workers cannot share ordinary objects with the page and
must communicate by message passing.

| Layer                          | Runs your JS in parallel? | Shares memory?                         | Best for                                         | Cost                                                      |
| ------------------------------ | ------------------------- | -------------------------------------- | ------------------------------------------------ | --------------------------------------------------------- |
| `async`/`await` on main thread | No                        | N/A (one thread)                       | Network, IndexedDB, timers - anything that waits | Blocks everything if you compute instead of wait          |
| `scheduler.yield()` / chunking | No                        | N/A                                    | Main-thread work that must touch the DOM         | Total time grows; only responsiveness improves            |
| Dedicated Worker (+ pool)      | Yes                       | Only via `SharedArrayBuffer`           | CPU-bound JavaScript and WASM                    | Startup + structured-clone copying                        |
| `SharedWorker`                 | Yes                       | Between same-origin tabs, via messages | One shared connection/cache across tabs          | Debugging, lifetime, no Android WebView                   |
| `OffscreenCanvas` in a worker  | Yes                       | Canvas is transferred                  | Canvas/WebGL rendering                           | Canvas cannot be touched from the page afterwards         |
| Service Worker                 | Yes                       | No                                     | Network interception, caching, offline           | Wrong tool for computation - it can be killed at any time |

The Node.js analog is exact enough to be useful: main thread ≈ Node's event
loop, Web Worker ≈ `worker_threads`, worker pool ≈ `piscina`. Browsers have no
`cluster` equivalent, and there is no browser knob resembling
`UV_THREADPOOL_SIZE`.

## Diagnose before offloading

Confirm the task is CPU-bound, not waiting: `fetch`, `IndexedDB`, timers and
other async work are already off the main thread. Diagnosis workflow and
measurement (long tasks, INP p75, LoAF `blockingDuration`) live in
[references/diagnose.md](references/diagnose.md).

## Core rules

1. **Diagnose before offloading.** Confirm the task is CPU-bound, not waiting.
   A worker never speeds up a slow network.
2. **Never offload work that is already async.** Wrapping `fetch` or
   `IndexedDB` in a worker adds a hop and saves nothing - unless you also move
   the parsing, the transform, or the script's own parse/compile cost.
3. **Pool workers, never spawn per task.** Startup and script compilation are
   paid on every `new Worker()`.
4. **Worker code is pure.** Task modules take data and return data. No DOM,
   no `window`, no framework imports.
5. **Transfer, don't copy, for binary.** `ArrayBuffer`, `ImageBitmap`,
   `OffscreenCanvas`, `MessagePort`, and streams are transferable.
6. **One request/response envelope with an id.** Bare `postMessage` payloads do
   not correlate; concurrent calls will cross wires.
7. **Errors must cross the boundary.** `Error` survives structured clone, but
   an uncaught throw inside a worker only fires `onerror` - reject the pending
   task explicitly.
8. **Every worker has an owner that terminates it.** No orphaned workers on
   route change or component unmount.
9. **`SharedArrayBuffer` requires cross-origin isolation.** Check
   `crossOriginIsolated` and ship a fallback.
10. **Measure the result.** LoAF `blockingDuration` and field INP before/after,
    not a stopwatch feeling.

## Creating a worker

Create module workers with `new Worker(new URL("./_worker.js", import.meta.url), { type: "module" })`,
keep libraries inside the worker bundle, and avoid inline Blob workers. Creating,
loading and inline patterns detail: [references/patterns.md](references/patterns.md).

## Message protocol

Every message uses one envelope with an `id`: request, success and serialized
error response; cancellation and progress use the same channel. Full contract:
[references/patterns.md](references/patterns.md).

## Worker pool

Use a fixed-size pool with a FIFO queue, idle-worker reuse and one in-flight job
per worker; the runnable pool lives in
[references/examples/src/workers/_worker-pool.js](references/examples/src/workers/_worker-pool.js).
Pool mechanics and sizing: [references/patterns.md](references/patterns.md).

## What a worker can and cannot do

Workers have no DOM and no `window`; they share memory only through
`SharedArrayBuffer` and `OffscreenCanvas` is transferred once. Boundaries and
shared workers: [references/diagnose.md](references/diagnose.md) and
[references/patterns.md](references/patterns.md).

## Shared workers

A `SharedWorker` runs one connection/cache across same-origin tabs; it is not
available on Android WebView. Patterns:
[references/patterns.md](references/patterns.md).

## Transferables and shared memory

Transfer `ArrayBuffer`, `ImageBitmap`, `OffscreenCanvas`, `MessagePort` and
streams instead of cloning; `SharedArrayBuffer` needs cross-origin isolation.
Details: [references/patterns.md](references/patterns.md).

## OffscreenCanvas

Transfer the canvas to a worker for rendering; once transferred the page cannot
touch it. Patterns: [references/patterns.md](references/patterns.md).

## When a worker is the wrong tool

Network waits, small async reads, DOM layout work and one-off tiny tasks do not
belong in a worker; use `scheduler.yield()` chunking instead. Wrong-tool
catalog: [references/anti-patterns.md](references/anti-patterns.md).

## Measurement: long tasks, INP, and LoAF

Measure a long task, field INP p75 and LoAF `blockingDuration` before and after.
Thresholds and workflow: [references/diagnose.md](references/diagnose.md);
budget numbers are owned by [rule-platform-web](../rule-platform-web/SKILL.md).

## Framework integration

Workers sit beside the framework leaf: create them in an effect or mount hook,
terminate on unmount, and keep task modules framework-free. Wiring recipes:
[references/patterns.md](references/patterns.md).

## Third-party scripts

Remove or defer third-party scripts before offloading library work; Partytown
is a last resort. Detail: [references/anti-patterns.md](references/anti-patterns.md).

## Security

- Workers are same-origin only; subworkers inherit that constraint.
- A worker script served over HTTP gets its **own** CSP from its own response
  headers - the document's CSP does not apply. Set `script-src` on the worker
  response, and constrain creation from the page with `worker-src 'self'`.
- `blob:` and `data:` workers are the exception: they inherit the document CSP.
  Prefer real files; `blob:` workers also defeat bundler chunking and source maps.
- Never build a worker script from user-controlled strings.
- Cross-origin isolation (needed for `SharedArrayBuffer`) is a page-wide policy
  change - review every embed before enabling it.

## Anti-patterns

Task modules stay pure (no DOM/window/framework imports), every request carries
an id, errors cross the boundary explicitly and every worker has an owner that
terminates it. Catalog and checklist: [references/anti-patterns.md](references/anti-patterns.md).

## Quick reference and checklist

The quick reference and review checklist live in
[references/anti-patterns.md](references/anti-patterns.md).

## See also

- [rule-platform-web](../rule-platform-web/SKILL.md) - Web platform umbrella: browser APIs and performance budgets
- [rule-frontend](../rule-frontend/SKILL.md) - Frontend framework index
- [rule-styleguide-javascript](../rule-styleguide-javascript/SKILL.md) - JavaScript conventions used in the examples
- [rule-toolchain-vite](../rule-toolchain-vite/SKILL.md) - Worker bundling in Vite
- [rule-devops-testing](../rule-devops-testing/SKILL.md) - Vitest setup for the task-module tests
- [rule-backend-workers](../rule-backend-workers/SKILL.md) - The server-side counterpart: event loop, `worker_threads`, piscina, cluster
- [rule-backend-node](../rule-backend-node/SKILL.md) - Node runtime conventions
- [MDN: Using Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers) - Reference for the full API surface
- [Functions available to workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Functions_and_classes_available_to_workers) - Authoritative can/cannot list
- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
