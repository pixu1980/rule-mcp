# Toolchain decision tree

Use one choice per row; keep the configuration in the repository and enforce it in CI.

| Need                     | Choose                                                                                                                    | Owner                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Build tool               | Browser app: Vite. Webpack-compatible configuration: Rspack. Zero-config prototype: Parcel.                               | [rule-toolchain-vite](../../SKILL.md), [rule-toolchain-rspack](../../SKILL.md), [rule-toolchain-parcel](../../SKILL.md) |
| Lint and format          | One formatter and one linter in CI; large ESLint ecosystem keeps ESLint; one-time formatting diff permits Biome for both. | [rule-toolchain-biome](../../SKILL.md), [rule-toolchain-eslint](../../SKILL.md)                                         |
| Package manager          | pnpm with a committed lockfile.                                                                                           | [rule-toolchain-pnpm](../../SKILL.md)                                                                                   |
| Monorepo                 | pnpm workspaces plus Turborepo task graph and cache.                                                                      | [rule-toolchain-turborepo](../../SKILL.md)                                                                              |
| Git hooks                | husky plus lint-staged on staged files.                                                                                   | [rule-toolchain-husky](../../SKILL.md)                                                                                  |
| Repository configuration | `.editorconfig`, `.gitignore`, `.nvmrc`, `.env.example` and line endings.                                                 | [rule-styleguide-configuration](../../../rule-styleguide-configuration/SKILL.md)                                        |

## Escalation

- A new formatter or linter: add it as a decision in the repository config, not in this table.
- Desktop runtime: choose [rule-toolchain-electron](../../SKILL.md) or [rule-toolchain-tauri](../../SKILL.md) through `rule-platform-desktop`.
- Commit message rules: see [rule-styleguide-git](../../../rule-styleguide-git/SKILL.md).
