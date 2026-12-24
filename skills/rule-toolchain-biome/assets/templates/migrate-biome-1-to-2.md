# Migrate a biome.json from 1.x to 2.x

Removed or renamed keys, and what replaces each one:

| 1.x key                            | 2.x replacement                                                                |
| ---------------------------------- | ------------------------------------------------------------------------------ |
| `organizeImports.enabled`          | `assist.enabled` plus `assist.actions.source.organizeImports: "on"`            |
| `files.include` and `files.ignore` | `files.includes` with negated patterns (`"!**/dist"`)                          |
| `linter.rules.all`                 | `linter.rules.preset` at `"recommended"` plus named group overrides            |
| `$schema` on the 1.x line          | the matching `https://biomejs.dev/schemas/<installed 2.x version>/schema.json` |

Commands, in order:

```bash
pnpm add -D @biomejs/biome@2
pnpm biome migrate --write
pnpm biome migrate eslint --write
pnpm biome migrate prettier --write
pnpm biome migrate --include-inspired
```
