---
name: rule-styleguide-configuration
description: >-
  Use when setting up base project configuration files. Covers .gitignore, .editorconfig, .nvmrc, .env.example, README, LICENSE, and CONTRIBUTING.
tags:
  - "styleguide"
  - "project"
  - "config"
  - "gitignore"
  - "editorconfig"
  - "nvmrc"
  - "repository"
  - "scaffolding"
frameworks: [all]
---

# rule-styleguide-configuration - Base Project Configuration

## .gitignore

Standard gitignore covering OS, Node.js, build output, env, and IDE files:

```gitignore
# --- OS ---
.DS_Store
Desktop.ini
Thumbs.db

# --- Node ---
node_modules/
npm-debug.log*
pnpm-debug.log*
lerna-debug.log*
.turbo/

# --- Build ---
dist/
build/
.next/
.nuxt/
.out/
.cache/

# --- Env ---
.env
.env.local
.env.*.local

# --- IDE ---
.idea/
.vscode/*.local
*.swp
*.swo
*~

# --- Testing ---
coverage/
.nyc_output/

# --- Misc ---
*.log
*.tsbuildinfo
```

## .editorconfig

```ini
root = true

[*]
indent_style = space
indent_size = 2
end_of_line = lf
charset = utf-8
trim_trailing_whitespace = true
insert_final_newline = true

[*.md]
trim_trailing_whitespace = false

[*.{png,jpg,jpeg,gif,webp,ico}]
insert_final_newline = false
```

## .nvmrc

```
lts/*
```

## .env.example

```
# App
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/db

# Auth
JWT_SECRET=change-me

# API
API_BASE_URL=http://localhost:3000/api

# (prefix with VITE_ for frontend env vars)
VITE_API_BASE_URL=http://localhost:3000/api
```

## Repository health files

- `README.md` - project name, description, quick start, prerequisites, scripts
- `LICENSE` - MIT by default for open-source
- `CONTRIBUTING.md` - branch policy, commit convention, PR process

## Framework Configuration Files

### .prettierrc

```json
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all",
  "printWidth": 120,
  "tabWidth": 2
}
```

### jsconfig.json (JavaScript)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "checkJs": true,
    "strict": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "noEmit": true,
    "resolveJsonModule": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

## package.json: the manifest policy lives with pnpm

The fields that must never appear in a `package.json` - `packageManager`,
`devEngines.packageManager` and `engines` - are documented, with the reason,
in [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md), which owns the
`pkg-no-corepack` and `pkg-no-engines` rules. This skill does not repeat them.

## How to scaffold

1. Run `rule_tool_styleguide_configuration mode=scaffold` to see all config file
   templates, or `rule_tool_styleguide_configuration mode=scaffold file=.prettierrc`
   for a single file. This skill owns the verbatim templates below and the
   scaffold mode.
2. Create/paste each file at the project root.
3. Run `rule_tool_check` with `rule-styleguide-configuration` to validate the
   files are present.

---

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-styleguide](../rule-styleguide/SKILL.md) - Style guides index
- [rule-toolchain](../rule-toolchain/SKILL.md) - Toolchain skill index
- [COMPILER.md](../rule-styleguide-typescript/COMPILER.md) - the tsconfig this skill no longer duplicates
- [rule-devops-docker](../rule-devops-docker/SKILL.md) - Docker configuration
- [rule-devops-testing](../rule-devops-testing/SKILL.md) - Testing setup

---

## Project Scaffolding

The config files every rule-mcp project starts with. `rule_tool_styleguide_configuration
mode=scaffold file=<name>` returns one, `mode=scaffold` returns all of them, and
`rule_tool_check` with `rule-styleguide-configuration` verifies what a project
actually has. Each block below is the file, verbatim - the checker reads these
same rules, so a template that drifts from its guardrail fails the suite.

### `.prettierrc`

```json
{
  "printWidth": 120,
  "tabWidth": 2,
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all",
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

### `.nvmrc`

```text
lts/*
```

One line, no version number. A pinned major goes stale in a repository nobody
revisits, and `lts/*` is the version the toolchain is tested against.

### `.npmrc`

```ini
# Exact versions, always. A caret does not pin what it names and it does not pin
# what that depends on: two installs of the same commit resolve different
# subdependency trees. Guardrail pkg-exact-versions checks the result; this is
# what stops `pnpm add` from writing a range in the first place.
save-exact=true
```

### `.editorconfig`

```ini
root = true

[*]
charset = utf-8
end_of_line = lf
indent_style = space
indent_size = 2
insert_final_newline = true
trim_trailing_whitespace = true

[*.md]
trim_trailing_whitespace = false
```

### `.gitignore`

```text
# Dependencies
node_modules/
.pnpm-store/

# Build output
dist/
build/
coverage/

# Environment
.env
.env.local

# Editors and OS
.DS_Store
Thumbs.db
.idea/
*.swp
```

### `eslint.config.mjs`

```javascript
import js from "@eslint/js";
import unicorn from "eslint-plugin-unicorn";
import { defineConfig } from "eslint/config";

export default defineConfig([
  js.configs.recommended,
  unicorn.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
    },
    rules: {
      curly: ["error", "all"],
      eqeqeq: ["error", "always"],
      "no-console": "off",
      "prefer-const": "error",
      "unicorn/prevent-abbreviations": "off",
    },
  },
  {
    ignores: ["dist/", "build/", "coverage/", "node_modules/"],
  },
]);
```

### `tsconfig.json`

```json
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "verbatimModuleSyntax": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "isolatedModules": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

### `jsconfig.json`

```json
{
  "compilerOptions": {
    "checkJs": true,
    "strict": true,
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "noEmit": true,
    "resolveJsonModule": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

Use `tsconfig.json` in a TypeScript project and `jsconfig.json` in a JavaScript
one. Both, and the editor picks whichever it finds first.
