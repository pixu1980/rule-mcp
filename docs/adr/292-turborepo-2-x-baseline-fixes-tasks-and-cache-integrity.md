# 292: Turborepo 2.x baseline fixes tasks and cache integrity

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: toolchain, turborepo, monorepo, caching, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

Turborepo 2.x replaced pipeline with tasks, reads turbo.jsonc, and hashes declared inputs and environment names. A cacheable task with no outputs restores nothing, a persistent dev task must not be cached, and 2.x expects a package manager declaration that conflicts with the pkg-no-corepack policy.

## Decision

Base the skill on turbo.jsonc with tasks, globalDependencies for extra root inputs, env/globalEnv for hashed environment names, explicit outputs on cacheable tasks (an empty array for log-only tasks), cache false beside persistent true, and remoteCache.signature with TURBO_REMOTE_CACHE_SIGNATURE_KEY for artifact integrity. Keep remote caching provider-agnostic with TURBO_TOKEN and TURBO_TEAM in CI, and require full git history for --affected. Where pkg-no-corepack forbids devEngines.packageManager, set dangerouslyDisablePackageManagerCheck true in turbo.json. Guard the shape with turbo-tasks-key, turbo-outputs-declared and turbo-dev-not-cached (Tier A), and turbo-env-no-secrets (Tier B).

**Amendment 2026-12-24 (fixture verification):** `dangerouslyDisablePackageManagerCheck: true` only silences the missing declaration error. With turbo 2.11.17, a pnpm workspace without `devEngines.packageManager` or `packageManager` reported no monorepo and ran zero tasks even with `pnpm-workspace.yaml` and the lockfile present. A Turborepo monorepo under `pkg-no-corepack` needs an explicit exception for the package manager declaration.

## Consequences

A 1.x pipeline config fails the guardrail with the codemod command named. A cacheable task without outputs fails before a silent empty restore. A secret-looking env name surfaces as a hash-input risk. A repository under the pnpm policy can still run Turborepo with lockfile discovery.

## What would end this

Turborepo reintroduces pipeline or changes the cache input or signature settings. A project adopts a remote cache whose signature policy differs.

## Alternatives Considered

1. Keep pipeline examples and note the rename in prose (rejected: 2.x does not read pipeline). Rely on Turbo defaults with no outputs or env keys (rejected: stale and empty caches pass silently).
