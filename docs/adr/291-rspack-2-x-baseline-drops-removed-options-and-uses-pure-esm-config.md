# 291: Rspack 2.x baseline drops removed options and uses pure ESM config

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: toolchain, rspack, bundler, config, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

Rspack 2.x publishes pure ESM packages, removes experiments.css and builtins.html, drops the built-in analyzer and --analyze, changes devtool defaults and removes output.charset, module.unsafeCache, strictExportPresence and optimization.removeAvailableModules. The skill still showed those 1.x options.

## Decision

Base the skill on rspack.config.mjs in pure ESM with HtmlRspackPlugin, module.rules CSS types (css, css/auto, css/module, css/global), devtool as the source-map option, assets, splitChunks with idHint and documented profiling commands. Reject the removed options with rspack-no-experiments-css, rspack-html-plugin, rspack-devtool-not-sourcemap and rspack-no-bundler-analyzer, and point bundle analysis at Rsdoctor.

## Consequences

A copied template works on Rspack 2.x and fails on a removed option before the build does. Production source maps stay a private decision with devtool false by default. The family rules own env secrets, dev-server exposure, target, IO, source maps and pinned dependencies, and this skill links them.

## What would end this

Rspack reintroduces one of the removed options or changes the config module format. A later major moves the CSS or source-map settings again.

## Alternatives Considered

1. Keep 1.x examples with migration notes in prose (rejected: copied config breaks on 2.x). Support both lines (rejected: the config shape differs in ways a single example cannot show).
