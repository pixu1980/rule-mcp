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

Source: [Git gitignore documentation](https://git-scm.com/docs/gitignore).

## .gitattributes

Normalize text files to LF in every clone and keep binary assets out of line-ending conversion:

```gitattributes
* text=auto eol=lf

*.png binary
*.jpg binary
*.jpeg binary
*.gif binary
*.webp binary
*.ico binary
*.woff binary
*.woff2 binary
*.ttf binary
*.otf binary
*.pdf binary
```

Source: [Git gitattributes documentation](https://git-scm.com/docs/gitattributes).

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

Source: [EditorConfig](https://editorconfig.org/).

## .nvmrc

```
lts/*
```

Source: [nvm .nvmrc](https://github.com/nvm-sh/nvm#nvmrc).

## .env.example

```
# App
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://localhost:5432/db

# Auth
JWT_SECRET=

# API
API_BASE_URL=http://localhost:3000/api

# Frontend env vars use the framework prefix (VITE_ for Vite)
VITE_API_BASE_URL=http://localhost:3000/api
```

Source: [The Twelve-Factor App: Config](https://12factor.net/config).

## Repository health files

- `README.md` - project name, description, quick start, prerequisites, scripts; copy the structure from [rule-process-readme](../rule-process-readme/SKILL.md)
- `LICENSE` - MIT by default for open source; [REUSE](https://reuse.software/) metadata can make the grant machine-readable
- `CONTRIBUTING.md` - branch policy, commit convention, PR process; see [GitHub contributing guidelines](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/setting-guidelines-for-repository-contributors)
- `SECURITY.md` - how to report a vulnerability privately and the expected response window; see [GitHub community health files](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions)
- `SUPPORT.md` - where to ask for help and where to report a bug; see [GitHub community health files](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions)
- `.github/FUNDING.yml` - funding channels GitHub reads; see [GitHub community health files](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions)
- `.github/CODEOWNERS` (or root `CODEOWNERS`) - who reviews paths by default; see [GitHub code owners](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners)

Health extras:

- `.gitmessage` - commit message template installed with `git config commit.template .gitmessage` (see [git-config](https://git-scm.com/docs/git-config))
- `.git-blame-ignore-revs` - hashes of bulk formatting commits that `git blame` skips (see [git-blame](https://git-scm.com/docs/git-blame))
- `.node-version` - Node version file for tools that read it instead of `.nvmrc`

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

### `.gitattributes`

```gitattributes
* text=auto eol=lf

*.png binary
*.jpg binary
*.jpeg binary
*.gif binary
*.webp binary
*.ico binary
*.woff binary
*.woff2 binary
*.ttf binary
*.otf binary
*.pdf binary
```

### `.env.example`

```text
# App
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://localhost:5432/db

# Auth
JWT_SECRET=

# API
API_BASE_URL=http://localhost:3000/api

# Frontend env vars use the framework prefix (VITE_ for Vite)
VITE_API_BASE_URL=http://localhost:3000/api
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

### `SECURITY.md`

```markdown
# Security policy

Report a vulnerability privately through the repository security advisory or the
listed security contact. Do not open a public issue for a vulnerability. We aim
to acknowledge reports within two business days and confirm an expected fix
window after triage.
```

### `SUPPORT.md`

```markdown
# Support

- Questions and help: [support channel]
- Bug reports: [issue tracker]
```

### `.github/FUNDING.yml`

```yaml
github: [owner]
```

### `.github/CODEOWNERS`

```text
# Default reviewers for the repository
* @owner
```

### `.gitmessage`

```text
# <type>(<scope>): <subject>
# Body explains why; footer references the issue.
```

### `.git-blame-ignore-revs`

```text
# Add bulk formatting or mechanical commit hashes here, one per line.
```

### `.node-version`

```text
lts/*
```
