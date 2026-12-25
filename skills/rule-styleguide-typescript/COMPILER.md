# TypeScript compiler configuration

Reference document for the compiler half of `rule-styleguide-typescript`.
The code rules (any, as, enum, discriminated unions, branded types, narrowing)
live in [SKILL.md](./SKILL.md); this file is about `tsconfig.json` and the
build.

## Strict mode (mandatory)

Strict mode is the floor for a large TypeScript codebase, not the finish line.
Keep it explicit even when the installed compiler supplies a newer default so
the project remains reproducible across toolchains.

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "verbatimModuleSyntax": true
  }
}
```

`noUncheckedIndexedAccess` makes undeclared array and map lookups include
`undefined`. `exactOptionalPropertyTypes` distinguishes an omitted property
from one explicitly set to `undefined`; when enabling it in an existing
codebase, migrate call sites incrementally by omitting properties or declaring
`| undefined` intentionally.

### Incremental strictness migration

Do not land thousands of type errors in one PR. Enable the baseline globally,
then tighten directories or packages incrementally with project references.
Track a `type-coverage` percentage in CI and ratchet its minimum upward so
typed coverage cannot regress. Use `// @ts-expect-error` only for tracked,
temporary exceptions: it reports when the underlying error disappears.

### TypeScript 7 and the 6.x compatibility line

TypeScript 7.0 is the current line; 7.0.2 is released, and 6.0.3 is the last
JavaScript-based line. See [TypeScript downloads](https://www.typescriptlang.org/download/)
and [TypeScript releases](https://github.com/microsoft/TypeScript/releases).
Keep `strict` explicit and verify compiler-version-specific behavior in CI.

**Dual install.** The 7.x native compiler is the fast `tsc` for `tsc --noEmit`,
editor integration and CI. Programmatic consumers - typescript-eslint, build
plugins and code generators - may still import the 6.x JavaScript API until
they support the 7.x API. Install both during the transition: pin 7.x for the
`tsc` command and keep the 6.x package available to the tools that import the
compiler API (for example as a separate package alias). Do not leave either
version floating, and do not point the command and the programmatic import at
the same unresolved range.

**6.0 breaking changes on the way.** Clean the project on 6.0 first, then switch
the compiler:

1. `rootDir` is no longer inferred from the input files; set it explicitly in
   every project that emits.
2. Deprecated flags become errors; remove or replace them before upgrading
   (old `target`/`module` modes, `importsNotUsedAsValues`, `preserveValueImports`
   and similar).
3. `stableTypeOrdering` affects declaration emit ordering; enable or verify it
   when declaration files must be byte-stable between builds.
4. Only after the 6.0 tree is clean, switch `tsc` to 7.0 and move each
   programmatic consumer when its 7.x support lands.

## Base tsconfig.json (frontend)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "verbatimModuleSyntax": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

## Base tsconfig.json (Node.js backend)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "verbatimModuleSyntax": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

## Boundary types and runtime validation

Keep API responses, database/ORM records, DTOs and domain entities as distinct
types. Reusing one `User` type across every boundary couples unrelated layers
and allows a change in one representation to silently affect the others.

Prefer **generated types** for external contracts so producers and consumers
derive from one source of truth. Generate OpenAPI, Prisma or GraphQL types in
CI and fail when the committed generated output is stale:

```bash
pnpm exec openapi-typescript ./openapi.yaml -o ./src/api/schema.gen.ts
git diff --exit-code ./src/api/schema.gen.ts
```

Generated types are compile-time declarations, not runtime validation. Every
external boundary - HTTP responses, parsed JSON, environment variables, queues
and untyped library output - must validate `unknown` data at runtime with the
project's schema validator. Derive the static type from that schema where
possible so one definition protects both layers.

```ts
const payload: unknown = await response.json();
const user = UserSchema.parse(payload); // runtime validation at the boundary
```

## Path aliases

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@components/*": ["src/components/*"],
      "@utils/*": ["src/utils/*"],
      "@services/*": ["src/services/*"],
      "@types/*": ["src/types/*"]
    }
  }
}
```

## Composite projects (monorepo)

Use project references to make package boundaries explicit and enable
incremental, dependency-aware builds. Keep shared contracts in a dedicated
package rather than importing across packages through relative paths.

```json
{
  "compilerOptions": {
    "composite": true,
    "incremental": true,
    "declaration": true,
    "declarationMap": true,
    "outDir": "dist"
  },
  "references": [{ "path": "../shared" }, { "path": "../backend" }, { "path": "../frontend" }]
}
```

## CLI commands

```bash
pnpm tsc                  # Type-check
pnpm tsc --noEmit         # Type-check without emitting files
pnpm tsc --build          # Build composite projects
pnpm tsc --watch          # Watch mode
```

## Automated enforcement

Conventions that are not enforced will decay. Run `typescript-eslint` with
type-aware rules appropriate to the project, including `no-explicit-any`,
`no-floating-promises` and `no-misused-promises`. Let `verbatimModuleSyntax`
enforce type-only imports instead of layering a conflicting duplicate rule. Run
`tsc --noEmit` on every pull request and enforce the `type-coverage` ratchet as
a hard CI gate.

Prefer clear, boring types over clever nested conditional or mapped types. If a
type takes several minutes to understand, simplify it or isolate it behind a
named domain abstraction.

## See also

- [SKILL.md](./SKILL.md) - the code-style half: any, as, enum, generics, narrowing
- [rule-styleguide-configuration](../rule-styleguide-configuration/SKILL.md) - base project config
- [rule-toolchain-biome](../rule-toolchain-biome/SKILL.md) - linting and formatting
- [rule-mcp](../rule/SKILL.md) - central skill index
