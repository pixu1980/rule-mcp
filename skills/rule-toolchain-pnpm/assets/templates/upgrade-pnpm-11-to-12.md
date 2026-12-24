# Upgrade a workspace from pnpm 11 to 12

1. Install pnpm 12 and run `pnpm install --frozen-lockfile`.
2. Move settings from `.npmrc` to `pnpm-workspace.yaml`: `saveExact`,
   `strictDepBuilds`, `allowBuilds`, `minimumReleaseAge`, `trustPolicy` and
   `verifyDepsBeforeRun`. `.npmrc` keeps only registry, auth, TLS, proxy and
   `local-address` settings.
3. Replace the removed build settings with `allowBuilds`:

   ```yaml
   # before (pnpm 11, removed)
   onlyBuiltDependencies:
     - electron
   neverBuiltDependencies:
     - core-js
   # after (pnpm 12)
   allowBuilds:
     electron: true
     core-js: false
   ```

   `onlyBuiltDependenciesFile`, `ignoredBuiltDependencies` and `ignoreDepScripts`
   are removed as well.

4. Delete `auto-install-peers`: it is `true` by default since pnpm 8.
5. Delete a root `package.json` `workspaces` field: pnpm reads
   `pnpm-workspace.yaml` only.
6. Commit the lockfile changes and verify with `pnpm install --frozen-lockfile`.
