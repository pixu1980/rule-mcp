# Migrate a legacy .eslintrc to flat config

1. Convert the config with the official migrator:

   ```bash
   pnpm dlx @eslint/migrate-config .eslintrc.json
   ```

   It writes `eslint.config.mjs`, migrates `.eslintignore`, and targets ESLint 10
   by default. Add `--gitignore` to fold `.gitignore` patterns in, or
   `--target-version 9` for ESLint 9.

2. Upgrade the plugins and remove CLI-only flags such as `--ext`, which becomes
   a `files` entry in the config.
3. Replace old plugin wrappers with each plugin's flat config. Keep `FlatCompat`
   from `@eslint/eslintrc` only when the plugin ships no flat config; the 3.3.7
   package peers on ESLint 9, so verify that fallback on ESLint 10.
4. Move formatting to Prettier or Biome. Delete formatting rules (`quotes`,
   `semi`, `indent`, `comma-dangle`) from the ESLint config.
5. Delete `.eslintrc*` and `.eslintignore`, then run
   `pnpm exec eslint . --max-warnings 0 --report-unused-disable-directives`.
