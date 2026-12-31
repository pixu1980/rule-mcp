---
name: rule-styleguide-typescript
description: >-
  Use when writing or reviewing TypeScript code, or configuring its compiler. Covers the anti-patterns that flag in review (any, as, enum, optional-chaining sprawl), the practices that hold up at scale (generics, never, readonly, self-documenting APIs), where types live, and the tsconfig, strict mode and path aliases.
tags:
  - typescript
  - types
  - any
  - unknown
  - generics
  - type-guard
  - enum
  - readonly
  - narrowing
  - code-review
  - styleguide
  - tsconfig
  - compiler
frameworks: [all]
guardrails:
  - ts-catch-unknown
  - ts-no-double-assertion
  - ts-no-explicit-any
  - ts-no-inline-type-gymnastics
  - ts-no-non-null-assertion
  - ts-no-record-string-unknown
  - ts-no-unchecked-suppression
  - ts-union-over-enum
---

# rule-styleguide-typescript - Types that hold up in review

## Purpose

Compiler configuration is in [COMPILER.md](./COMPILER.md): strict mode, the base tsconfigs, path aliases, composite projects, and the runtime validation boundary.
This one is about the code: the patterns that compile, ship, work, and then make
whoever inherits them wish they had not.

Every rule here has the same shape. The type system was switched off at exactly
the point where it would have caught the bug.

## any is thirty seconds saved and thirty minutes owed

`any` does not mean "I do not know the type". It means "do not check this".

```ts
// Bad: the compiler is now decorative
const handleResponse = (data: any) => data.result.items.map((item: any) => item.name);
```

When the API renames `items`, or `result` comes back null on the error path,
nothing warns you. Write the type, or use `unknown` and narrow it:

```ts
interface ApiResponse {
  result: { items: Array<{ id: number; name: string }> };
}

const handleResponse = (data: ApiResponse) => data.result.items.map((item) => item.name);
```

`unknown` forces a check before use. `any` lets you pretend you already made it.

## catch clauses take unknown, never any

JavaScript can throw anything: a string, a number, `null`, some library object
that does not extend `Error`. A handler that assumes otherwise becomes the thing
that crashes.

```ts
try {
  await fetchData();
} catch (error: unknown) {
  if (error instanceof Error) {
    log(error.message);
  }
}
```

`strict` has included `useUnknownInCatchVariables` since TypeScript 4.4. If catch
variables are still `any` in your project, that is a message about the config.

## Type guards over as assertions

`as` says "I know better than the compiler". Usually you do not:
`response.data` is whatever the server sent, `getElementById` returns `null`
when the element is absent, `JSON.parse` returns whatever was in the string.
All three crash at runtime with no compile-time warning.

```ts
function isUser(data: unknown): data is User {
  return typeof data === "object" && data !== null && "id" in data && "name" in data;
}

if (isUser(response.data)) {
  log(response.data.name);
} // verified
if (element instanceof HTMLDivElement) {
  element.focus();
} // verified
```

Casting says "trust me". Narrowing says "here is why this is safe". `as` is fine
only where you own the value completely and a guard would be ceremony: test
fixtures, mostly. `as unknown as T` is never fine - it defeats two checks at once.

## Union types over enum

```ts
type Status = "active" | "inactive" | "pending"; // compiles to nothing

const STATUSES = ["active", "inactive", "pending"] as const;
type Status = (typeof STATUSES)[number]; // when values must be iterated
```

An `enum` emits an IIFE-wrapped object into the bundle, and a numeric enum
reverse-maps, so `Status[0]` and `Status.Active` both resolve. Prefer a string
union, plus an `as const` array and `(typeof ARR)[number]` when the values must
be iterated.

`const enum` is not the escape hatch it looks like - it breaks under
`isolatedModules`, which every modern bundler sets. A `const enum` is allowed
only when a written waiver names the reason on its declaration line or the line
above:

```ts
// rule-mcp-allow: ts-union-over-enum -- legacy isolatedModules build
const enum LegacyFlags {
  Read = 1,
}
```

The waiver marker is visible in the diff instead of a silent exception. A
regular `enum` never passes, even with the marker.

## satisfies checks the value without widening the type

`as` and a type annotation both cost you something. The annotation widens the
value to the declared type, so the literal information is gone; `as` skips the
check that would have caught the mistake. `satisfies` does neither - it verifies
the value conforms and leaves the inferred type alone.

```ts
type Route = { path: string; auth: boolean };

const ROUTES = {
  home: { path: "/", auth: false },
  account: { path: "/me", auth: true },
} satisfies Record<string, Route>;

ROUTES.account.auth; // boolean, and `account` is a known key
Object.keys(ROUTES); // "home" | "account" survives, so this is typed
```

Annotate with `: Record<string, Route>` instead and `ROUTES.nope` compiles.
Reach for `satisfies` for config objects, route tables, theme tokens and any
literal that has to match a contract and stay narrow at the same time.

## Optional chaining: check once at the boundary

```ts
// Bad: five hops of uncertainty, and the result is `string | undefined`
const name = user?.profile?.settings?.displayName?.trim()?.toLowerCase();
```

Chained `?.` is a confession that the shape is unknown, and the type system
spreads that uncertainty to every consumer downstream. Check once where the data
arrives - API response, incoming props, parsed input - and work with certain
types inside.

```ts
function renderProfile(user: User | null) {
  if (!user) {
    return null;
  }
  return user.profile.settings.displayName.trim(); // string, not string | undefined
}
```

## interface or type: pick one rule and hold it

Neither is wrong, and that is the problem: inconsistency has no error message,
it just taxes every future reader who has to wonder whether the choice was
deliberate. The rule-mcp rule:

- `interface` for public, extensible object contracts (and declaration merging in a library).
- `type` for unions, intersections, mapped types, conditional types and simple aliases.

## Generics express a relationship, not cleverness

The point of a generic is not reuse, it is preserving a relationship between
types:

```ts
function getFirst<T>(items: T[]): T | undefined {
  return items[0];
}
```

Before writing one, answer: _what relationship am I preserving?_ If there is no
answer, write the concrete type. Same for conditional-type gymnastics - a
`DeepPartial` used twice costs more than the two interfaces it replaced, nobody
understands it in six months, and IDE tooltips expand to forty lines. A library
generic that saves a thousand consumers from hand-writing types is a different
budget from application code.

## never catches the case you forgot

```ts
function assertNever(value: never): never {
  throw new Error(`Unhandled value: ${value}`);
}

function label(status: Status): string {
  switch (status) {
    case "pending": {
      return "Pending";
    }
    case "approved": {
      return "Approved";
    }
    default: {
      return assertNever(status);
    }
  }
}
```

Adding a variant to `Status` now produces a compile error at every switch that
does not handle it. The type becomes the source of truth and the compiler finds
the call sites.

## readonly communicates ownership

```ts
type User = { readonly id: string; name: string };

function summarise(users: readonly User[]): string {
  /* ... */
}
```

The benefit is not only the blocked mutation. The signature tells every reader
that this function reads and does not own. Use it for configuration, shared
data, constants and parameters.

## Record<string, unknown> is not a type

It is the absence of one. Fine at a genuinely dynamic boundary, wrong as the
default representation: the modeled version gives autocomplete, refactoring
support, compile-time guarantees and documentation, and the broad one gives none
of those.

## Function APIs that document themselves

```ts
createUser("Ada", "ada@example.com", true, false); // what are the booleans?

createUser({ name: "Ada", email: "ada@example.com", sendWelcomeEmail: true, isAdmin: false });
```

Two positional arguments read fine. Seven are a puzzle. An options object turns
the call site into its own documentation, and adding a field stops being a
breaking change.

## Make impossible states unrepresentable

Prefer a discriminated union over independent boolean flags when a value has
mutually exclusive states. The discriminant makes illegal combinations
unrepresentable and gives switches a finite set of cases.

```ts
type RequestState<T> = { status: "idle" } | { status: "loading" } | { status: "success"; data: T } | { status: "error"; error: Error };
```

Use branded types for domain identifiers that share a runtime representation but
must never be interchangeable:

```ts
declare const brand: unique symbol;
type Brand<T, B> = T & { readonly [brand]: B };
type UserId = Brand<string, "UserId">;
type OrderId = Brand<string, "OrderId">;
```

Use `as const` for literal configuration and lookup tables, where widened
primitives would lose information worth keeping.

## Types live with their domain

A global `types.ts` starts small, collects a type per developer, and a year later
is a few hundred unrelated declarations nobody can navigate. Types belong beside
the code they describe:

```text
users/     user.types.ts  user.service.ts  user.repository.ts
payments/  payment.types.ts  payment.service.ts  payment.repository.ts
```

## Result types for expected failures

Expected validation failures are values, not exceptions. A small discriminated
`Result` keeps the failure in the type and leaves `throw` for bugs and broken
invariants:

```ts
type Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E };

function parseAge(input: string): Result<number> {
  if (!/^\d+$/.test(input)) {
    return { ok: false, error: new Error("Age must be digits") };
  }
  return { ok: true, value: Number(input) };
}

const parsed = parseAge("41");
if (!parsed.ok) {
  log(parsed.error.message);
} else {
  log(parsed.value);
}
```

Do not wrap every call in a `Result`; use it where the caller can reasonably
recover, and keep thrown errors for programmer mistakes.

## Template literal types

Template literal types encode finite naming rules in the type system:

```ts
type EventName = `on${Capitalize<"click" | "focus">}`; // "onClick" | "onFocus"
type UserRoute = `/users/${string}`;
```

Use them for finite key and event vocabularies; they cannot replace runtime
validation for arbitrary input.

## Domain types are not transport types

A database row, an API DTO and a domain entity are different types. Keep them
separate and map at the boundary:

```ts
interface User {
  readonly id: UserId;
  name: string;
}

interface UserDto {
  id: string;
  display_name?: string;
}

function toUser(dto: UserDto): User {
  return { id: dto.id as UserId, name: dto.display_name ?? "" };
}
```

The DTO carries transport spelling and optional fields; the domain type carries
invariants. Reusing one interface across every layer lets a wire change leak
into unrelated code.

## Utility types are derived, not copied

`Pick`, `Omit`, `Partial` and `Record` derive one type from another instead of
maintaining a second hand-written copy:

```ts
type PublicUser = Omit<User, "passwordHash">;
type UserUpdate = Partial<Pick<User, "name" | "email">>;
type RouteHandlers = Record<"/" | "/users" | "/settings", () => void>;
```

Derive when the two shapes must stay in step; write a separate type when their
meaning differs. Use `Partial` for patch payloads, not as a default for every
object, and use `Record` only with a known key set; a broad
`Record<string, unknown>` is not a model.

## No non-null assertion

The `!` non-null assertion is an unchecked promise to the compiler. Narrow or
throw instead:

```ts
const input = document.querySelector<HTMLInputElement>("#name");
if (!input) {
  throw new Error("Missing #name input");
}
input.focus();
```

The check makes the missing case visible; `!` moves the crash to runtime with
no explanation.

## @ts-expect-error carries a reason

A suppression must say why it is there on the same line:

```ts
// @ts-expect-error -- upstream type omits the legacy field
window.legacyField = value;
```

Prefer `@ts-expect-error` over `@ts-ignore`: it reports when the error
disappears so the suppression cannot hide forever. When the reason stops being
true, remove the comment. The repository's suppression convention lives in
[rule-styleguide-comments](../rule-styleguide-comments/SKILL.md).

## Adoption from JavaScript and pervasive any

1. Turn on the strict flags from [COMPILER.md](./COMPILER.md) first; keep
   `tsc --noEmit` in CI from the first commit.
2. Narrow at the boundaries first: `unknown` plus runtime validation for API
   responses, parsed JSON, environment variables and queues.
3. Replace `any` one module at a time with `unknown` and a type guard. Count
   the remaining `any` occurrences and ratchet the count down; do not add a new
   `any` while old ones remain.
4. Track `type-coverage` and raise its minimum as real types replace `any`.
5. Add the strictness flags per package or project reference when a whole-repo
   flip is too large, then remove the per-package exceptions.

## ESLint boundary

The guardrails in this skill run on one file with no project program: they
catch deterministic per-file patterns such as `any`, `as`, enums and unchecked
suppressions. Type-aware rules that need the compiler belong to ESLint through
[rule-toolchain-eslint](../rule-toolchain-eslint/SKILL.md), including
`no-floating-promises`, `no-misused-promises` and the rules that need a
program. Keep one owner per rule: a deterministic file-local pattern stays in
this skill, and a rule that needs type information stays in ESLint. Do not add
a second copy of either.

## Guardrails

Enforced by `rule_tool_check` on any file ending `.ts`, `.tsx`, `.mts` or `.cts`,
whichever skill is checking. String and comment contents are stripped first, so
prose never trips a rule.

| Guardrail                      | Fails on                                                                                |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| `ts-no-explicit-any`           | `: any`, `as any`, `<any>`, `any[]`, `Array<any>`                                       |
| `ts-catch-unknown`             | `catch (error: any)`                                                                    |
| `ts-no-double-assertion`       | `as unknown as`                                                                         |
| `ts-no-non-null-assertion`     | a postfix `!` non-null assertion                                                        |
| `ts-no-unchecked-suppression`  | `@ts-ignore` or `@ts-nocheck`                                                           |
| `ts-no-record-string-unknown`  | `Record<string, unknown>` as a default shape                                            |
| `ts-no-inline-type-gymnastics` | nested conditional or mapped types in application code                                  |
| `ts-union-over-enum`           | `enum X {`, including `const enum` unless a reasoned `rule-mcp-allow` waiver is present |

## Summary

**Enums.** Prefer a string union and an `as const` array; a `const enum` needs the reasoned `rule-mcp-allow: ts-union-over-enum` waiver.

**Type safety.** `unknown` over `any`; catch clauses take `unknown`; narrow instead of asserting; no double or non-null assertions; `satisfies` to check without widening; `readonly` for shared data; discriminated unions over optional flags; branded types for domain identifiers; types beside their domain.

## See also

- [COMPILER.md](./COMPILER.md) - tsconfig, strict mode, path aliases, build strategy
- [rule-styleguide-javascript](../rule-styleguide-javascript/SKILL.md) - the runtime rules underneath the types
- [rule-styleguide-naming](../rule-styleguide-naming/SKILL.md) - naming for types, files and exports
- [rule-process-code-review](../rule-process-code-review/SKILL.md) - where these get flagged
- [rule-process-ai](../rule-process-ai/SKILL.md) - the same argument against unrequested abstraction
