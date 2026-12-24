# Upgrade Turborepo 1.x to 2.x

1. Run the codemod:

   ```bash
   pnpm dlx @turbo/codemod migrate
   ```

   It updates `turbo.json` for the 2.x changes, including the schema URL, and
   renames `pipeline` to `tasks`, `outputMode` to `outputLogs` and
   `experimentalUI` to `ui`. `pnpm dlx @turbo/codemod rename-pipeline` renames
   only the task map key.

2. A config that still uses `pipeline` is not read in 2.x; keep `tasks`.
3. Turborepo 2.x requires a package manager declaration in root `package.json`
   (`devEngines.packageManager` or the legacy `packageManager`). Where the
   repository policy forbids both fields (`pkg-no-corepack`), note that
   `"dangerouslyDisablePackageManagerCheck": true` only silences the check: in
   turbo 2.11.17 it left a pnpm workspace undetected (zero tasks), so a
   monorepo needs an explicit exception for the declaration.
4. Root `package.json`, `turbo.json` and the lockfile are always global inputs.
   Put other root files that affect every package in `globalDependencies`, and
   keep the repository root as light as possible.
5. Declare environment inputs in `env` and `globalEnv`; put credentials in
   `passThroughEnv` or `globalPassThroughEnv` instead. Drop `--env-mode` once
   the keys cover the scripts.
6. Run `pnpm exec turbo run build` and the test suite, then commit.
