# Upgrade Vite 7 to Vite 8

1. Keep Node at 20.19+ or 22.12+; Vite 8 is ESM only.
2. Upgrade `vite` to 8.x and `@vitejs/plugin-react` to v6. The React plugin uses
   Oxc for React Refresh and no longer depends on Babel; React Compiler is an
   explicit opt-in through `reactCompilerPreset` and `@rolldown/plugin-babel`.
3. Rename `build.rollupOptions` to `build.rolldownOptions` (the old name is a
   deprecated alias) and `optimizeDeps.esbuildOptions` to
   `optimizeDeps.rolldownOptions` (the old object is converted automatically and
   deprecated).
4. Replace the object form of `output.manualChunks` (removed) and migrate the
   deprecated function form to Rolldown's `codeSplitting` option:

   ```typescript
   build: {
     rolldownOptions: {
       output: {
         codeSplitting: {
           groups: [{ name: "vendor", test: /node_modules/ }],
         },
       },
     },
   }
   ```

5. Remove `build.minify: "esbuild"`; Oxc is the default minifier and
   Lightning CSS minifies CSS. Install `esbuild` only when a plugin still calls
   `transformWithEsbuild`.
6. Review the default browser targets: Chrome 111, Edge 111, Firefox 114 and
   Safari 16.4 (Baseline Widely Available as of 2026-01-01).
7. Check plugin compatibility on registry.vite.dev, then run the build and test
   suite. Migration guide: https://vite.dev/guide/migration
