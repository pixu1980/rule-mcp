# Per-skill implementation plans

Reverse alphabetical order, starting from `rule-ui-design-system` as requested.
One plan per skill at `docs/plans/skills/<area>/_<skill-file>.md` (leading `_`; `plan-of-plans.md` is the only unprefixed plan).
The router `rule-mcp` is not a skill and has no plan.
Status: `pending`, `planned`, `implemented`.
Run order and the four real dependencies: [`DEPENDENCIES.md`](DEPENDENCIES.md).
Live ordering authority, stages, gates and per-plan progress:
retired -> [ADR 361](../../adr/361-close-out-the-skills-catalog-plan-family.md).

Total: 89 skills in the catalog, each with a plan. `skills/` holds 90 directories
because of the root skill `rule`, which has no plan. All 80 skill plans are retired to ADR 361; this index stays as history.
All planned skills exist
today: `rule-platform-mobile` (85), `rule-toolchain-electron` (86),
`rule-toolchain-tauri` (87), `rule-process-cargo-release` (88) and
`rule-process-uv-release` (89). Numbers 40, 49 and 54 are
retired: those skills were removed from the catalog and their plans are gone.
New rows append and existing numbers stay put, so the `#NN` references in the
plans keep pointing at the same skill.

The `Guardrails` column reports `has` when `skills/<skill>/guardrails/` exists:
22 skills today. It reports `planned` when no directory exists but the skill
plan carries a step that creates one: 37 skills. It reports `none` when neither
is true: 24 skills.
`none` means prose-only unless a plan adds a guardrail step. The progress table
in [ADR 361](../../adr/361-close-out-the-skills-catalog-plan-family.md) is the family record; the `Status:` line
inside a skill plan records the status at registration.

| #   | Skill                           | Area       | Plan path                                                            | Status      | Guardrails |
| --- | ------------------------------- | ---------- | -------------------------------------------------------------------- | ----------- | ---------- |
| 1   | `rule-ui-design-system`         | ui         | `docs/plans/skills/ui/_rule-mcp-ui-design-system.md`                 | planned     | none       |
| 2   | `rule-ui`                       | ui         | `docs/plans/skills/ui/_rule-mcp-ui.md`                               | done        | none       |
| 3   | `rule-toolchain-vite`           | toolchain  | `docs/plans/skills/toolchain/_rule-mcp-toolchain-vite.md`            | planned     | none       |
| 4   | `rule-toolchain-turborepo`      | toolchain  | `docs/plans/skills/toolchain/_rule-mcp-toolchain-turborepo.md`       | planned     | none       |
| 5   | `rule-toolchain-rspack`         | toolchain  | `docs/plans/skills/toolchain/_rule-mcp-toolchain-rspack.md`          | planned     | none       |
| 6   | `rule-toolchain-pnpm`           | toolchain  | `docs/plans/skills/toolchain/_rule-mcp-toolchain-pnpm.md`            | planned     | has        |
| 7   | `rule-toolchain-parcel`         | toolchain  | `docs/plans/skills/toolchain/_rule-mcp-toolchain-parcel.md`          | planned     | none       |
| 8   | `rule-toolchain-husky`          | toolchain  | `docs/plans/skills/toolchain/_rule-mcp-toolchain-husky.md`           | planned     | none       |
| 9   | `rule-toolchain-eslint`         | toolchain  | `docs/plans/skills/toolchain/_rule-mcp-toolchain-eslint.md`          | planned     | none       |
| 10  | `rule-toolchain-biome`          | toolchain  | `docs/plans/skills/toolchain/_rule-mcp-toolchain-biome.md`           | planned     | none       |
| 11  | `rule-toolchain`                | toolchain  | `docs/plans/skills/toolchain/_rule-mcp-toolchain.md`                 | done        | none       |
| 12  | `rule-styleguide-typescript`    | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-typescript.md`    | planned     | has        |
| 13  | `rule-styleguide-naming`        | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-naming.md`        | planned     | has        |
| 14  | `rule-styleguide-markdown`      | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-markdown.md`      | planned     | none       |
| 15  | `rule-styleguide-json`          | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-json.md`          | planned     | none       |
| 16  | `rule-styleguide-javascript`    | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-javascript.md`    | planned     | has        |
| 17  | `rule-styleguide-i18n`          | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-i18n.md`          | planned     | none       |
| 18  | `rule-styleguide-html`          | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-html.md`          | planned     | has        |
| 19  | `rule-styleguide-git`           | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-git.md`           | planned     | none       |
| 20  | `rule-styleguide-file-tree`     | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-file-tree.md`     | planned     | has        |
| 21  | `rule-styleguide-css`           | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-css.md`           | planned     | has        |
| 22  | `rule-styleguide-configuration` | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-configuration.md` | planned     | none       |
| 23  | `rule-styleguide-comments`      | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-comments.md`      | planned     | has        |
| 24  | `rule-styleguide-baseline`      | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-baseline.md`      | planned     | none       |
| 25  | `rule-styleguide-a11y`          | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide-a11y.md`          | planned     | has        |
| 26  | `rule-styleguide`               | styleguide | `docs/plans/skills/styleguide/_rule-mcp-styleguide.md`               | done        | none       |
| 27  | `rule-process-tdd`              | process    | `docs/plans/skills/process/_rule-mcp-process-tdd.md`                 | done        | none       |
| 28  | `rule-process-readme`           | process    | `docs/plans/skills/process/_rule-mcp-process-readme.md`              | planned     | none       |
| 29  | `rule-process-npm-release`      | process    | `docs/plans/skills/process/_rule-mcp-process-npm-release.md`         | planned     | has        |
| 30  | `rule-process-code-review`      | process    | `docs/plans/skills/process/_rule-mcp-process-code-review.md`         | planned     | planned    |
| 31  | `rule-process-changelog`        | process    | `docs/plans/skills/process/_rule-mcp-process-changelog.md`           | planned     | planned    |
| 32  | `rule-method-bmad`              | method     | `docs/plans/skills/method/_rule-mcp-method.md`                       | in-progress | none       |
| 90  | `rule-method`                   | method     | `docs/plans/skills/method/_rule-mcp-method.md`                       | in-progress | planned    |
| 91  | `rule-method-spec-kit`          | method     | `docs/plans/skills/method/_rule-mcp-method.md`                       | planned     | planned    |
| 92  | `rule-method-openspec`          | method     | `docs/plans/skills/method/_rule-mcp-method.md`                       | planned     | planned    |
| 93  | `rule-method-gsd`               | method     | `docs/plans/skills/method/_rule-mcp-method.md`                       | planned     | planned    |
| 33  | `rule-process-ai`               | process    | `docs/plans/skills/process/_rule-mcp-process-ai.md`                  | planned     | has        |
| 34  | `rule-process-adr`              | process    | `docs/plans/skills/process/_rule-mcp-process-adr.md`                 | planned     | has        |
| 35  | `rule-process`                  | process    | `docs/plans/skills/process/_rule-mcp-process.md`                     | done        | planned    |
| 36  | `rule-platform-web`             | platform   | `docs/plans/skills/platform/_rule-mcp-platform-web.md`               | planned     | planned    |
| 37  | `rule-platform-library`         | platform   | `docs/plans/skills/platform/_rule-mcp-platform-library.md`           | planned     | planned    |
| 38  | `rule-platform-desktop`         | platform   | `docs/plans/skills/platform/_rule-mcp-platform-desktop.md`           | planned     | planned    |
| 39  | `rule-platform-auth`            | platform   | `docs/plans/skills/platform/_rule-mcp-platform-auth.md`              | planned     | planned    |
| 41  | `rule-platform`                 | platform   | `docs/plans/skills/platform/_rule-mcp-platform.md`                   | done        | none       |
| 42  | `rule-meta-remix`               | meta       | `docs/plans/skills/meta/_rule-mcp-meta-remix.md`                     | planned     | planned    |
| 43  | `rule-meta-nuxt`                | meta       | `docs/plans/skills/meta/_rule-mcp-meta-nuxt.md`                      | planned     | planned    |
| 44  | `rule-meta-next`                | meta       | `docs/plans/skills/meta/_rule-mcp-meta-next.md`                      | planned     | planned    |
| 45  | `rule-meta-astro`               | meta       | `docs/plans/skills/meta/_rule-mcp-meta-astro.md`                     | planned     | planned    |
| 46  | `rule-meta`                     | meta       | `docs/plans/skills/meta/_rule-mcp-meta.md`                           | done        | none       |
| 47  | `rule-frontend-workers`         | frontend   | `docs/plans/skills/frontend/_rule-mcp-frontend-workers.md`           | done        | planned    |
| 48  | `rule-frontend-vue`             | frontend   | `docs/plans/skills/frontend/_rule-mcp-frontend-vue.md`               | done        | has        |
| 51  | `rule-frontend-svelte`          | frontend   | `docs/plans/skills/frontend/_rule-mcp-frontend-svelte.md`            | done        | has        |
| 52  | `rule-frontend-solidjs`         | frontend   | `docs/plans/skills/frontend/_rule-mcp-frontend-solidjs.md`           | done        | planned    |
| 53  | `rule-frontend-react`           | frontend   | `docs/plans/skills/frontend/_rule-mcp-frontend-react.md`             | done        | has        |
| 55  | `rule-frontend-angular`         | frontend   | `docs/plans/skills/frontend/_rule-mcp-frontend-angular.md`           | done        | has        |
| 56  | `rule-frontend`                 | frontend   | `docs/plans/skills/frontend/_rule-mcp-frontend.md`                   | done        | none       |
| 57  | `rule-devops-testing`           | devops     | `docs/plans/skills/devops/_rule-mcp-devops-testing.md`               | done        | planned    |
| 58  | `rule-devops-observability`     | devops     | `docs/plans/skills/devops/_rule-mcp-devops-observability.md`         | done        | planned    |
| 59  | `rule-devops-docker`            | devops     | `docs/plans/skills/devops/_rule-mcp-devops-docker.md`                | done        | has        |
| 60  | `rule-devops-deploy-preview`    | devops     | `docs/plans/skills/devops/_rule-mcp-devops-deploy-preview.md`        | done        | planned    |
| 61  | `rule-devops`                   | devops     | `docs/plans/skills/devops/_rule-mcp-devops.md`                       | done        | has        |
| 62  | `rule-data-validation`          | data       | `docs/plans/skills/data/_rule-mcp-data-validation.md`                | done        | none       |
| 63  | `rule-data-sqlite`              | data       | `docs/plans/skills/data/_rule-mcp-data-sqlite.md`                    | done        | planned    |
| 64  | `rule-data-sql`                 | data       | `docs/plans/skills/data/_rule-mcp-data-sql.md`                       | done        | planned    |
| 65  | `rule-data-postgresql`          | data       | `docs/plans/skills/data/_rule-mcp-data-postgresql.md`                | done        | planned    |
| 66  | `rule-data-mysql`               | data       | `docs/plans/skills/data/_rule-mcp-data-mysql.md`                     | done        | planned    |
| 67  | `rule-data-mongodb`             | data       | `docs/plans/skills/data/_rule-mcp-data-mongodb.md`                   | done        | planned    |
| 68  | `rule-data-indexed-db`          | data       | `docs/plans/skills/data/_rule-mcp-data-indexed-db.md`                | done        | planned    |
| 69  | `rule-data-duckdb`              | data       | `docs/plans/skills/data/_rule-mcp-data-duckdb.md`                    | done        | planned    |
| 70  | `rule-data`                     | data       | `docs/plans/skills/data/_rule-mcp-data.md`                           | done        | has        |
| 71  | `rule-backend-workers`          | backend    | `docs/plans/skills/backend/_rule-mcp-backend-workers.md`             | done        | planned    |
| 72  | `rule-backend-security`         | backend    | `docs/plans/skills/backend/_rule-mcp-backend-security.md`            | done        | planned    |
| 73  | `rule-backend-node`             | backend    | `docs/plans/skills/backend/_rule-mcp-backend-node.md`                | done        | planned    |
| 74  | `rule-backend-nestjs`           | backend    | `docs/plans/skills/backend/_rule-mcp-backend-nestjs.md`              | done        | planned    |
| 75  | `rule-backend-hono`             | backend    | `docs/plans/skills/backend/_rule-mcp-backend-hono.md`                | done        | planned    |
| 76  | `rule-backend-graphql`          | backend    | `docs/plans/skills/backend/_rule-mcp-backend-graphql.md`             | done        | planned    |
| 77  | `rule-backend-fastify`          | backend    | `docs/plans/skills/backend/_rule-mcp-backend-fastify.md`             | done        | planned    |
| 78  | `rule-backend-express`          | backend    | `docs/plans/skills/backend/_rule-mcp-backend-express.md`             | done        | planned    |
| 79  | `rule-backend`                  | backend    | `docs/plans/skills/backend/_rule-mcp-backend.md`                     | done        | has        |
| 80  | `rule-ai-prompting`             | ai         | `docs/plans/skills/ai/_rule-mcp-ai-prompting.md`                     | done        | planned    |
| 81  | `rule-ai-evals`                 | ai         | `docs/plans/skills/ai/_rule-mcp-ai-evals.md`                         | done        | planned    |
| 82  | `rule-ai-context-engineering`   | ai         | `docs/plans/skills/ai/_rule-mcp-ai-context-engineering.md`           | done        | planned    |
| 83  | `rule-ai-agent-architecture`    | ai         | `docs/plans/skills/ai/_rule-mcp-ai-agent-architecture.md`            | done        | planned    |
| 84  | `rule-ai`                       | ai         | `docs/plans/skills/ai/_rule-mcp-ai.md`                               | done        | planned    |
| 85  | `rule-platform-mobile`          | platform   | `docs/plans/skills/platform/_rule-mcp-platform-mobile.md`            | planned     | has        |
| 86  | `rule-toolchain-electron`       | toolchain  | `docs/plans/skills/toolchain/_rule-mcp-toolchain-electron.md`        | done        | planned    |
| 87  | `rule-toolchain-tauri`          | toolchain  | `docs/plans/skills/toolchain/_rule-mcp-toolchain-tauri.md`           | done        | planned    |
| 88  | `rule-process-cargo-release`    | process    | `docs/plans/skills/process/_rule-mcp-process-cargo-release.md`       | planned     | has        |
| 89  | `rule-process-uv-release`       | process    | `docs/plans/skills/process/_rule-mcp-process-uv-release.md`          | planned     | has        |
