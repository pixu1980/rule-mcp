---
name: rule-toolchain-pnpm
description: >-
  Use when managing packages with pnpm 12.x. Covers workspaces, settings in pnpm-workspace.yaml, supply-chain policy, catalogs, caching, CI, Docker and store management.
tags:
  - "pnpm"
  - "package-manager"
  - "workspace"
  - "monorepo"
  - "dependencies"
  - "toolchain"
  - "nodejs"
frameworks: [all]
guardrails: [pkg-exact-versions, pkg-no-corepack, pkg-no-engines, verified-dependencies-only, pkg-allow-builds, pkg-minimum-release-age, pkg-catalog-range]
---

# rule-toolchain-pnpm - pnpm Package Manager

## Why pnpm

- **Disk-efficient**: content-addressable store - one version of a package is saved once
- **Fast**: deterministic resolution, parallel downloads, hard-linked store
- **Strict**: `pnpm-lock.yaml` is deterministic and auditable
- **Workspace-native**: built-in monorepo support with `pnpm-workspace.yaml`

## Version

This skill covers the pnpm 12.x line (installed CLI at verification: 12.30.1). Settings live in `pnpm-workspace.yaml`; `.npmrc` keeps only registry, auth, TLS, proxy and `local-address` settings.

## Exact versions, never a caret range

**Mandatory.** Every entry in `dependencies`, `devDependencies` and
`optionalDependencies` is one exact version. No `^`, no `~`, no comparator, no
alternation, no wildcard, no dist-tag.

```json
{
  "devDependencies": {
    "prettier": "3.9.4"
  }
}
```

```json
{
  "devDependencies": {
    "prettier": "^3.9.4"
  }
}
```

The caret does not only leave prettier free to move. It leaves everything
prettier depends on free to move, and that is where the breakage comes from: two
installs of the same commit, a week apart, resolve different subdependency trees.
The lockfile pins the tree for whoever has the lockfile, and the caret undoes it
the moment anyone runs `pnpm up`, adds a package, or resolves a merge conflict in
the lock.

Make it the default so nobody has to remember:

```yaml
# pnpm-workspace.yaml
saveExact: true
```

Then `pnpm add prettier` writes `"3.9.4"` and `pnpm add --save-exact` is what it
already does. When converting an existing range to an exact pin, bump to the
latest published release and run the test suite: exact-latest is the default
policy (it keeps security patches flowing), and staying on an older version is
the documented exception, not the habit.

Overrides in `pnpm-workspace.yaml` and `pnpm.overrides` in `package.json`, plus
every `catalog` or `catalogs` entry, follow the same rule: exact versions,
latest release. Opt out of the policy line with `RULE_MCP_LOOSE_DEPS=1` when a
project manages versions elsewhere.

`peerDependencies` are the exception and stay ranges. A peer range states which
versions a library is compatible with; it installs nothing, so pinning it is a
false claim that only one version works.

Guardrail: `pkg-exact-versions` (dependencies, overrides and catalog entries).

## Supply chain

Put the install policy in `pnpm-workspace.yaml`:

```yaml
strictDepBuilds: true
allowBuilds:
  electron: true
  core-js: false
minimumReleaseAge: 1440
trustPolicy: no-downgrade
verifyDepsBeforeRun: error
```

- `strictDepBuilds` (default `true`) fails the install with
  `ERR_PNPM_IGNORED_BUILDS` when a dependency runs a build script nobody
  approved. Name each approved package in `allowBuilds` (`true` to allow,
  `false` to deny), and never set `dangerouslyAllowAllBuilds`.
- `minimumReleaseAge` is in minutes: 1440 (one day) is the default, and a new
  workspace sets its cooldown explicitly. Use `minimumReleaseAgeExclude` only
  for a vetted package.
- `trustPolicy: no-downgrade` rejects a package whose trust level fell below an
  earlier release of the same package.
- `verifyDepsBeforeRun: error` refuses `pnpm run` and `pnpm exec` when
  `node_modules` disagrees with the lockfile; the other values are `install`
  (default), `warn`, `prompt` and `false`.

## Migrating from pnpm 11 to 12

- `onlyBuiltDependencies`, `onlyBuiltDependenciesFile`, `neverBuiltDependencies`,
  `ignoredBuiltDependencies` and `ignoreDepScripts` are removed; write
  `allowBuilds` instead.
- Settings moved to `pnpm-workspace.yaml`. `.npmrc` no longer reads names such
  as `save-exact` (set `saveExact: true` in `pnpm-workspace.yaml`).
- `auto-install-peers` is `true` by default since pnpm 8, so the setting is
  gone from a new workspace.
- A root `package.json` `workspaces` field is not read: pnpm 12 creates or reads
  `pnpm-workspace.yaml`.

## No packageManager, no engines, no corepack

**Mandatory.** None of these fields goes in a `package.json`:

```json
{
  "packageManager": "pnpm@12.30.1",
  "engines": {
    "node": ">=22"
  },
  "devEngines": {
    "packageManager": { "name": "pnpm", "version": "12.30.1", "onFail": "download" }
  }
}
```

`packageManager` and `devEngines.packageManager` activate corepack. rule-mcp
chooses not to support that: corepack gets a vote on whether the install runs at
all. It downloads a package manager on a machine that is offline, verifies a
signature from behind a proxy that rewrites it, and shadows the pnpm already on
the PATH with a shim that reports a different version. What it buys is an
assertion about a version, and `.nvmrc` plus `pnpm-lock.yaml` already give that,
without a component in the middle that can refuse.

`engines` is the same policy reached another way. npm, pnpm and yarn warn or
refuse when the running Node falls outside the declared range, so the field is a
second place the install can be declined for a reason that belongs to the
machine, not to the project. The Node floor goes in `.nvmrc`, in the installer
and in CI, where a person reads it and nothing acts on it during an install.

State the package manager where a human reads it - the README, the contributing
guide, the CI job - not where a tool will act on it.

Guardrails: `pkg-no-corepack`, `pkg-no-engines`. The write path removes the
fields from a generated manifest before it checks it, so a model that writes
them gets a receipt for the cleaned file and not for what it sent.

## Quick Start

```bash
pnpm add -g pnpm    # Install pnpm itself
pnpm init            # Initialize project
pnpm add react       # Install dependency
pnpm run dev         # Run script
```

## pnpm-workspace.yaml

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

`packages` declares the workspace, and the same file carries the settings such
as `saveExact`, `strictDepBuilds`, `allowBuilds`, `minimumReleaseAge` and
`overrides`.

## Catalogs (optional)

A catalog keeps one version constant across workspace packages. It is optional,
not prescribed:

```yaml
# pnpm-workspace.yaml
catalog:
  react: 18.3.1
catalogs:
  legacy:
    react: 17.0.2
```

Reference an entry with the `catalog:` protocol (`"react": "catalog:"`, or
`"react": "catalog:legacy"` for a named catalog). Entries follow the exact
version rule (`pkg-exact-versions`). Guardrail `pkg-catalog-range` checks that
every `catalog` and `catalogs` entry is an exact version; a single-file
guardrail cannot compare a separate `package.json` against the workspace
catalog.

## Key Commands

| Command              | Description                                 |
| -------------------- | ------------------------------------------- |
| `pnpm add <pkg>`     | Install dependency                          |
| `pnpm add -D <pkg>`  | Install dev dependency                      |
| `pnpm add -g <pkg>`  | Install globally                            |
| `pnpm remove <pkg>`  | Uninstall                                   |
| `pnpm up`            | Update all dependencies                     |
| `pnpm up --latest`   | Update to latest versions                   |
| `pnpm audit --prod`  | Security audit of production dependencies   |
| `pnpm outdated`      | List outdated packages                      |
| `pnpm dlx <pkg>`     | Run a package without installing (like npx) |
| `pnpm exec <cmd>`    | Execute command in project context          |
| `pnpm fetch --prod`  | Fetch production packages from the lockfile |
| `pnpm dedupe`        | Collapse duplicate versions after upgrades  |
| `pnpm licenses list` | License inventory                           |

## Workspace Commands

```bash
pnpm --filter <package> add <pkg>    # Add dependency to specific workspace package
pnpm --filter <package> run <script> # Run script in specific package
pnpm run -r <script>                 # Run script in all packages
pnpm -r <script>                     # Short form for run in all packages
pnpm --filter "...{<package>}..." run build  # Run in package and its dependents
```

## Store Management

```bash
pnpm store status    # Check store integrity
pnpm store prune     # Remove orphaned packages from store
pnpm store path      # Show store path
```

## Dependency hygiene

Run `pnpm audit --prod` on a cadence and before a release. Run `pnpm dedupe`
after an upgrade burst, and `pnpm licenses list` when a license inventory is
required. Publishing and provenance stay with `rule-process-npm-release`.

## CI

```yaml
# .github/workflows/ci.yml - pnpm cache
steps:
  - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
    with:
      persist-credentials: false
  - uses: pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115 # v6.1.1
    with:
      version: 12.30.1
  - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
    with:
      cache: "pnpm"
  - run: pnpm install --frozen-lockfile
  - run: pnpm run build
  - run: pnpm run test
```

Use `pnpm install --frozen-lockfile` locally and in CI: a lockfile drift fails
instead of being silently regenerated.

## Docker

`pnpm fetch` needs only the lockfile and workspace file and fills the store, so
the dependency layer is reused until the lockfile changes:

```dockerfile
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch --prod
COPY . .
RUN pnpm install --offline --frozen-lockfile --prod
```

For a workspace package that deploys as a self-contained tree, use
`pnpm --filter=<package> --prod deploy <target>`. Set `nodeLinker: hoisted` in
`pnpm-workspace.yaml` explicitly only when a tool needs a hoisted layout. The
Dockerfile stays in `rule-devops-docker`; these are the pnpm steps.

## Monorepo Best Practices

- Use the `workspace:` protocol for internal dependencies - it resolves only to
  a local workspace package
- Run `pnpm install --frozen-lockfile` locally and in CI
- `pnpm rebuild` to rebuild native modules after a Node.js version change
- Keep settings in `pnpm-workspace.yaml`; `.npmrc` holds registry and auth only

## Migration from npm/yarn

```bash
# npm -> pnpm
npm install -g pnpm
pnpm import           # Generate pnpm-lock.yaml from package-lock.json / yarn.lock

# Specific migrations
rm -rf node_modules
pnpm install          # Fresh install with pnpm store
```

## See also

- [rule-toolchain-vite](../rule-toolchain-vite/SKILL.md) - Vite build tool
- [rule-devops-docker](../rule-devops-docker/SKILL.md) - Dockerfile conventions
- [rule-process-npm-release](../rule-process-npm-release/SKILL.md) - Publishing and provenance
- [rule-mcp](../rule/SKILL.md) - Central skill index
