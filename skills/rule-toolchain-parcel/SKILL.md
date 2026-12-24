---
name: rule-toolchain-parcel
description: >-
  Use when building applications with the Parcel 2.x bundler. Covers zero-config setup, entry points, environment inlining, dev-server security, targets, assets, and production builds.
tags:
  - "parcel"
  - "bundler"
  - "zero-config"
  - "build-tool"
  - "toolchain"
  - "frontend"
frameworks: [all]
inherits: [rule-toolchain]
guardrails: [parcel-env-allowlist, parcel-no-client-secret-env]
---

# rule-toolchain-parcel - Parcel Bundler

## Overview

Parcel is a zero-configuration web application bundler on the 2.x line (2.16.4 on the registry at verification). It requires no configuration file to start - it just works. Built-in support for TypeScript, JSX, CSS modules, images, and more.

## Quick Start

```bash
pnpm add -D parcel
```

Entry point convention: `src/index.html` is the default entry. Parcel automatically resolves all assets from the HTML file.

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <title>App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./index.tsx"></script>
  </body>
</html>
```

## package.json Scripts

```json
{
  "scripts": {
    "dev": "parcel src/index.html --host 127.0.0.1 --no-cors --port 3000",
    "build": "parcel build src/index.html",
    "preview": "parcel build src/index.html && pnpm dlx serve dist"
  }
}
```

The preview script uses `pnpm dlx`, never `npx`.

## Targets (browserslist and targets)

Set browser support with `browserslist` and named outputs with `targets`. Never add a top-level `engines` field: `rule-toolchain-pnpm` rejects it with `pkg-no-engines`.

```json
{
  "browserslist": "> 0.5%, last 2 versions, not dead",
  "targets": {
    "default": { "distDir": "dist" }
  }
}
```

A named target can carry its own nested `engines` when it needs a different environment, for example `targets.legacy.engines.browsers`. Each target writes to `dist/<name>` unless `distDir` names another folder.

## Configuration (parcelrc)

Parcel supports `.parcelrc` for extending the default pipeline, but 95% of projects need zero config. Only create `.parcelrc` when adding custom transformers or optimizers.

```json
{
  "extends": "@parcel/config-default",
  "transformers": {
    "*.svg": ["@parcel/transformer-svg-react"]
  }
}
```

## Dev-server security

The Parcel dev server listens on all interfaces and allows cross-origin requests by default. Keep the default script local with `--host 127.0.0.1` and `--no-cors`; exposing the server on the LAN or opening CORS is an explicit opt-in. Use `.proxyrc` (`.proxyrc.json`, `.proxyrc.js`, `.proxyrc.ts`) for an API proxy that keeps the browser same-origin. Add `--https` for a self-signed certificate, or `--cert` and `--key` for a custom one. The toolchain family owns this policy; these are the Parcel flags.

## Key Features

- **Zero config**: no config file needed for most projects
- **Fast builds**: multicore compilation, file system cache
- **Automatic transformation**: TypeScript, JSX, CSS modules, PostCSS, images
- **Code splitting**: automatic with dynamic `import()`
- **Hot Module Replacement**: built-in dev server with HMR
- **Tree shaking**: production builds remove dead code

## Environment Variables

Parcel inlines every statically read `process.env.X` at build time, including destructuring such as `const { API_URL } = process.env`. A variable read in code that ships to the browser is public, whatever its name, so never read a credential or secret from `process.env` in client code. Dynamic access (`process.env[name]`) is not supported.

Keep an allowlist in `package.json` so only the intended names enter the bundle, which also stops third-party code in `node_modules` from reading other variables:

```json
{
  "@parcel/transformer-js": {
    "inlineEnvironment": ["SENTRY_*"]
  }
}
```

Set `inlineEnvironment` to `false` to disable inlining entirely.

`.env` files in the project root load into the build: `.env`, `.env.development`, `.env.production`, and `.env.local` (ignored when `NODE_ENV=test`), with environment-specific and local overrides. `NODE_ENV` is `production` under `parcel build` and `development` otherwise unless set explicitly.

Access in code:

```javascript
process.env.MY_API_URL;
```

## Assets and default transformations

Parcel handles common assets with zero config:

- **Images**: resize and convert through query parameters (`image.jpg?as=webp&width=400`), and lossless JPEG/PNG optimization in production builds.
- **SVG**: minified as an asset, embedded in HTML, or imported as JSX with `@parcel/transformer-svg-react`.
- **Fonts**: referenced from CSS, bundled and content-hashed like other assets.

When a file must ship byte-for-byte, map its glob to `@parcel/transformer-raw` in `.parcelrc` to exclude it from the default transformation:

```json
{
  "extends": "@parcel/config-default",
  "transformers": {
    "*.png": ["@parcel/transformer-raw"]
  }
}
```

## Production Build

```bash
parcel build src/index.html
```

Output goes to `dist/`. Optimizations applied automatically:

- Minification (SWC, lightningcss, oxvg, HTML)
- Tree shaking and scope hoisting
- Code splitting
- Image optimization and lossless compression
- Content hashing in filenames

Scope hoisting concatenates modules into one scope, which makes tree shaking and minification effective; `--no-scope-hoist` disables it. `--no-optimize` turns off minification and other optimizations, and `--no-source-maps` disables source maps. Use `--dist-dir <dir>` for another output folder.

Cache `.parcel-cache` in CI and restore it before the build so builds stay incremental; `--cache-dir` moves the folder and `--no-cache` stops reading it. Use `--reporter @parcel/reporter-bundle-analyzer` or `--detailed-report` when bundle size regresses.

## Known issue (pnpm)

pnpm can resolve `@lezer/lr` 1.4.14 alongside `@mischnic/json-sourcemap` 0.1.1, and a build then fails with "Undefined dialect json specified". Pin `@lezer/lr` 1.4.9 through `overrides` in `pnpm-workspace.yaml` when this error appears.

## Migrating from Vite

| Feature     | Vite           | Parcel              |
| ----------- | -------------- | ------------------- |
| Config file | vite.config.ts | None needed         |
| Dev server  | vite           | Built-in            |
| HMR         | Built-in       | Built-in            |
| TypeScript  | esbuild        | Built-in            |
| CSS modules | *.module.css   | *.module.css        |
| Build speed | Fast (esbuild) | Fastest (multicore) |

## Guardrails owned elsewhere

Pinning `parcel` in `devDependencies` is enforced by `pkg-exact-versions`, and the top-level `engines` ban is enforced by `pkg-no-engines`, both owned by [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md). This skill does not duplicate them.

## See also

- [rule-toolchain-vite](../rule-toolchain-vite/SKILL.md) - Vite build tool
- [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md) - Exact pins and the `engines` ban
- [rule-mcp](../rule/SKILL.md) - Central skill index
