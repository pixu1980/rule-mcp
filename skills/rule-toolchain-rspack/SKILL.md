---
name: rule-toolchain-rspack
description: >-
  Use when configuring Rspack 2.x as the build tool. Covers rspack.config.mjs in pure ESM, CSS, bundle optimization, split chunks, asset modules, type checking, profiling and 1.x to 2.x migration.
tags:
  - "rspack"
  - "build-tool"
  - "bundler"
  - "toolchain"
  - "frontend"
frameworks: [all]
inherits: [rule-toolchain]
guardrails: [rspack-no-experiments-css, rspack-html-plugin, rspack-devtool-not-sourcemap, rspack-no-bundler-analyzer]
---

# rule-toolchain-rspack - Rspack Build Toolchain

## Overview

Rspack is a Rust-based bundler compatible with webpack 5 APIs and plugin ecosystem.
This skill covers Rspack 2.x (registry latest `@rspack/core` 2.3.7 at verification; Node 20.19+ or 22.12+). The 2.x packages are pure ESM.

Official docs: https://rspack.rs/llms.txt (v2) - https://v1.rspack.rs/llms.txt (v1)

## Rspack Configuration (rspack.config.mjs)

```javascript
import { rspack } from "@rspack/core";

const isProduction = process.env.NODE_ENV === "production";

export default {
  entry: { main: "./src/index.js" },
  output: {
    path: "./dist",
    filename: "[name].[contenthash].js",
    publicPath: "/",
  },
  mode: isProduction ? "production" : "development",
  devtool: isProduction ? false : "cheap-module-source-map",
  module: {
    rules: [
      {
        test: /\.css$/i,
        type: "css/auto",
      },
      {
        test: /\.(?:js|mjs|jsx|ts|tsx)$/,
        exclude: [/node_modules/],
        loader: "builtin:swc-loader",
        options: {
          detectSyntax: "auto",
          jsc: { transform: { react: { runtime: "automatic" } } },
        },
      },
      {
        test: /\.(png|jpe?g|gif|svg|woff2?)$/i,
        type: "asset/resource",
      },
    ],
  },
  plugins: [new rspack.HtmlRspackPlugin({ template: "./src/index.html" })],
  optimization: {
    splitChunks: {
      chunks: "all",
    },
  },
};
```

- `HtmlRspackPlugin` replaced `builtins.html`; pass `template` for your own HTML file, or rely on the built-in template.
- `target` is omitted on purpose: it defaults to `browserslist` when configured, otherwise `web`. Declare it only when the project deviates from that default.
- `devtool` is the source-map option. In 2.x its defaults are `cheap-module-source-map` in development and `false` in production under `@rspack/cli`.
- `output.path` and `output.publicPath` are declared explicitly.

## CLI

With `@rspack/cli` installed:

- `rspack dev` - local development server with HMR
- `rspack build` - production build
- `rspack preview` - local production preview

`@rspack/cli` 2.x no longer depends on `@rspack/dev-server`: install it manually when `rspack dev` or `rspack preview` needs it.

## CSS Strategy

CSS works by default in 2.x; there is no `experiments.css` flag. Select the behavior in `module.rules` with one of the four types:

| Type         | Behavior                                                                  |
| ------------ | ------------------------------------------------------------------------- |
| `css`        | Plain CSS, no CSS Modules features                                        |
| `css/auto`   | Auto-detect: `*.module.css` / `*.modules.css` are Modules, the rest plain |
| `css/module` | Force CSS Modules with local scope by default                             |
| `css/global` | CSS Modules with global scope by default                                  |

```javascript
module: {
  rules: [
    { test: /\.css$/i, type: "css/auto" },
    { test: /\.global\.css$/i, type: "css/global" },
  ],
}
```

- **Default export type.** Built-in CSS uses `exportType: "link"` and emits stylesheet output; `text`, `css-style-sheet` and `style` change what JavaScript receives.
- **Lightning CSS.** `builtin:lightningcss-loader` replaces `postcss-loader` and autoprefixer for syntax downgrade and vendor prefixing with `targets` options. It requires standards-compliant CSS.
- **Preprocessors.** `sass-loader` with `sass-embedded` (`api: "modern-compiler"`) and `less-loader`, only when the project already uses them; keep `type: "css/auto"` or `"css"` on the rule.
- **Extraction.** Built-in CSS already emits CSS files through `exportType: "link"`. `CssExtractRspackPlugin` is for the `css-loader` path (webpack migration, replacing `mini-css-extract-plugin`): `rspack.CssExtractRspackPlugin.loader` plus `css-loader` with `type: "javascript/auto"`. It cannot be combined with the built-in CSS types.
- **Tailwind.** Tailwind v4 uses `@tailwindcss/webpack` with `type: "css"` and `@import "tailwindcss"`; an older Tailwind goes through its PostCSS plugin with `postcss-loader`. Do not copy Vite-specific setup into an Rspack config.

## Bundle Optimization

- Prefer dynamic `import()` for non-critical code paths
- Keep `target` at its default unless real compatibility requirements differ
- Avoid `style-loader` injection when the built-in CSS or `CssExtractRspackPlugin` path fits
- Production source maps are a decision: `devtool: false` by default, `source-map` or `hidden-source-map` only when maps are stored privately

## Code Splitting (splitChunks)

### Route-level split

```javascript
function openSettings() {
  return import("./routes/settings.js");
}
```

Dynamic `import()` creates an async chunk without a `splitChunks` rule.

### Default production baseline

```javascript
optimization: {
  splitChunks: {
    chunks: "all",
  },
}
```

### Split a large shared chunk

```javascript
optimization: {
  splitChunks: {
    chunks: "all",
    maxSize: 200_000,
  },
}
```

### Named vendor chunk (only when cache reuse across routes is intentional)

```javascript
optimization: {
  splitChunks: {
    cacheGroups: {
      vendors: {
        test: /[\\/]node_modules[\\/]/,
        chunks: "all",
        idHint: "vendors",
        priority: 10,
      },
    },
  },
}
```

**Warning**: fixed `name` merges all matching modules into one chunk, increasing coupling between routes. Leave `name` unset and use `idHint` for filename identity.

### Key rules

1. `splitChunks` only changes chunk topology - it does NOT affect JS execution order or tree shaking
2. `maxSize` is safer than broad manual vendor buckets for reducing chunk size
3. Keep default cache groups (`default`, `defaultVendors`) unless there's a concrete reason to replace them
4. `chunks: "all"` deduplicates across both initial and async chunks without loading unnecessary modules

## Type Checking

Decision rule: `ts-checker-rspack-plugin` in development for fast feedback, and `tsc --noEmit` (or `vue-tsc --noEmit`) as the CI gate. `builtin:swc-loader` transpiles only and never type checks. A project that wants one mechanism uses `tsc`; the plugin never replaces the CI gate. In build mode the plugin blocks until type checking finishes, so use its incremental mode when checking slows the build.

## Asset Management

- Import source-managed assets from project source directories, not from `public`
- Reference `public` files by absolute URL path
- Prefer asset modules (`asset`, `asset/resource`, `asset/inline`, `asset/source`) over legacy loaders
- Declare `output.assetModuleFilename` when hashed or named asset files matter, for example `assets/[name].[contenthash][ext]`
- `output.publicPath` sets the URL prefix the browser requests assets from

## Profiling and Debugging

```bash
RSPACK_PROFILE=ALL rspack build
RSPACK_PROFILE=info RSPACK_TRACE_LAYER=logger RSPACK_TRACE_OUTPUT=log.txt rspack build
RSPACK_TRACE_LAYER=perfetto RSPACK_TRACE_OUTPUT=perfetto.pftrace rspack build
```

- `RSPACK_PROFILE` accepts `OVERVIEW` (default), `ALL`, a level such as `trace` or `info`, or comma-separated filter directives.
- `RSPACK_TRACE_LAYER` selects the `logger` layer (JSON Lines) or `perfetto`; the `perfetto` layer requires `@rspack-debug/core`.
- `RSPACK_TRACE_OUTPUT` writes to a relative path inside `.rspack-profile-${timestamp}-${pid}/`, an absolute path, or `stdout`/`stderr` for the logger. The default is `rspack.log` or `rspack.pftrace` in that folder; open `.pftrace` in ui.perfetto.dev.
- The built-in `webpack-bundler-analyzer` and `--analyze` flag are removed; use Rsdoctor for bundle analysis.

## Migration: Rspack 1.x to 2.x

1. Upgrade `@rspack/core`, `@rspack/cli`, `@rspack/dev-server` and `@rspack/plugin-react-refresh` to 2.x; Node must be 20.19+ or 22.12+.
2. Packages are pure ESM (CommonJS builds removed); the config is `rspack.config.mjs`. Install `@rspack/dev-server` manually for `rspack dev` and `rspack preview`.
3. Remove `experiments.css`; configure `type` in `module.rules` instead.
4. Replace `builtins.html` with `new rspack.HtmlRspackPlugin()`; the plugin's `sri` option moved to `SubresourceIntegrityPlugin`.
5. Remove `output.charset`, `module.unsafeCache`, `module.parser.javascript.strictExportPresence` and `optimization.removeAvailableModules`; `exportsPresence` now defaults to `error`.
6. `--analyze` and the built-in `webpack-bundler-analyzer` are gone; use Rsdoctor.
7. `experiments.pureFunctions` is the new opt-in for function-level tree shaking.
8. Follow the official guide: https://rspack.rs/guide/migration/rspack_1.x

## Source Maps and Security

- `devtool: false` is the production default; enable `source-map` or `hidden-source-map` only when maps are stored privately.
- Do not publish `.map` files to public servers or CDNs without an access decision.

## Shared family rules

Cross-bundler rules - env secrets, dev-server exposure, target, IO, source maps and pinned dependencies - live in [rule-toolchain](../rule-toolchain/SKILL.md) and [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md). This skill shows only the Rspack options.

- **Dev server.** `devServer.allowedHosts` defaults to `"auto"` (localhost and the configured host). List explicit hostnames such as `["app.example.test", ".example.test"]`; never set `"all"`, which disables host checking and opens DNS rebinding.

## See also

- [rule-toolchain](../rule-toolchain/SKILL.md) - Shared bundler family rules
- [rule-toolchain-vite](../rule-toolchain-vite/SKILL.md) - Vite build tool (alternative bundler)
- [rule-toolchain-parcel](../rule-toolchain-parcel/SKILL.md) - Parcel zero-config bundler
- [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md) - Package management
- [rule-styleguide-typescript](../rule-styleguide-typescript/COMPILER.md) - TypeScript config
- [rule-mcp](../rule/SKILL.md) - Central skill index
