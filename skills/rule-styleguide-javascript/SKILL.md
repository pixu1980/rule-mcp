---
name: rule-styleguide-javascript
description: >-
  Use when writing JavaScript or TypeScript following rule-mcp conventions. Covers naming, functions, classes, async patterns, modern idioms (Set.has, for...of, node: protocol, replaceAll, flatMap), modules, errors, iterators, copies, cancellation and memory.
tags:
  - "javascript"
  - "ecmascript"
  - "naming"
  - "functions"
  - "async"
  - "modules"
frameworks: [all]
guardrails:
  [
    js-array-flat-map,
    js-blank-line-before-return,
    js-blank-line-between-methods,
    js-blank-lines-blocks,
    js-const-top,
    js-for-loop-braces,
    js-if-braces,
    js-new-for-builtins,
    js-no-array-for-each,
    js-no-blank-lines-in-blocks,
    js-no-inline-blocks,
    js-node-protocol,
    js-prefer-replace-all,
    js-prefer-set-has,
    js-single-line-method,
    js-throw-new-error,
  ]
---

# JavaScript Style Guide and Standards

> **See also:** [`naming-and-file-tree.md`][rule-styleguide-naming](../rule-styleguide-naming/SKILL.md) for naming conventions (PascalCase, camelCase, UPPER_SNAKE_CASE), file `_` prefix rules, and project structure.

## General

- Prefer `const` and `let` over `var`. Use `const` until the code really requires `let`.
- Favor pure functions for core logic. Ensure functions do not mutate data they are called with.
- Keep functions small and focused - one function, one responsibility.

## Naming and conventions

- Use `camelCase` for variables, functions, properties, everything except class names.
- Use `PascalCase` for class names.
- Avoid numbers in names. If you need `fn2`, rename to something descriptive.
- Put effort into naming. If it is hard to name, the concept probably has too many responsibilities.

```js
class ClassName extends BaseClassName {
  methodName(argOne = false, argTwo = "") {
    const localVar = 0;
  }
}
```

## Strict mode

- ES modules and classes are strict by default. Add `"use strict";` as the first
  line of a classic script or CommonJS file that is not otherwise strict.
- Strict mode is defined by [ECMAScript](https://tc39.es/ecma262/); the
  [MDN strict mode reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode)
  lists the silent errors it turns into exceptions.

```js
"use strict";
```

## Dangerous features

- Never use `eval()`.
- Never use `with`.
- Never update native Object prototypes (Date, Array, Object).
- Never pass a string to `setTimeout` or `setInterval`.

These restrictions follow [MDN JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
and the strict-mode limits in [ECMAScript](https://tc39.es/ecma262/).

## Functions and declarations

- Prefer function expressions over function declarations (avoid hoisting surprises).

```js
// PREFERRED
export const add = function (a, b) {
  return a + b;
};

// AVOID
export function add(a, b) {
  return a + b;
}
```

- Prefer arrow functions for callbacks and small helpers; they inherit `this` and `arguments` from the enclosing scope. Use a function when you need dynamic `this` or a constructor.
- Prefer the rest operator (`...args`) over `arguments`. See [MDN functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions).

```js
// PREFERRED
const add = (a, b) => a + b;

// AVOID
const add = function (a, b) {
  return a + b;
};
```

## Classes and instantiation

- Prefer `class` over constructor (prototype) functions; classes are strict and
  use the prototype chain from [ECMAScript](https://tc39.es/ecma262/).

## Data handling

- Use destructuring.
- Only work with the data you need.
- Always use `===` and `!==`. Triple equals checks value and type; use `Object.is` for the `NaN` and signed-zero edge cases. See [MDN equality comparisons](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Equality).
- Avoid global variables unless you are creating a library.
- Always initialize declarations. Use `null` for an intentional empty value and `undefined` only for an absent one.
- Use default values when possible.

## Control flow

- Prefer short-circuit expressions over trivial `if` blocks:
  - ✅ `condition && doThing()`
  - ✅ `condition || fallback()`
- Use early returns to reduce nesting.
- Keep ternaries simple. Two nested ternaries is the limit.
- Always have a `default` case for `switch` statements. See
  [MDN control flow](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling).

### Blank lines around control structures

- Add a blank line before `if`, `for`, `while`, `switch`, `try` blocks when preceded by other statements.
- Add a blank line after the closing brace when followed by other statements.

```js
// PREFERRED
const items = getItems();

if (items.length === 0) {
  return;
}

for (const item of items) {
  process(item);
}
```

### Short-circuit for registration and guards

```js
// Custom element registration
!customElements.get("my-component") && customElements.define("my-component", MyComponent);

// Optional chaining guard
element && element.remove();
callback?.();
```

## Optional chaining and nullish coalescing

```js
const fallbackArg = arg ?? "";
const value = obj?.nested?.property ?? defaultValue;
```

Both operators are defined in [ECMAScript](https://tc39.es/ecma262/) and
described in the [MDN optional chaining reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining).

## Async

- Prefer promises over callbacks.
- Always `try...catch` JSON methods (`JSON.parse`, `JSON.stringify`).
- Prefer `async/await` for readability.

The behavior described here follows [ECMAScript](https://tc39.es/ecma262/) and
the [MDN Promise guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises).
`await` accepts any thenable, not only a native `Promise`; it always resumes in a
microtask, and `try/catch` must wrap the `await` itself.

```js
async function fetchData(url) {
  try {
    const response = await fetch(url);
    return await response.json();
  } catch (error) {
    console.error("Fetch failed:", error);
  }
}
```

### What await actually waits for: promises, callbacks, streams

`await` waits for one promise to settle. It does not wait for the work you had
in mind unless that promise represents it. Most async bugs live in that gap.

- **It waits for settlement, not for side effects.** If a function starts work
  and returns before that work finishes, awaiting it tells you nothing about the
  work.
- **An `async` function can return before its internal work completes.** Anything
  it kicked off without awaiting outlives the call.
- **It does not understand callbacks.** An `await` on a function whose result
  arrives in a callback resolves immediately. Promisify first.
- **It accepts any thenable**, not only a native promise - including one that
  never settles.
- **It waits for rejection too**, which is why the `try` must wrap the `await`
  and not the call that created the promise.
- **`await Promise.all(...)` waits for one combined promise**, so the first
  rejection wins and the rest keep running unobserved.
- **A stream is not done because the call returned.** Await the promise that
  represents completion (`finished`, `pipeline`), not the one that starts it.
- **Settled does not mean still relevant.** By the time it resolves, the user may
  have navigated away or typed something newer.

### Async mistakes that produce the strangest bugs: missing await, forEach, race conditions

```js
// Missing await: returns a pending promise, the try/catch never fires
const user = getUser(id);

// forEach ignores the promises it creates: the loop finishes before any work does
items.forEach(async (item) => {
  await save(item);
});
for (const item of items) {
  await save(item);
} // sequential, and correct
await Promise.all(items.map((item) => save(item))); // parallel, if the count is bounded

// Accidentally sequential: two independent calls, awaited one after the other
const a = await loadA();
const b = await loadB();
const [a, b] = await Promise.all([loadA(), loadB()]); // when they are independent

// try/catch in the wrong place: the promise was created inside, rejection escapes
try {
  doWork();
} catch {
  /* never runs */
}
try {
  await doWork();
} catch {
  /* runs */
}

// Stale read: the response that arrives last wins, not the one requested last
```

Not returning a promise inside a function hides it from the caller's `await` and
from its error handling. Mixing callbacks, promises and `async/await` in one flow
is where race conditions come from.

### Promise patterns: allSettled, any, race, timeout, retry, dedupe, cancel

```js
// Partial failure is acceptable: allSettled never rejects
const results = await Promise.allSettled(tasks);
const ok = results.filter((r) => r.status === "fulfilled").map((r) => r.value);

// First success wins, e.g. mirrors. `any` rejects only if all reject
const fastest = await Promise.any([fromCache(), fromOrigin()]);

// Timeout: race the work against a rejection. The loser keeps running, so
// pair it with an AbortController when the work supports cancellation.
const withTimeout = (promise, ms) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))]);

// Retry with backoff. Retry only what is safe to repeat: idempotent reads,
// 429 and 5xx. Never a POST that charges a card without an idempotency key.
async function retry(fn, attempts = 3, delay = 200) {
  for (let index = 0; ; index++) {
    try {
      return await fn();
    } catch (error) {
      if (index >= attempts - 1 || !isRetryable(error)) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, delay * 2 ** index));
    }
  }
}

// Deduplicate concurrent identical work: one request, many callers
const inFlight = new Map();
function once(key, fn) {
  if (!inFlight.has(key)) {
    inFlight.set(
      key,
      fn().finally(() => inFlight.delete(key)),
    );
  }
  return inFlight.get(key);
}

// Cancel work nobody is waiting for any more
const controller = new AbortController();
fetch(url, { signal: controller.signal });
controller.abort();
```

Bounded concurrency belongs here too, and it is a backend concern as much as a
frontend one: see
[rule-backend-node](../rule-backend-node/SKILL.md) for why an unbounded
`Promise.all` over request-sized input is a resource attack.

### Stale responses and ownership: who may write the state when a response lands

`await` made concurrency readable, not simple. The bug class that survives
review lives here, and it is not a caching bug: every response is valid relative
to its own request, and the wrong one still wins.

Type `j`, then `jav`. Both requests are in flight. The response for `jav` arrives
first and renders. The response for `j` arrives second and overwrites it with
results that were correct when they were asked for. **Completion is not
relevance, and the code treated finishing as permission to write.**

The same shape, wearing other clothes:

- A record loads, the user opens a second one, the first response arrives last.
- A dashboard filter changes while the earlier query is still running.
- Validation for a field value that the user has already corrected.
- A background refresh overwriting a local edit.
- Two saves competing for the same row.

**The fix is not "cancel the previous request". The fix is to decide ownership**,
and cancellation is only one way to express the decision:

| Rule                            | When                                                                     |
| ------------------------------- | ------------------------------------------------------------------------ |
| Newest wins                     | Search, filters, anything where the user's latest intent is the truth    |
| Serialize                       | Operations that must not interleave, such as ordered writes              |
| Independent state per operation | Several uploads, each with its own progress                              |
| The database decides            | Several servers or users compete, so the guard belongs where the data is |

Give the operation an identity and check it before writing. Not the input value,
which repeats and can be requested twice, but the operation:

```js
let latestRequest = 0;

async function search(query) {
  const request = ++latestRequest;
  setLoading(true);
  try {
    const response = await fetch(`/api/users?query=${encodeURIComponent(query)}`);
    const users = await response.json();
    if (request !== latestRequest) {
      return;
    }

    setResults(users);
  } catch (error) {
    if (request === latestRequest) {
      setError(error);
    }
  } finally {
    if (request === latestRequest) {
      setLoading(false);
    }
  }
}
```

Note that loading and error are guarded too. **Whatever owns the data owns its
loading and error state**, or a stale rejection clears a spinner that belongs to
a newer request.

### Reviewing async code: read the timeline, not the function

A review follows files and functions, and a race lives in a timeline. Read once
from top to bottom, the handler above is obviously correct: the query goes in,
the request uses it, the result renders. Seeing the bug requires simulating two
overlapping runs of the same function, and nothing in the source hints that
another copy may be in flight. Async syntax is designed to read sequentially,
which is exactly what hides this.

Four questions that put time back into the review:

1. What happens if this starts again before it finishes?
2. Does completion still imply relevance when the response arrives?
3. Do the loading and error states have the same owner as the data?
4. Does the test control the order in which the promises settle?

The last one matters because **tests pass when time is too cooperative**. A test
whose mocks resolve in call order proves the happy path and nothing about the
bug. Resolve them out of order on purpose, newest first, and assert that the
older response changes nothing.

### Streaming instead of collecting

For a paginated source, an async generator gives the caller pages as they arrive
instead of after the last one, and it stops when the caller stops:

```js
async function* pages(url) {
  let next = url;
  while (next) {
    const response = await fetch(next);
    const { data, nextPage } = await response.json();
    yield data;
    next = nextPage;
  }
}

for await (const page of pages("/api/posts")) {
  render(page);
}
```

Collecting the whole thing into an array is `await Array.fromAsync(pages(url))`,
which is the right call only when the caller genuinely needs all of it at once.

## Modules

ES modules are the default module system. Node also loads CommonJS packages,
so know both sides of the boundary.

```js
// ES module: named import, top-level await, import.meta
import { readFile } from "node:fs/promises";

const here = new URL("./data.json", import.meta.url);
const data = JSON.parse(await readFile(here, "utf8"));

// Dynamic import: lazy path, returns a promise
const { parse } = await import("./parser.js");
```

- Use static `import`/`export` for normal dependencies and dynamic `import()`
  for optional or deferred code. Top-level `await` is valid only in an ES module.
- `import.meta.url` resolves a path relative to the current module; do not use
  `__dirname` or `__filename` in ESM. Use `fileURLToPath` when a filesystem path
  is required.
- In Node ESM, relative imports keep the file extension and use `node:` protocol
  imports for builtins (`node:fs`, `node:path`). A package chooses ESM with
  `"type": "module"` in `package.json`; without it `.mjs` is ESM and `.cjs` is
  CommonJS.
- The CommonJS boundary: `require()`, `module.exports`, `__dirname` and
  `__filename`. Import a CommonJS package from ESM through its default export
  and check named-export interop; use `createRequire` only when a dependency
  offers no ESM entry.
- Module resolution is defined by [Node.js](https://nodejs.org/docs/latest/api/)
  and described in the [MDN modules guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules).

## Errors

An expected failure is a value or an error the caller can handle. A bug is an
exception nobody expected. Keep the two distinguishable.

- Throw `new Error(message)` or a subclass, never a string or plain object.
  `new` matters; the [MDN Error reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error)
  and [ECMAScript](https://tc39.es/ecma262/) define the built-in error types.
- A custom error class extends `Error`, sets `this.name` to the class name,
  and captures its stack. Give it a stable, documented shape for callers:

```js
export class ValidationError extends Error {
  constructor(message, { cause, field } = {}) {
    super(message, { cause });
    this.name = "ValidationError";
    this.field = field;
  }
}
```

- Pass the lower-level failure as `cause`, so the log keeps the original stack:
  `throw new Error("checkout failed", { cause: error })`.
- Wrap a failure only when the caller needs context or a stable type. Rethrow
  what you cannot handle; never swallow an error in an empty `catch`.
  `catch` may omit its binding (`catch {}`) when the error is not read.
- A rejected promise is an exception too: await it, return it, or handle it
  with `.catch()`. `throw new Error(...)` inside an async function becomes a
  rejected promise.

## Iterators and generators

A generator produces values lazily, one at a time. Use one when the sequence is
large, infinite, expensive, or must stop as soon as the consumer stops.

```js
function* chunks(items, size) {
  for (let index = 0; index < items.length; index += size) {
    yield items.slice(index, index + size);
  }
}

async function* pages(url) {
  let next = url;
  while (next) {
    const response = await fetch(next);
    const page = await response.json();
    yield page.data;
    next = page.nextPage;
  }
}

for await (const page of pages("/api/posts")) {
  render(page);
}
```

- `for...of` consumes sync iterators; `for await...of` consumes async
  iterators and awaits each value.
- A generator beats building an array when the caller may stop early: the loop
  stops at `break`/`return` and releases the source. Use an array when the whole
  collection is needed anyway.
- The iteration protocol (`[Symbol.iterator]`, `next()`, `return()`) and
  generator semantics are specified by [ECMAScript](https://tc39.es/ecma262/)
  and explained in the [MDN iterators guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_Generators).

## Copies: structuredClone

Use `structuredClone(value)` instead of `JSON.parse(JSON.stringify(value))`.
It keeps cyclic references, `Map`, `Set`, `Date`, `RegExp`, `ArrayBuffer`,
typed arrays and many platform values that a JSON round-trip destroys.

```js
const copy = structuredClone(state);
```

- `structuredClone` throws `DataCloneError` on functions, symbols, DOM nodes
  and promises; it does not run getters or copy property descriptors.
- A class instance becomes a plain object with its enumerable data properties,
  not an instance of its class. Use an explicit copy method or constructor for
  domain classes.
- JSON round-trips also drop `undefined` and functions and turn `NaN`/`Infinity`
  into `null`; see the [MDN structuredClone reference](https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone).

## Cancellation: AbortController and AbortSignal

An async operation can outlive the user's interest. Pass an `AbortSignal` and
stop work when it aborts.

```js
const controller = new AbortController();
const response = await fetch(url, { signal: controller.signal });
controller.abort(new Error("navigated away"));

// Built-in timeouts and combined signals
const signal = AbortSignal.timeout(5_000);
const combined = AbortSignal.any([signal, controller.signal]);

for (const item of items) {
  if (signal.aborted) {
    break;
  }
  await process(item, { signal });
}
```

- `controller.abort(reason)` aborts every signal derived from the controller;
  `signal.aborted` and `signal.reason` tell the handler what happened. Add an
  `abort` listener once and remove it in `finally` when the work ends.
- Pass `signal` to APIs that accept it (fetch, `timers/promises`, streams);
  check it between asynchronous loop steps when no API accepts it.
- `AbortSignal.timeout(ms)` cancels on a timer and `AbortSignal.any([...])`
  combines signals. See the [MDN AbortController reference](https://developer.mozilla.org/en-US/docs/Web/API/AbortController).

## Memory and leaks

Garbage collection is automatic, not deterministic. Long-lived references keep
objects alive; the leak is a reference that stays reachable after its purpose
ends.

- Use `WeakMap` and `WeakSet` for metadata keyed by objects; the entry disappears
  when the key is no longer reachable. A `WeakRef` is a hint, not a cache
  guarantee, and a `FinalizationRegistry` callback is never a correctness path.
- Common leak patterns: listeners never removed, `setInterval` never cleared,
  subscriptions never cancelled, unbounded caches and maps, closures capturing
  large data or DOM nodes, and pending promises holding their arguments.
- Give every listener, timer, subscription and request an owner and a cleanup
  path (`removeEventListener`, `clearTimeout`, `controller.abort`, `finally`).
- Find leaks with heap snapshots and the allocation timeline in browser or Node
  profilers; compare two snapshots after the same interaction. The
  [MDN WeakMap reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap)
  and [ECMAScript](https://tc39.es/ecma262/) describe the weak-reference rules.

## Built-ins that replaced a lodash import

Check availability in the runtimes you actually target before reaching for one
of these. They arrived across recent language editions rather than all at once,
and the point is to look before installing a package, not to assume. Track
finished proposals in [TC39 proposals](https://github.com/tc39/proposals) and
their text in [ECMAScript](https://tc39.es/ecma262/).

| Instead of                                          | Use                             | Because                                                                     |
| --------------------------------------------------- | ------------------------------- | --------------------------------------------------------------------------- |
| A utility sum over floats                           | `Math.sumPrecise(iterable)`     | Accumulating in a loop compounds binary floating point error; this does not |
| `if (!map.has(k)) map.set(k, d); return map.get(k)` | `map.getOrInsert(k, d)`         | One lookup instead of three, and no branch to get wrong                     |
| A loop that pushes from an async iterable           | `await Array.fromAsync(source)` | Consumes an async iterable directly, with an optional mapping function      |
| `_.chain()` and friends                             | Iterator helpers                | Real laziness in the language, described below                              |

Iterator helpers are the one worth reading twice, because the array version is
not merely more verbose, it does more work:

```js
// Maps all 10,000, filters all 10,000, then throws away all but five.
const first = big
  .map(expensive)
  .filter((x) => x > 100)
  .slice(0, 5);

// Runs `expensive` only until five items have passed the filter.
const first = big
  .values()
  .map(expensive)
  .filter((x) => x > 100)
  .take(5)
  .toArray();
```

Each array method builds a whole new array before the next one starts. The
iterator pipeline pulls one value through every stage and stops the moment the
caller has enough.

### Proposal status: check TC39 before depending on one

- **Decorators** are a Stage 2.7 proposal that is not standardized yet; the
  syntax is compiler-flagged today. Relevant if a framework in the stack already
  leans on them.
- **Temporal** is a finished TC39 proposal for an immutable date and time API
  with real time-zone handling. Confirm runtime support before depending on it;
  see the [TC39 finished proposals](https://github.com/tc39/proposals/blob/main/finished-proposals.md).
- **Signals** are a Stage 1 proposal for a reactive primitive in the language.
  Do not build on them yet; use the framework's signal implementation.

The rule for all three: check its TC39 stage and the runtimes you ship to before
depending on it, and never add a polyfill to a project for a feature nothing in
it needs yet. Stage status is tracked in [TC39 proposals](https://github.com/tc39/proposals).

## Loops and iteration

- Prefer `for...of` over `.forEach()` - always. `for...of` gives better TypeScript narrowing, lets you `await` directly, and supports `break`/`continue` (none of which work cleanly inside a `.forEach()` callback).
- Use `for...of` for iterating values. Avoid `for...in`.
- Avoid nesting or chaining loops when possible.
- For membership checks inside a loop, prefer `Set.prototype.has()` over `Array.prototype.includes()`: `.includes()` rescans the whole array per call (O(n²) in a loop), while `Set.has()` is roughly constant-time.
- See the [MDN loops and iteration guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Loops_and_iteration) and [ECMAScript](https://tc39.es/ecma262/).

## Strings

- Prefer template strings; see the [MDN template literals reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals).

```js
const greeting = `Hello, ${name}!`;
```

## Readability, style, and tooling

- Use 2-space indentation.
- Use trailing commas where allowed.
- Add semicolons. Always.
- Readable > performance unless you truly need performance.
- Avoid weird unreadable hacks.

## Truthy, falsy, and conditionals

- Be specific in checks. Don't rely on truthy/falsy for edge cases. The falsy
  values are `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined` and `NaN`; see
  the [MDN truthy reference](https://developer.mozilla.org/en-US/docs/Glossary/Truthy).
- Prefer ternary over logical `||` and `&&` for value selection.
- Prefer a ternary over a simple `if/else` that only returns or assigns a value - it avoids `let` and lets `prefer-const` flag the variable.

```js
// PREFERRED
function status(ok) {
  return ok ? "pass" : "fail";
}

// AVOID
function status(ok) {
  if (ok) {
    return "pass";
  } else {
    return "fail";
  }
}
```

## Modern JS/TS idioms

Modern JS/TS idioms and their tuning live in
[rule-toolchain-eslint](../rule-toolchain-eslint/SKILL.md), which owns the
`eslint-plugin-unicorn` rule set. The idioms this skill relies on include
`new Set([...])` with `Set.has()`, `for...of` over `.forEach()`, `node:fs`
protocol imports, `throw new Error(...)`, `replaceAll`, `flatMap`,
`new Map()` and `prefer-const`. The six semantic core rules (`no-var`,
`no-with`, `no-eval`, `no-new-wrappers`, `prefer-rest-params` and
`no-extend-native`) are errors in [rule-toolchain-eslint](../rule-toolchain-eslint/SKILL.md);
this skill states the mapping once and does not duplicate the rule bodies.

## Types and safety

- Use TypeScript when possible.
- Never trust data you don't create. Validate user or API input before operating.
  The language rules above follow
  [MDN JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
  and [ECMAScript](https://tc39.es/ecma262/).

## DOM and custom elements

The dedicated custom-element and reactive-vanilla skills were retired in ADR 144. Markup and element semantics belong to
[rule-styleguide-html](../rule-styleguide-html/SKILL.md); styling belongs to
[rule-styleguide-css](../rule-styleguide-css/SKILL.md); framework and vanilla
application structure belong to
[rule-frontend](../rule-frontend/SKILL.md). Import order is the naming skill's
convention: see [rule-styleguide-naming](../rule-styleguide-naming/SKILL.md).

## Global access

- Prefer `globalThis` for global access; see the [MDN globalThis reference](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis).

## Regex

- Use regex for string manipulation instead of index-based manipulation; see the [MDN regular expressions guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions).

## IIFE and utilities

- IIFE is useful for early setup before the rest of the code runs.
- Turn repeated logic into small generic utility functions.

## Testing

Playwright and axe-core testing belong to
[rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md), which owns the
automated a11y gate (`a11y-test-required`). General test strategy belongs to
[rule-devops-testing](../rule-devops-testing/SKILL.md). This skill keeps no
second copy of their setup.

## Documentation

Exported symbols are documented; comment form, JSDoc/TSDoc block syntax,
suppressions and deprecation policy live in
[rule-styleguide-comments](../rule-styleguide-comments/SKILL.md).

## Project scaffolding reminders

- Keep the zero-runtime-dependencies promise. Use native browser APIs.
- Export pure logic from separate modules and wire it from components.
- **Documentation is part of the interface.** Exported symbols are documented;
  comment and JSDoc policy lives in
  [rule-styleguide-comments](../rule-styleguide-comments/SKILL.md).
- **Testing is owned by the a11y and testing skills.** See
  [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md) for the Playwright
  and axe-core gate and [rule-devops-testing](../rule-devops-testing/SKILL.md)
  for the wider test strategy.

---

## See also

- [rule-styleguide](../rule-styleguide/SKILL.md) - Style guides index
- [rule-toolchain-eslint](../rule-toolchain-eslint/SKILL.md) - ESLint and unicorn rule table
- [rule-styleguide-comments](../rule-styleguide-comments/SKILL.md) - JSDoc and comment policy
- [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md) - Playwright and axe-core a11y gate
- [rule-styleguide-html](../rule-styleguide-html/SKILL.md) - markup and element semantics
- [rule-styleguide-css](../rule-styleguide-css/SKILL.md) - styling and logical properties
- [rule-styleguide-naming](../rule-styleguide-naming/SKILL.md) - naming and import order
- [rule-devops-testing](../rule-devops-testing/SKILL.md) - general test strategy
- [rule-mcp](../rule/SKILL.md) - Central skill index
