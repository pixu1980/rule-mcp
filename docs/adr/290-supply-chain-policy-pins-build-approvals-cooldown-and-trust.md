# 290: Supply-chain policy pins build approvals, cooldown and trust

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: toolchain, pnpm, supply-chain, security, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

An install runs dependency build scripts and resolves freshly published versions. pnpm 12 moved the settings to pnpm-workspace.yaml, replaced the onlyBuiltDependencies family with allowBuilds, and measures minimumReleaseAge in minutes with a 1440 default.

## Decision

Set strictDepBuilds: true and list every approved package in allowBuilds (true or false); never set dangerouslyAllowAllBuilds. Set minimumReleaseAge explicitly at 1440 minutes or higher, trustPolicy: no-downgrade, and verifyDepsBeforeRun: error in the workspace template. Keep all settings in pnpm-workspace.yaml and leave .npmrc to registry, auth, TLS, proxy and local-address settings. Extend pkg-exact-versions to overrides and catalog entries, and guard the policy with pkg-allow-builds (Tier A), pkg-minimum-release-age and pkg-catalog-range (Tier B).

## Consequences

An install fails on an unreviewed package build script until allowBuilds names it. A fresh or downgraded release waits for the cooldown and trust check. A catalog range fails before it spreads to every package using it. The Tier B rules may stay advisory where a project chooses its own policy.

## What would end this

pnpm changes the build approval or cooldown settings again. A project moves package management to a manager with a different policy surface.

## Alternatives Considered

1. Rely on pnpm defaults with no allowBuilds map (rejected: an unreviewed build script is a silent risk). Put settings in .npmrc (rejected: pnpm 12 ignores it there).
