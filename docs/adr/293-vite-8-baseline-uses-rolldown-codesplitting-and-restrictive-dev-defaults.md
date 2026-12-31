# 293: Vite 8 baseline uses Rolldown codeSplitting and restrictive dev defaults

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: toolchain, vite, bundler, frontend, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

Vite 8 ships Rolldown and Oxc instead of Rollup and esbuild. The object form of manualChunks is removed, build.rollupOptions is a deprecated alias, build.minify: esbuild is deprecated and server.host true listens on all interfaces, while any VITE_ variable is bundled publicly.

## Decision

Base the skill on Vite 8 with build.rolldownOptions.output.codeSplitting.groups, the default baseline-widely-available target and Oxc minifier, sourcemap false unless maps are protected, server.host localhost with an explicit allowedHosts list before exposure, dev proxy instead of CORS, and no secret under the VITE_ prefix. Guard the secret with vite-no-public-secret and the exposed host with vite-host-local. ADR 269 owns the bundler-family contract, rule-devops-testing owns tests and rule-toolchain-pnpm owns pinned dependencies.

## Consequences

A secret VITE_ variable fails the guardrail before it lands in the client bundle. An exposed dev server without an explicit allowedHosts list fails. A config that still carries deprecated aliases or removed manualChunks migrates to rolldownOptions and codeSplitting.

## What would end this

Vite changes the codeSplitting, minifier or server option shape again. A project standard allows a different dev-server exposure policy.

## Alternatives Considered

1. Keep Rollup-era manualChunks and host true examples (rejected: removed or unsafe in Vite 8). Allow secrets with the VITE_ prefix (rejected: they are public in the bundle).
