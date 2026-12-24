# 289: Parcel inlining policy puts an allowlist over every static process.env read

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: toolchain, parcel, bundler, environment, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

Parcel inlines every statically read process.env value into the bundle, including reads inside third-party code in node_modules. A name read in browser code is public whatever it is called, and a dynamic lookup does not work at all.

## Decision

Require a Parcel project to declare @parcel/transformer-js.inlineEnvironment in package.json, either a glob allowlist such as ["SENTRY_*"] or false to disable inlining. Never read a credential-looking process.env name in client code. Guard both with parcel-env-allowlist and parcel-no-client-secret-env; reuse pkg-exact-versions and pkg-no-engines for the manifest instead of copying them.

## Consequences

A Parcel manifest without an allowlist fails the rule with the config shape named. A secret-looking env read in client code fails before the bundle reaches a browser. A project can still disable inlining with false.

## What would end this

Parcel stops inlining process.env or ships a default allowlist. A project moves environment reads behind a server API instead of the bundle.

## Alternatives Considered

1. Inline every process.env read with no allowlist (rejected: third-party code can read any variable). Rely on naming discipline alone (rejected: an allowlist makes the boundary mechanical).
