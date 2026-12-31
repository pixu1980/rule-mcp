/**
 * Hardening 4.5: precision and recall, per rule, on a labeled corpus.
 *
 * The guardrails went through ten hand fixes in 4.1, each one narrowing a rule
 * that fired on idiomatic code. Nothing measured the result: a rule could be
 * silenced into passing and the suite would agree. This one runs every labeled
 * snippet in test/fixtures/guardrail-corpus.mjs through the real checker and
 * reports, per rule, how often it fired when it should and how often it fired
 * when it should not.
 *
 * Both numbers have to be perfect on the corpus, which is the only honest bar
 * for a corpus somebody wrote by hand: a labeled snippet the rule gets wrong is
 * either a rule bug or a mislabeled snippet, and both need a person.
 */
import { CORPUS as GUARDRAIL_CORPUS } from "../../../../../scripts/__tests__/fixtures/guardrail-corpus.mjs";
import { PROSE_CORPUS } from "../../../../../scripts/__tests__/fixtures/prose-corpus.mjs";
import { ADR_CORPUS } from "../../../../../scripts/__tests__/fixtures/adr-corpus.mjs";
import { SECRET_CORPUS } from "../../../../../scripts/__tests__/fixtures/secret-corpus.mjs";
import { BUNDLER_CORPUS } from "../../../../../scripts/__tests__/fixtures/bundler-corpus.mjs";
import { TOOLCHAIN_CORPUS } from "../../../../../scripts/__tests__/fixtures/toolchain-corpus.mjs";
import { A11Y_CORPUS } from "../../../../../scripts/__tests__/fixtures/a11y-corpus.mjs";
import { ANGULAR_CORPUS } from "../../../../../scripts/__tests__/fixtures/angular-corpus.mjs";
import { UI_CORPUS } from "../../../../../scripts/__tests__/fixtures/ui-corpus.mjs";
import { METHOD_CORPUS } from "../../../../../scripts/__tests__/fixtures/method-corpus.mjs";
import { CHANGELOG_CORPUS } from "../../../../../scripts/__tests__/fixtures/changelog-corpus.mjs";
import { REVIEW_CORPUS } from "../../../../../scripts/__tests__/fixtures/review-corpus.mjs";
import { README_CORPUS } from "../../../../../scripts/__tests__/fixtures/readme-corpus.mjs";
import { A11Y_ARIA_CORPUS } from "../../../../../scripts/__tests__/fixtures/a11y-aria-corpus.mjs";
import { BASELINE_CORPUS } from "../../../../../scripts/__tests__/fixtures/baseline-corpus.mjs";
import { COMMENTS_CORPUS } from "../../../../../scripts/__tests__/fixtures/comments-corpus.mjs";
import { SCAFFOLD_CORPUS } from "../../../../../scripts/__tests__/fixtures/scaffold-corpus.mjs";
import { CSS_RULES_CORPUS } from "../../../../../scripts/__tests__/fixtures/css-rules-corpus.mjs";
import { FILE_TREE_CORPUS } from "../../../../../scripts/__tests__/fixtures/file-tree-corpus.mjs";
import { GIT_MESSAGE_CORPUS } from "../../../../../scripts/__tests__/fixtures/git-message-corpus.mjs";
import { HTML_RULES_CORPUS } from "../../../../../scripts/__tests__/fixtures/html-rules-corpus.mjs";
import { I18N_CORPUS } from "../../../../../scripts/__tests__/fixtures/i18n-corpus.mjs";
import { JSON_RULES_CORPUS } from "../../../../../scripts/__tests__/fixtures/json-rules-corpus.mjs";
import { MARKDOWN_RULES_CORPUS } from "../../../../../scripts/__tests__/fixtures/markdown-rules-corpus.mjs";
import { NAMING_RULES_CORPUS } from "../../../../../scripts/__tests__/fixtures/naming-rules-corpus.mjs";
import { TYPESCRIPT_RULES_CORPUS } from "../../../../../scripts/__tests__/fixtures/typescript-rules-corpus.mjs";
import { DESKTOP_CORPUS } from "../../../../../scripts/__tests__/fixtures/desktop-corpus.mjs";
import { PLATFORM_AUTH_CORPUS } from "../../../../../scripts/__tests__/fixtures/platform-auth-corpus.mjs";
import { PLATFORM_LIBRARY_CORPUS } from "../../../../../scripts/__tests__/fixtures/platform-library-corpus.mjs";
import { PLATFORM_MOBILE_CORPUS } from "../../../../../scripts/__tests__/fixtures/platform-mobile-corpus.mjs";
import { PLATFORM_WEB_CORPUS } from "../../../../../scripts/__tests__/fixtures/platform-web-corpus.mjs";
import { META_ASTRO_CORPUS } from "../../../../../scripts/__tests__/fixtures/meta-astro-corpus.mjs";
import { META_NEXT_CORPUS } from "../../../../../scripts/__tests__/fixtures/meta-next-corpus.mjs";
import { META_NUXT_CORPUS } from "../../../../../scripts/__tests__/fixtures/meta-nuxt-corpus.mjs";
import { META_REMIX_CORPUS } from "../../../../../scripts/__tests__/fixtures/meta-remix-corpus.mjs";
import { PROCESS_TDD_CORPUS } from "../../../../../scripts/__tests__/fixtures/process-tdd-corpus.mjs";
import { TOOLCHAIN_ELECTRON_CORPUS } from "../../../../../scripts/__tests__/fixtures/toolchain-electron-corpus.mjs";
import { TOOLCHAIN_TAURI_CORPUS } from "../../../../../scripts/__tests__/fixtures/toolchain-tauri-corpus.mjs";
import { FRONTEND_ANGULAR_CORPUS } from "../../../../../scripts/__tests__/fixtures/frontend-angular-corpus.mjs";
import { FRONTEND_REACT_CORPUS } from "../../../../../scripts/__tests__/fixtures/frontend-react-corpus.mjs";
import { FRONTEND_SOLIDJS_CORPUS } from "../../../../../scripts/__tests__/fixtures/frontend-solidjs-corpus.mjs";
import { FRONTEND_SVELTE_CORPUS } from "../../../../../scripts/__tests__/fixtures/frontend-svelte-corpus.mjs";
import { FRONTEND_VUE_CORPUS } from "../../../../../scripts/__tests__/fixtures/frontend-vue-corpus.mjs";
import { FRONTEND_WORKERS_CORPUS } from "../../../../../scripts/__tests__/fixtures/frontend-workers-corpus.mjs";
import { DEVOPS_DEPLOY_PREVIEW_CORPUS } from "../../../../../scripts/__tests__/fixtures/devops-deploy-preview-corpus.mjs";
import { DEVOPS_DOCKER_CORPUS } from "../../../../../scripts/__tests__/fixtures/devops-docker-corpus.mjs";
import { DEVOPS_OBSERVABILITY_CORPUS } from "../../../../../scripts/__tests__/fixtures/devops-observability-corpus.mjs";
import { DEVOPS_TESTING_CORPUS } from "../../../../../scripts/__tests__/fixtures/devops-testing-corpus.mjs";
import { DATA_SQL_CORPUS } from "../../../../../scripts/__tests__/fixtures/data-sql-corpus.mjs";
import { DATA_DUCKDB_CORPUS } from "../../../../../scripts/__tests__/fixtures/data-duckdb-corpus.mjs";
import { DATA_INDEXED_DB_CORPUS } from "../../../../../scripts/__tests__/fixtures/data-indexed-db-corpus.mjs";
import { DATA_MONGODB_CORPUS } from "../../../../../scripts/__tests__/fixtures/data-mongodb-corpus.mjs";
import { DATA_MYSQL_CORPUS } from "../../../../../scripts/__tests__/fixtures/data-mysql-corpus.mjs";
import { DATA_POSTGRESQL_CORPUS } from "../../../../../scripts/__tests__/fixtures/data-postgresql-corpus.mjs";
import { DATA_SQLITE_CORPUS } from "../../../../../scripts/__tests__/fixtures/data-sqlite-corpus.mjs";
import { DATA_VALIDATION_CORPUS } from "../../../../../scripts/__tests__/fixtures/data-validation-corpus.mjs";
import { BACKEND_EXPRESS_CORPUS } from "../../../../../scripts/__tests__/fixtures/backend-express-corpus.mjs";
import { BACKEND_FASTIFY_CORPUS } from "../../../../../scripts/__tests__/fixtures/backend-fastify-corpus.mjs";
import { BACKEND_GRAPHQL_CORPUS } from "../../../../../scripts/__tests__/fixtures/backend-graphql-corpus.mjs";
import { BACKEND_HONO_CORPUS } from "../../../../../scripts/__tests__/fixtures/backend-hono-corpus.mjs";
import { BACKEND_NESTJS_CORPUS } from "../../../../../scripts/__tests__/fixtures/backend-nestjs-corpus.mjs";
import { BACKEND_NODE_CORPUS } from "../../../../../scripts/__tests__/fixtures/backend-node-corpus.mjs";
import { BACKEND_SECURITY_CORPUS } from "../../../../../scripts/__tests__/fixtures/backend-security-corpus.mjs";
import { BACKEND_WORKERS_CORPUS } from "../../../../../scripts/__tests__/fixtures/backend-workers-corpus.mjs";
import { AI_AGENT_ARCHITECTURE_CORPUS } from "../../../../../scripts/__tests__/fixtures/ai-agent-architecture-corpus.mjs";
import { AI_CONTEXT_ENGINEERING_CORPUS } from "../../../../../scripts/__tests__/fixtures/ai-context-engineering-corpus.mjs";
import { AI_EVALS_CORPUS } from "../../../../../scripts/__tests__/fixtures/ai-evals-corpus.mjs";
import { AI_PROMPTING_CORPUS } from "../../../../../scripts/__tests__/fixtures/ai-prompting-corpus.mjs";
import { AI_ROUTER_CORPUS } from "../../../../../scripts/__tests__/fixtures/ai-router-corpus.mjs";
import { BACKEND_ROUTER_CORPUS } from "../../../../../scripts/__tests__/fixtures/backend-router-corpus.mjs";
import { DATA_ROUTER_CORPUS } from "../../../../../scripts/__tests__/fixtures/data-router-corpus.mjs";
import { DEVOPS_ROUTER_CORPUS } from "../../../../../scripts/__tests__/fixtures/devops-router-corpus.mjs";
import { FRONTEND_ROUTER_CORPUS } from "../../../../../scripts/__tests__/fixtures/frontend-router-corpus.mjs";
import { META_ROUTER_CORPUS } from "../../../../../scripts/__tests__/fixtures/meta-router-corpus.mjs";
import { PLATFORM_ROUTER_CORPUS } from "../../../../../scripts/__tests__/fixtures/platform-router-corpus.mjs";
import { PROCESS_ROUTER_CORPUS } from "../../../../../scripts/__tests__/fixtures/process-router-corpus.mjs";
import { STYLEGUIDE_ROUTER_CORPUS } from "../../../../../scripts/__tests__/fixtures/styleguide-router-corpus.mjs";
import { TOOLCHAIN_ROUTER_CORPUS } from "../../../../../scripts/__tests__/fixtures/toolchain-router-corpus.mjs";
import { UI_ROUTER_CORPUS } from "../../../../../scripts/__tests__/fixtures/ui-router-corpus.mjs";
import { checkCode, setSkillGuardrails } from "../index.js";
import * as DEFS from "../index.js";
import { loadLayerGuardrails } from "../../layers/_guardrails.js";

// The rules a skill owns are loaded at startup by the server; a fixture that
// runs the checker directly has to do the same, or every migrated rule reads
// as missing (ADR 089).
const LAYERED = await loadLayerGuardrails();

setSkillGuardrails(LAYERED);

/**
 * The shared corpus plus the pairs that outgrew it. One list, so a rule's
 * precision and recall are read from the same place whether its fixture had a
 * line to spare or not.
 */
export const CORPUS = [
  ...GUARDRAIL_CORPUS,
  ...PROSE_CORPUS,
  ...ADR_CORPUS,
  ...SECRET_CORPUS,
  ...BUNDLER_CORPUS,
  ...A11Y_CORPUS,
  ...ANGULAR_CORPUS,
  ...TOOLCHAIN_CORPUS,
  ...UI_CORPUS,
  ...METHOD_CORPUS,
  ...CHANGELOG_CORPUS,
  ...REVIEW_CORPUS,
  ...README_CORPUS,
  ...A11Y_ARIA_CORPUS,
  ...BASELINE_CORPUS,
  ...COMMENTS_CORPUS,
  ...SCAFFOLD_CORPUS,
  ...CSS_RULES_CORPUS,
  ...FILE_TREE_CORPUS,
  ...GIT_MESSAGE_CORPUS,
  ...HTML_RULES_CORPUS,
  ...I18N_CORPUS,
  ...JSON_RULES_CORPUS,
  ...MARKDOWN_RULES_CORPUS,
  ...NAMING_RULES_CORPUS,
  ...TYPESCRIPT_RULES_CORPUS,
  ...DESKTOP_CORPUS,
  ...PLATFORM_AUTH_CORPUS,
  ...PLATFORM_LIBRARY_CORPUS,
  ...PLATFORM_MOBILE_CORPUS,
  ...PLATFORM_WEB_CORPUS,
  ...META_ASTRO_CORPUS,
  ...META_NEXT_CORPUS,
  ...META_NUXT_CORPUS,
  ...META_REMIX_CORPUS,
  ...PROCESS_TDD_CORPUS,
  ...TOOLCHAIN_ELECTRON_CORPUS,
  ...TOOLCHAIN_TAURI_CORPUS,
  ...FRONTEND_ANGULAR_CORPUS,
  ...FRONTEND_REACT_CORPUS,
  ...FRONTEND_SOLIDJS_CORPUS,
  ...FRONTEND_SVELTE_CORPUS,
  ...FRONTEND_VUE_CORPUS,
  ...FRONTEND_WORKERS_CORPUS,
  ...DEVOPS_DEPLOY_PREVIEW_CORPUS,
  ...DEVOPS_DOCKER_CORPUS,
  ...DEVOPS_OBSERVABILITY_CORPUS,
  ...DEVOPS_TESTING_CORPUS,
  ...DATA_SQL_CORPUS,
  ...DATA_DUCKDB_CORPUS,
  ...DATA_INDEXED_DB_CORPUS,
  ...DATA_MONGODB_CORPUS,
  ...DATA_MYSQL_CORPUS,
  ...DATA_POSTGRESQL_CORPUS,
  ...DATA_SQLITE_CORPUS,
  ...DATA_VALIDATION_CORPUS,
  ...BACKEND_EXPRESS_CORPUS,
  ...BACKEND_FASTIFY_CORPUS,
  ...BACKEND_GRAPHQL_CORPUS,
  ...BACKEND_HONO_CORPUS,
  ...BACKEND_NESTJS_CORPUS,
  ...BACKEND_NODE_CORPUS,
  ...BACKEND_SECURITY_CORPUS,
  ...BACKEND_WORKERS_CORPUS,
  ...AI_AGENT_ARCHITECTURE_CORPUS,
  ...AI_CONTEXT_ENGINEERING_CORPUS,
  ...AI_EVALS_CORPUS,
  ...AI_PROMPTING_CORPUS,
  ...AI_ROUTER_CORPUS,
  ...BACKEND_ROUTER_CORPUS,
  ...DATA_ROUTER_CORPUS,
  ...DEVOPS_ROUTER_CORPUS,
  ...FRONTEND_ROUTER_CORPUS,
  ...META_ROUTER_CORPUS,
  ...PLATFORM_ROUTER_CORPUS,
  ...PROCESS_ROUTER_CORPUS,
  ...STYLEGUIDE_ROUTER_CORPUS,
  ...TOOLCHAIN_ROUTER_CORPUS,
  ...UI_ROUTER_CORPUS,
];

/** Every rule id the checker knows about, across every group. */
export function allRuleIds() {
  const ids = new Set();

  for (const value of Object.values(DEFS)) {
    if (Array.isArray(value)) {
      for (const rule of value) {
        if (rule?.id) {
          ids.add(rule.id);
        }
      }
    }
  }

  for (const entry of LAYERED.values()) {
    for (const rule of entry.guardrails) {
      ids.add(rule.id);
    }
  }

  return ids;
}

/** Did this rule fire on this snippet? */
function fired(entry) {
  const report = checkCode(entry.skill, entry.code, {
    fileName: entry.fileName ?? "sample.js",
    allowedDependencies: ["react"],
    // The naming rules ask whether the file is a component, and no snippet can
    // answer that on its own: the caller knows, so the entry says so.
    isComponent: entry.isComponent,
    // The ADR index rule reads a listing and the index rows instead of files.
    fileList: entry.fileList,
    ruleIds: entry.ruleIds,
    indexRows: entry.indexRows,
    // The scaffold rules load only for the styleguide skill in scaffold mode,
    // so an entry that targets one says so.
    mode: entry.mode,
    // The commit-message rules ask which branch the commit is on.
    branch: entry.branch,
    // The majors the project runs on, for a rule that declares `since`.
    versions: entry.versions,
  });

  return report.failed.some((failure) => failure.id === entry.rule);
}

/** Per-rule counts over the whole corpus. */
function score() {
  const byRule = new Map();

  for (const entry of CORPUS) {
    const counts = byRule.get(entry.rule) ?? { truePositive: 0, falseNegative: 0, falsePositive: 0, trueNegative: 0 };
    const hit = fired(entry);

    if (entry.label === "bad") {
      counts[hit ? "truePositive" : "falseNegative"] += 1;
    } else {
      counts[hit ? "falsePositive" : "trueNegative"] += 1;
    }

    byRule.set(entry.rule, counts);
  }

  return byRule;
}

export const scores = score();
