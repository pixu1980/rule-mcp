---
name: rule-toolchain-turborepo
description: >-
  Use when orchestrating monorepos with Turborepo 2.x. Covers turbo.jsonc tasks, caching, environment inputs, filters and CI, remote caching, prune and migration.
tags:
  - "turborepo"
  - "turbo"
  - "monorepo"
  - "build-system"
  - "caching"
  - "parallel"
  - "toolchain"
  - "pnpm"
frameworks: [all]
inherits: [rule-toolchain]
guardrails: [turbo-tasks-key, turbo-outputs-declared, turbo-dev-not-cached, turbo-env-no-secrets]
---

# rule-toolchain-turborepo - Turborepo Monorepo Orchestration

## Overview

Turborepo is a build system for JavaScript/TypeScript monorepos. It caches task outputs, parallelizes execution, and only rebuilds tasks whose inputs changed.
This skill covers Turborepo 2.x (registry latest `turbo` 2.11.17 at verification). Turborepo owns the task graph and the cache only; the workspace and lockfile belong to [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md), tests to [rule-devops-testing](../rule-devops-testing/SKILL.md), and Dockerfiles to [rule-devops-docker](../rule-devops-docker/SKILL.md).

Docs: https://turborepo.dev/docs

## turbo.jsonc

```jsonc
{
  "$schema": "https://turborepo.dev/schema.json",
  "globalDependencies": ["tsconfig.json"],
  "globalEnv": ["NODE_ENV"],
  "remoteCache": {
    "signature": true,
  },
  "futureFlags": {
    "pruneIncludesGlobalFiles": true,
  },
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "inputs": ["$TURBO_DEFAULT$", "!README.md"],
      "outputs": ["dist/**"],
      "env": ["PUBLIC_API_*"],
    },
    "test": {
      "dependsOn": ["build"],
      "outputs": ["coverage/**"],
    },
    "lint": {
      "outputs": [],
    },
    "typecheck": {
      "dependsOn": ["^build"],
      "outputs": [],
    },
    "dev": {
      "cache": false,
      "persistent": true,
    },
    "deploy": {
      "cache": false,
    },
  },
}
```

- `tasks` is the only task map in 2.x; `pipeline` is not read.
- `turbo.jsonc` carries comments and the `$schema` URL for editor support.
- Root `package.json` and the package manager lockfile are always global inputs. Put other root files that affect every package, such as `tsconfig.json`, in `globalDependencies`.
- A cacheable task with no `outputs` caches only its logs. Turborepo restores the files the task declared and nothing else.

## Package manager declaration boundary

Turborepo 2.x requires a package manager declaration in root `package.json` (`devEngines.packageManager`, or the legacy `packageManager` field) to resolve a workspace. [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md) forbids both fields (`pkg-no-corepack`), and `"dangerouslyDisablePackageManagerCheck": true` only silences the error: in turbo 2.11.17 a pnpm workspace without the declaration then reported no monorepo and ran zero tasks. A Turborepo monorepo under that policy needs an explicit exception for the declaration; the escape suits a setup that does not rely on workspace discovery, not a pnpm workspace.

## package.json Scripts

```json
{
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint",
    "typecheck": "turbo run typecheck",
    "clean": "turbo run clean"
  }
}
```

## Cache Integrity

- **Outputs.** Declare `outputs` on `build`, coverage on `test`, and every artifact-producing task. An omitted or empty `outputs` array restores no files on a cache hit.
- **Global inputs.** The root `package.json`, `turbo.json`/`turbo.jsonc`, the lockfile and `globalDependencies` files miss the cache for every task when they change.
- **Environment.** `globalEnv` carries variables that affect every task; `env` carries task-specific names. Both accept wildcards and `!` negation, such as `PUBLIC_API_*`. A variable that changes the build and is not declared produces a stale cache hit.
- **Targeted inputs.** `inputs` replaces the default `.gitignore`-aware behavior; include `"$TURBO_DEFAULT$"` to keep the default inputs and add exclusions such as `"!README.md"`. `"$TURBO_ROOT$/tsconfig.json"` names a root file.
- **Non-deterministic tasks.** Deploys and tasks that must always run set `cache: false`.
- **Dev servers.** `persistent: true` keeps other tasks from depending on a long-running task; set `cache: false` beside it.

## Filters and CI

```bash
turbo run build --filter=@myapp/web
turbo run build test --affected
turbo run build --dry=json
turbo run build lint test --continue
turbo run build --concurrency=50%
```

- `--filter` selects packages; `--affected` selects packages changed between the base branch and `HEAD` (default `--filter=...[main...HEAD]`). `TURBO_SCM_BASE` and `TURBO_SCM_HEAD` override the comparison.
- `--affected` needs the commits between base and head: a shallow clone marks every package changed. With `actions/checkout`, use `fetch-depth: 0` and `filter: blob:none`.
- `--dry=json` prints the task graph and cache decisions without running tasks.
- `--continue` runs every task and reports the final exit code; without a value it is `always`, and `dependencies-successful` and `never` are the other options.
- `concurrency` is a `turbo.json` setting (default `"10"`, accepts a percentage) or `--concurrency`; lower it on small runners so parallel tasks do not exhaust memory.
- In CI, non-interactive output requires an explicit task list or `--filter`; `turbo run` with no configured tasks exits 1.

```yaml
# .github/workflows/ci.yml - Turborepo affected run
build:
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      with:
        fetch-depth: 0
        filter: blob:none
        persist-credentials: false
    - uses: pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115 # v6.1.1
      with:
        version: 12.30.1
    - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
      with:
        node-version: "24"
        cache: "pnpm"
    - run: pnpm install --frozen-lockfile
    - run: pnpm exec turbo run build test --affected --continue
```

## Remote Caching

Remote caching is provider-agnostic: any HTTP server that meets Turborepo's Remote Cache API specification works (the `v8` endpoints), including self-hosted servers. Vercel Remote Cache is one managed provider.

- **Self-hosted or custom providers.** Authenticate with `turbo login --manual` to supply the API URL, team and token. CI passes `TURBO_TOKEN` and `TURBO_TEAM` as secrets, never in a repository file.
- **Vercel managed path.** `pnpm dlx turbo login` then `pnpm dlx turbo link` links the repository to Vercel Remote Cache; it is one option, not the default.
- **Artifact integrity.** Set `remoteCache.signature: true` and provide `TURBO_REMOTE_CACHE_SIGNATURE_KEY`; uploaded artifacts carry an HMAC-SHA256 signature and downloads without a valid signature are a cache miss. `futureFlags.longerSignatureKey` enforces a 32-byte minimum key. This verifies integrity, not identity, and is defense in depth.

## Prune and Docker

```bash
turbo prune @myapp/web --docker
```

`turbo prune <package>` writes a partial monorepo to `out/` (or `--out-dir`) with the full source of the internal packages needed to build the target, a pruned lockfile and the root `package.json`. `--docker` splits the output into `full` and `json` directories for Docker builds; `--production` drops development dependencies. Files matched by `globalDependencies` are copied only when `futureFlags.pruneIncludesGlobalFiles` is enabled. The Dockerfile stays in [rule-devops-docker](../rule-devops-docker/SKILL.md); `pnpm deploy` produces a standalone package tree instead of a partial monorepo.

## Key Commands

```bash
pnpm exec turbo run build                    # Run build in dependency order
pnpm exec turbo run build test --affected    # Only tasks affected by the branch diff
pnpm exec turbo run lint --filter=@myapp/web # Run in one package
pnpm exec turbo run dev                      # Long-running dev tasks
pnpm dlx turbo prune @myapp/web --docker     # Partial monorepo for Docker
```

## Migration

### From Nx or Lerna

1. `pnpm add -D turbo`.
2. Remove `nx.json` or `lerna.json`; the package manager workspace (`pnpm-workspace.yaml`) is the workspace source.
3. Define the tasks in `turbo.jsonc` and point each package script at the task it runs.
4. Run `pnpm exec turbo run build`. See the Nx migration guide: https://turborepo.dev/docs/guides/migrating-from-nx

### Turborepo 1.x to 2.x

```bash
pnpm dlx @turbo/codemod migrate
```

- `pipeline` becomes `tasks`; a config that still has `pipeline` is not read.
- The codemod also updates the schema URL, renames `outputMode` to `outputLogs`, renames `experimentalUI` to `ui` and migrates `.env` globs; `pnpm dlx @turbo/codemod rename-pipeline` renames only that key.
- 2.x requires the package manager declaration described above; the disable flag only silences the check and left a pnpm workspace undetected in 2.11.17, so a monorepo needs the declaration.
- Follow the upgrade guide: https://turborepo.dev/docs/crafting-your-repository/upgrading

## See also

- [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md) - pnpm workspace, lockfile and manifest policy
- [rule-devops-testing](../rule-devops-testing/SKILL.md) - Test commands and CI gates
- [rule-devops-docker](../rule-devops-docker/SKILL.md) - Dockerfile conventions for pruned builds
- [rule-toolchain](../rule-toolchain/SKILL.md) - Shared bundler family rules
- [rule-mcp](../rule/SKILL.md) - Central skill index
