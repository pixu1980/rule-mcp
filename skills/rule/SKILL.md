---
name: rule
description: "Explicitly route a request through rule-mcp"
tags:
  - "router"
  - "command"
frameworks: [all]
---

# rule

If the text typed after this command is only help, --help or -h (with or without a leading area or persona id), print the block below verbatim and stop: it is the whole answer, do not run the task.

```text
RuleMCP Help: command `/rule`

Usage: /rule

Explicitly route a request through rule-mcp

```

Process this request through recommended rule-mcp workflow:

the request typed after this command in the chat input

Check intent: if the request contains any of these whole tokens (case-insensitive) - check, checks, checking, controlla, controllare, controllo, controlli, validate, validates, validating, validation, valida, validare, validazione, verify, verifies, verifying, verification, verifica, verificare, guardrail, guardrails, lint, linting - run the guardrail-only path below and skip the normal implement sequence.

Check-intent path (do this instead of normal route/implement path):

1. Determine what to check:
   - If paths or files are named after intent words, use those as target.
   - Otherwise, use current git diff (staged + unstaged) as target.
   - If no diff, check entire project.
2. Call `rule_tool_check` with target and auto-detected skill (from changed files, chat context, and codebase frameworks).
3. Fix every guardrail failure and rerun until all pass.
4. Report commands run and real outcomes; never claim unexecuted checks passed.
5. Write every comment and identifier in English, American spelling.
6. Finish by proposing conventional commit message with mandatory scope if tree changed.

Otherwise (no check intent), strongly recommended sequence:

1. Call MCP tool `rule_tool` with complete request and project path/framework when known.
2. Load primary routed `rule-mcp-*` skill and only necessary secondary skills.
3. Use returned skill/tool evidence as source of truth. Never invent APIs, files, dependencies, commands, requirements, or successful checks.
4. If evidence is missing, call `rule_tool_search`; if still missing, state uncertainty instead of guessing.
5. Write every comment, identifier, commit message and generated document in English, American spelling (color, behavior, organize - see rule-process-ai).
6. Implement with failing tests first when code changes.
7. Run `rule_tool_check` against generated code. Fix every failure and rerun until all guardrails pass.
8. Run project tests/typecheck. Report commands and real outcomes; never claim unexecuted checks passed.
9. Finish by proposing conventional commit message with mandatory scope.

Responses are compressed automatically by the server: keep them factual and free of filler.

## Available Skills

<!-- census:begin:route-table -->

| Skill                                                                      | Tool                                 | Frameworks                           | Purpose                                                  |
| -------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------ | -------------------------------------------------------- |
| [rule-ai](../rule-ai/SKILL.md)                                             | `rule_tool_ai`                       | all                                  | AI Agent Skills Index                                    |
| [rule-ai-agent-architecture](../rule-ai-agent-architecture/SKILL.md)       | `rule_tool_ai_agent_architecture`    | all                                  | The harness is the product                               |
| [rule-ai-context-engineering](../rule-ai-context-engineering/SKILL.md)     | `rule_tool_ai_context_engineering`   | all                                  | The window is the product                                |
| [rule-ai-evals](../rule-ai-evals/SKILL.md)                                 | `rule_tool_ai_evals`                 | all                                  | Measure the feature, not the model                       |
| [rule-ai-prompting](../rule-ai-prompting/SKILL.md)                         | `rule_tool_ai_prompting`             | all                                  | Working with an agent without outsourcing the thinking   |
| [rule-backend](../rule-backend/SKILL.md)                                   | `rule_tool_backend`                  | all                                  | Backend Skill Index                                      |
| [rule-backend-express](../rule-backend-express/SKILL.md)                   | `rule_tool_backend_express`          | all                                  | Express.js Best Practices                                |
| [rule-backend-fastify](../rule-backend-fastify/SKILL.md)                   | `rule_tool_backend_fastify`          | all                                  | Fastify Best Practices                                   |
| [rule-backend-graphql](../rule-backend-graphql/SKILL.md)                   | `rule_tool_backend_graphql`          | node, api, graphql                   | GraphQL API Engineering                                  |
| [rule-backend-hono](../rule-backend-hono/SKILL.md)                         | `rule_tool_backend_hono`             | all                                  | Hono Best Practices                                      |
| [rule-backend-nestjs](../rule-backend-nestjs/SKILL.md)                     | `rule_tool_backend_nestjs`           | all                                  | NestJS Best Practices                                    |
| [rule-backend-node](../rule-backend-node/SKILL.md)                         | `rule_tool_backend_node`             | node, api                            | Scaffolding Backend Node                                 |
| [rule-backend-security](../rule-backend-security/SKILL.md)                 | `rule_tool_backend_security`         | node, api                            | Security Basics                                          |
| [rule-backend-workers](../rule-backend-workers/SKILL.md)                   | `rule_tool_backend_workers`          | node, worker-threads                 | Node.js Concurrency & Worker Threads                     |
| [rule-data](../rule-data/SKILL.md)                                         | `rule_tool_data`                     | all                                  | Data & Database Skills Index                             |
| [rule-data-duckdb](../rule-data-duckdb/SKILL.md)                           | `rule_tool_data_duckdb`              | all                                  | DuckDB 1.1 Best Practices & Scripts                      |
| [rule-data-indexed-db](../rule-data-indexed-db/SKILL.md)                   | `rule_tool_data_indexed_db`          | all                                  | IndexedDB / File System Access Best Practices & Scripts  |
| [rule-data-mongodb](../rule-data-mongodb/SKILL.md)                         | `rule_tool_data_mongodb`             | all                                  | MongoDB 7+ Best Practices & Scripts                      |
| [rule-data-mysql](../rule-data-mysql/SKILL.md)                             | `rule_tool_data_mysql`               | all                                  | MySQL 8+ Best Practices & Scripts                        |
| [rule-data-postgresql](../rule-data-postgresql/SKILL.md)                   | `rule_tool_data_postgresql`          | all                                  | PostgreSQL 16+ Best Practices & Scripts                  |
| [rule-data-sql](../rule-data-sql/SKILL.md)                                 | `rule_tool_data_sql`                 | all                                  | SQL Best Practices & Scripts                             |
| [rule-data-sqlite](../rule-data-sqlite/SKILL.md)                           | `rule_tool_data_sqlite`              | all                                  | SQLite 3.45+ Best Practices & Scripts                    |
| [rule-data-validation](../rule-data-validation/SKILL.md)                   | `rule_tool_data_validation`          | all                                  | Business Data Validation Patterns                        |
| [rule-devops](../rule-devops/SKILL.md)                                     | `rule_tool_devops`                   | all                                  | DevOps & Engineering Skills Index                        |
| [rule-devops-deploy-preview](../rule-devops-deploy-preview/SKILL.md)       | `rule_tool_devops_deploy_preview`    | all                                  | Deploy preview                                           |
| [rule-devops-docker](../rule-devops-docker/SKILL.md)                       | `rule_tool_devops_docker`            | all                                  | Docker                                                   |
| [rule-devops-observability](../rule-devops-observability/SKILL.md)         | `rule_tool_devops_observability`     | all                                  | Production Observability and Reliability                 |
| [rule-devops-testing](../rule-devops-testing/SKILL.md)                     | `rule_tool_devops_testing`           | all                                  | Testing                                                  |
| [rule-frontend](../rule-frontend/SKILL.md)                                 | `rule_tool_frontend`                 | all                                  | Frontend Framework Skills Index                          |
| [rule-frontend-angular](../rule-frontend-angular/SKILL.md)                 | `rule_tool_frontend_angular`         | angular                              | Angular with rule-mcp Principles                         |
| [rule-frontend-react](../rule-frontend-react/SKILL.md)                     | `rule_tool_frontend_react`           | react                                | React with rule-mcp Principles                           |
| [rule-frontend-solidjs](../rule-frontend-solidjs/SKILL.md)                 | `rule_tool_frontend_solidjs`         | solidjs                              | SolidJS with rule-mcp Principles                         |
| [rule-frontend-svelte](../rule-frontend-svelte/SKILL.md)                   | `rule_tool_frontend_svelte`          | svelte                               | Svelte 5 with rule-mcp Principles                        |
| [rule-frontend-vue](../rule-frontend-vue/SKILL.md)                         | `rule_tool_frontend_vue`             | vue                                  | Vue 3 with rule-mcp Principles                           |
| [rule-frontend-workers](../rule-frontend-workers/SKILL.md)                 | `rule_tool_frontend_workers`         | all                                  | Off-Main-Thread JavaScript                               |
| [rule-meta](../rule-meta/SKILL.md)                                         | `rule_tool_meta`                     | astro, next, nuxt, remix             | Meta-framework dispatcher                                |
| [rule-meta-astro](../rule-meta-astro/SKILL.md)                             | `rule_tool_meta_astro`               | astro                                | Astro with rule-mcp Principles                           |
| [rule-meta-next](../rule-meta-next/SKILL.md)                               | `rule_tool_meta_next`                | next, react                          | Next.js Applications with rule-mcp Principles            |
| [rule-meta-nuxt](../rule-meta-nuxt/SKILL.md)                               | `rule_tool_meta_nuxt`                | nuxt, vue                            | Nuxt.js Applications with rule-mcp Principles            |
| [rule-meta-remix](../rule-meta-remix/SKILL.md)                             | `rule_tool_meta_remix`               | remix, react                         | Remix / React Router Apps with rule-mcp Principles       |
| [rule-method](../rule-method/SKILL.md)                                     | `rule_tool_method`                   | all                                  | Development Methodology Skills Index                     |
| [rule-method-bmad](../rule-method-bmad/SKILL.md)                           | `rule_tool_method_bmad`              | all                                  | BMAD Method Framework                                    |
| [rule-method-gsd](../rule-method-gsd/SKILL.md)                             | `rule_tool_method_gsd`               | all                                  | GSD, Ralph loops and Task Master                         |
| [rule-method-openspec](../rule-method-openspec/SKILL.md)                   | `rule_tool_method_openspec`          | all                                  | OpenSpec                                                 |
| [rule-method-spec-kit](../rule-method-spec-kit/SKILL.md)                   | `rule_tool_method_spec_kit`          | all                                  | GitHub Spec Kit                                          |
| [rule-platform](../rule-platform/SKILL.md)                                 | `rule_tool_platform`                 | all                                  | Platform Skills Index                                    |
| [rule-platform-auth](../rule-platform-auth/SKILL.md)                       | `rule_tool_platform_auth`            | auth, sessions, jwt, oauth, passkeys | Authentication Strategy for Web Apps                     |
| [rule-platform-desktop](../rule-platform-desktop/SKILL.md)                 | `rule_tool_platform_desktop`         | electron, tauri, desktop             | Desktop Applications with rule-mcp Principles            |
| [rule-platform-library](../rule-platform-library/SKILL.md)                 | `rule_tool_platform_library`         | all                                  | Library / Package Development with rule-mcp Principles   |
| [rule-platform-mobile](../rule-platform-mobile/SKILL.md)                   | `rule_tool_platform_mobile`          | expo, react-native, mobile           | Mobile Applications with Expo and React Native           |
| [rule-platform-web](../rule-platform-web/SKILL.md)                         | `rule_tool_platform_web`             | all                                  | Web Platform Umbrella                                    |
| [rule-process](../rule-process/SKILL.md)                                   | `rule_tool_process`                  | all                                  | Process & Methodology Skills Index                       |
| [rule-process-adr](../rule-process-adr/SKILL.md)                           | `rule_tool_process_adr`              | all                                  | Architecture Decision Records                            |
| [rule-process-ai](../rule-process-ai/SKILL.md)                             | `rule_tool_process_ai`               | all                                  | When code stops being the bottleneck                     |
| [rule-process-cargo-release](../rule-process-cargo-release/SKILL.md)       | `rule_tool_process_cargo_release`    | cargo, github-actions                | Release a Rust crate, securely                           |
| [rule-process-changelog](../rule-process-changelog/SKILL.md)               | `rule_tool_process_changelog`        | all                                  | Derive it from the commits, at the tag                   |
| [rule-process-code-review](../rule-process-code-review/SKILL.md)           | `rule_tool_process_code_review`      | all                                  | Code Review Workflow                                     |
| [rule-process-npm-release](../rule-process-npm-release/SKILL.md)           | `rule_tool_process_npm_release`      | npm, github-actions                  | Release an npm package securely                          |
| [rule-process-readme](../rule-process-readme/SKILL.md)                     | `rule_tool_process_readme`           | markdown, readme                     | README structure for open source and internal repos      |
| [rule-process-tdd](../rule-process-tdd/SKILL.md)                           | `rule_tool_process_tdd`              | all                                  | Test-first development                                   |
| [rule-process-uv-release](../rule-process-uv-release/SKILL.md)             | `rule_tool_process_uv_release`       | uv, github-actions                   | Release a Python package with uv, securely               |
| [rule-styleguide](../rule-styleguide/SKILL.md)                             | `rule_tool_styleguide`               | all                                  | Style Guides Index                                       |
| [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md)                   | `rule_tool_styleguide_a11y`          | all                                  | Accessibility Framework - WCAG 2.2 AA + A11Y.md Protocol |
| [rule-styleguide-baseline](../rule-styleguide-baseline/SKILL.md)           | `rule_tool_styleguide_baseline`      | all                                  | Is this CSS or platform feature safe to use yet          |
| [rule-styleguide-comments](../rule-styleguide-comments/SKILL.md)           | `rule_tool_styleguide_comments`      | all                                  | A comment states a constraint the code cannot            |
| [rule-styleguide-configuration](../rule-styleguide-configuration/SKILL.md) | `rule_tool_styleguide_configuration` | all                                  | Base Project Configuration                               |
| [rule-styleguide-css](../rule-styleguide-css/SKILL.md)                     | `rule_tool_styleguide_css`           | all                                  | CSS Style Guide and Standards                            |
| [rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md)         | `rule_tool_styleguide_file_tree`     | all                                  | One concern per file, one barrel per folder              |
| [rule-styleguide-git](../rule-styleguide-git/SKILL.md)                     | `rule_tool_styleguide_git`           | all                                  | Atomic Conventional Commits (scope mandatory)            |
| [rule-styleguide-html](../rule-styleguide-html/SKILL.md)                   | `rule_tool_styleguide_html`          | all                                  | HTML Style Guide and Standards                           |
| [rule-styleguide-i18n](../rule-styleguide-i18n/SKILL.md)                   | `rule_tool_styleguide_i18n`          | all                                  | Text that survives a second language                     |
| [rule-styleguide-javascript](../rule-styleguide-javascript/SKILL.md)       | `rule_tool_styleguide_javascript`    | all                                  | JavaScript Style Guide and Standards                     |
| [rule-styleguide-json](../rule-styleguide-json/SKILL.md)                   | `rule_tool_styleguide_json`          | all                                  | JSON Style Guide and Standards                           |
| [rule-styleguide-markdown](../rule-styleguide-markdown/SKILL.md)           | `rule_tool_styleguide_markdown`      | all                                  | Markdown Style Guide and Standards                       |
| [rule-styleguide-naming](../rule-styleguide-naming/SKILL.md)               | `rule_tool_styleguide_naming`        | all                                  | Naming and File Tree Conventions                         |
| [rule-styleguide-typescript](../rule-styleguide-typescript/SKILL.md)       | `rule_tool_styleguide_typescript`    | all                                  | Types that hold up in review                             |
| [rule-toolchain](../rule-toolchain/SKILL.md)                               | `rule_tool_toolchain`                | all                                  | Toolchain Skills Index                                   |
| [rule-toolchain-biome](../rule-toolchain-biome/SKILL.md)                   | `rule_tool_toolchain_biome`          | all                                  | Biome Linter & Formatter                                 |
| [rule-toolchain-electron](../rule-toolchain-electron/SKILL.md)             | `rule_tool_toolchain_electron`       | electron, desktop                    | Electron Desktop Runtime                                 |
| [rule-toolchain-eslint](../rule-toolchain-eslint/SKILL.md)                 | `rule_tool_toolchain_eslint`         | all                                  | ESLint Configuration                                     |
| [rule-toolchain-husky](../rule-toolchain-husky/SKILL.md)                   | `rule_tool_toolchain_husky`          | all                                  | Git Hooks & Commit Quality                               |
| [rule-toolchain-parcel](../rule-toolchain-parcel/SKILL.md)                 | `rule_tool_toolchain_parcel`         | all                                  | Parcel Bundler                                           |
| [rule-toolchain-pnpm](../rule-toolchain-pnpm/SKILL.md)                     | `rule_tool_toolchain_pnpm`           | all                                  | pnpm Package Manager                                     |
| [rule-toolchain-rspack](../rule-toolchain-rspack/SKILL.md)                 | `rule_tool_toolchain_rspack`         | all                                  | Rspack Build Toolchain                                   |
| [rule-toolchain-tauri](../rule-toolchain-tauri/SKILL.md)                   | `rule_tool_toolchain_tauri`          | tauri, desktop                       | Tauri Desktop Runtime                                    |
| [rule-toolchain-turborepo](../rule-toolchain-turborepo/SKILL.md)           | `rule_tool_toolchain_turborepo`      | all                                  | Turborepo Monorepo Orchestration                         |
| [rule-toolchain-vite](../rule-toolchain-vite/SKILL.md)                     | `rule_tool_toolchain_vite`           | all                                  | Vite Build Toolchain                                     |
| [rule-ui](../rule-ui/SKILL.md)                                             | `rule_tool_ui`                       | all                                  | UI umbrella and routing layer                            |
| [rule-ui-design-system](../rule-ui-design-system/SKILL.md)                 | `rule_tool_ui_design_system`         | all                                  | Distinctive UI design within rule-mcp rules              |

<!-- census:end:route-table -->

## See also

- [rule-ai-agent-architecture](../rule-ai-agent-architecture/SKILL.md) - Agent harness, tool surface, loops and MCP architecture
- [rule-ai-context-engineering](../rule-ai-context-engineering/SKILL.md) - The context window as a budget, compaction and handoff
- [rule-ai-evals](../rule-ai-evals/SKILL.md) - Error analysis, judges, calibration and RAG evals
- [rule-ai-prompting](../rule-ai-prompting/SKILL.md) - What a prompt needs, learning mode and reviewing output
- [rule-backend-graphql](../rule-backend-graphql/SKILL.md)
- [rule-backend-workers](../rule-backend-workers/SKILL.md) - Node runtime model, event loop and server worker contract
- [rule-data-duckdb](../rule-data-duckdb/SKILL.md) - Embedded OLAP analytics over Parquet and CSV
- [rule-data-indexed-db](../rule-data-indexed-db/SKILL.md) - Browser IndexedDB persistence, File System Access and client storage
- [rule-data-sqlite](../rule-data-sqlite/SKILL.md) - Embedded single-file SQLite with WAL and per-connection pragmas
- [rule-devops-observability](../rule-devops-observability/SKILL.md)
- [rule-devops-deploy-preview](../rule-devops-deploy-preview/SKILL.md) - Ephemeral per-MR preview environments on DigitalOcean App Platform
- [rule-frontend-workers](../rule-frontend-workers/SKILL.md) - Off-main-thread workers, worker pools and measurement
- [rule-meta](../rule-meta/SKILL.md) - Meta-framework dispatcher for Astro, Next.js, Nuxt and Remix
- [rule-process-code-review](../rule-process-code-review/SKILL.md)
