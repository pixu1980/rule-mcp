---
name: rule-toolchain-vite
description: >-
  Use when configuring Vite 8 as the build tool. Covers vite.config.ts, environment variables and secrets, build defaults and codeSplitting, dev-server security, library and SSR builds, and the Vite 7 to 8 upgrade.
tags:
  - "vite"
  - "build-tool"
  - "bundler"
  - "toolchain"
  - "frontend"
frameworks: [all]
inherits: [rule-toolchain]
guardrails: [vite-no-public-secret, vite-host-local]
---

# rule-toolchain-vite - Vite Build Toolchain

## Overview

Vite is the build tool and development server for modern frontend projects.
This skill covers Vite 8 (registry latest 8.4.6 at verification; Node 20.19+ or 22.12+; ESM only), which ships Rolldown and Oxc in place of Rollup and esbuild.
Vite owns the build and environment only: tests live in [rule-devops-testing](../rule-devops-testing/SKILL.md), dependencies in [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md), and the shared bundler contract in [rule-toolchain](../rule-toolchain/SKILL.md) (ADR 269).

## Vite Configuration (vite.config.ts)

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    // localhost by default; expose only with server.allowedHosts
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: "vendor", test: /node_modules/ }],
        },
      },
    },
  },
});
```

- `build.target` defaults to `baseline-widely-available` (`chrome111`, `edge111`, `firefox114`, `safari16.4`, `ios16.4` for the 8.x major). Do not override it without a documented reason.
- `build.minify` defaults to `"oxc"` for the client build and `false` for SSR; `build.minify: "esbuild"` is deprecated and will be removed. CSS minification is Lightning CSS by default.
- `build.rolldownOptions` is the canonical hook. `build.rollupOptions` is a deprecated alias; new configs do not use it.
- `build.sourcemap` defaults to `false`; enable it only where the project stores and protects the maps.

## Vite Environment Variables

- Only non-secret values carry the `VITE_` prefix. Every `VITE_*` value is statically replaced and bundled into the client, so an API key or token there is public.
- `envPrefix` changes the prefix and widens what reaches the client; document any change.
- `vite-env.d.ts` types the variables; runtime validation (for example Zod) stays at the boundary.

```typescript
// src/vite-env.d.ts
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

```dotenv
# .env.example - tracked
VITE_API_BASE_URL=http://localhost:3000
```

Mode precedence: `.env`, `.env.local`, `.env.[mode]`, `.env.[mode].local`. Mode-specific files override generic ones, an existing environment variable overrides every file, and `*.local` stays in `.gitignore`.

## Vite Build Optimization

- Use `build.rolldownOptions.output.codeSplitting.groups` for vendor splitting, for example a `node_modules` group. The object form of `manualChunks` is removed and the function form is deprecated; new configs use `codeSplitting`.
- `build.modulePreload` defaults to `{ polyfill: true }`. Disable the polyfill only for a modern-only target where the change is measured; library mode does not apply it.
- `build.assetsInlineLimit` defaults to 4096 bytes and is ignored in library mode; `build.cssCodeSplit` defaults to `true` (and `false` in library mode).
- Keep `build.target` at its default and minification on the current Oxc default.

## Dev-server Security

- `server.host` defaults to `"localhost"`. Setting `host: true` or `0.0.0.0` listens on all interfaces, including LAN and public addresses.
- Exposing the server requires an explicit `server.allowedHosts` list. It defaults to `[]` (localhost, `.localhost` and IP addresses are allowed); `allowedHosts: true` allows any host and is never set. A leading dot matches subdomains (`.example.test`).
- Keep `server.fs.allow` at the workspace/project root (strict is enabled by default) so the dev server does not serve arbitrary files.
- Use `server.proxy` so the browser stays same-origin against the API. `server.cors` defaults to localhost origins; setting `true` lets any website read the dev server and is not an option.

```typescript
server: {
  port: 3000,
  // LAN access opts into an explicit host list:
  // host: true,
  // allowedHosts: ["dev.example.test"],
  proxy: {
    "/api": { target: "http://localhost:8080", changeOrigin: true },
  },
},
```

## Library Mode and SSR

- Library builds use `build.lib` with `entry`, `name` and `fileName`; externalize peer dependencies in `build.rolldownOptions.external` so they are not bundled into the library.
- Library mode defaults `build.cssCodeSplit` to `false` and always inlines assets, ignoring `assetsInlineLimit`.
- SSR builds run with `vite build --ssr src/entry-server.js`. Dependencies are externalized by default except linked packages; `ssr.external` externalizes more, `ssr.noExternal` bundles listed dependencies, and `ssr.target` is `"node"` by default or `"webworker"`.
- Keep peer dependencies externalized in server entries too, so the SSR bundle does not pack a second copy of a framework.

## Plugin Policy

- Use official or verified plugins, pinned by exact version (`pkg-exact-versions`).
- Prefer native/Oxc-backed plugins. `@vitejs/plugin-react` v6 uses Oxc for React Refresh, so Babel is no longer a dependency; React Compiler is an explicit opt-in with `reactCompilerPreset` and `@rolldown/plugin-babel`.
- Confirm Rolldown/Rollup API compatibility before a major upgrade; registry.vite.dev lists Vite, Rolldown and Rollup plugins.

## Upgrade: Vite 7 to Vite 8

1. Node 20.19+ or 22.12+ (same as Vite 7); Vite is ESM only.
2. Vite 8 uses Rolldown and Oxc instead of Rollup and esbuild. `build.rollupOptions` is a deprecated alias of `build.rolldownOptions`; `optimizeDeps.esbuildOptions` is converted to `optimizeDeps.rolldownOptions` and deprecated.
3. `build.minify: "esbuild"` is deprecated; Oxc is the default, and esbuild is now an optional dependency you install only if a plugin calls `transformWithEsbuild`.
4. Default browser targets moved to Chrome 111, Edge 111, Firefox 114 and Safari 16.4 (Baseline Widely Available as of 2026-01-01).
5. The object form of `output.manualChunks` is removed and the function form is deprecated; migrate to Rolldown's `codeSplitting` option.
6. `@vitejs/plugin-react` v6 replaces Babel with Oxc for React Refresh; Lightning CSS is a normal dependency and CSS minification may slightly change bundle size.
7. Migration guide: https://vite.dev/guide/migration

## See also

- [rule-devops-testing](../rule-devops-testing/SKILL.md) - Vitest and test configuration
- [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md) - Exact pins and the manifest policy
- [rule-toolchain](../rule-toolchain/SKILL.md) - Shared bundler family rules (ADR 269)
- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
