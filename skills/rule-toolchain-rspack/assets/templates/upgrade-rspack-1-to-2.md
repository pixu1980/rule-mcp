# Upgrade Rspack 1.x to 2.x

1. Upgrade `@rspack/core`, `@rspack/cli`, `@rspack/dev-server` and
   `@rspack/plugin-react-refresh` to 2.x. Node must be 20.19+ or 22.12+.
2. Packages are pure ESM in 2.x; use `rspack.config.mjs`. Install
   `@rspack/dev-server` manually for `rspack dev` and `rspack preview`.
3. Delete `experiments.css`; configure `type: "css/auto"` (or `css`,
   `css/module`, `css/global`) in `module.rules`.
4. Replace `builtins.html` with `new rspack.HtmlRspackPlugin({ template })`.
   The plugin `sri` option moved to `SubresourceIntegrityPlugin`.
5. Remove `output.charset`, `module.unsafeCache`,
   `module.parser.javascript.strictExportPresence` and
   `optimization.removeAvailableModules`. `exportsPresence` now defaults to
   `error`; set `"auto"` to restore the old warning.
6. Remove `--analyze` and the built-in `webpack-bundler-analyzer`; use Rsdoctor.
7. `experiments.pureFunctions` is the opt-in for function-level tree shaking.
8. Run `rspack build` and the test suite, then commit.
