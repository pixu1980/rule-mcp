# 328: DevOps preview guardrails are Tier B advisory with dual detection and the retained backlog

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: devops, deploy-preview, guardrails, corpus, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-devops-deploy-preview` has no guardrails yet. Its contract is a procedural
runbook plus two YAML templates, and the gap that matters is structural: a
devops leaf missing from the area table, a template no surface reaches, YAML
that does not parse, a `# TODO` marker that does not say what to replace, a
delegating section naming no owner, a stale skill id. ADR 128 proposed four
additional devops preview rules before ADR 166 moved area work into skill plans:
`preview-on-stop`, `preview-auto-stop`, `preview-no-secrets-spec`,
`preview-envsubst-whitelist`. The owner's standing decision is every plan with a
retained backlog section implements those entries as extra Tier B rules.

## Decision

The preview leaf owns ten Tier B advisory guardrails, all with dual detection
(section/table parsing plus injected `fileList`, and template text parsing):

- **Six core rules.** `preview-listed-in-area` (the `rule-devops` table carries a
  link for the leaf), `preview-templates-served` (templates live under
  `references/` or are declared by the body), `preview-templates-parse` (both
  YAML templates parse), `preview-todos-labelled` (every `# TODO` says what to
  replace), `preview-owner-named` (delegating pipeline/runtime/port sections
  name an owner), `preview-no-stale-skill-id` (`rule-mcp-...` ids resolve to a
  skill directory).
- **Four retained backlog rules.** `preview-on-stop` (the deploy job declares
  `on_stop` for the cleanup job), `preview-auto-stop` (the preview declares an
  `auto_stop_in` safety net), `preview-no-secrets-spec` (the App Spec template
  carries no literal secrets, only SECRET references/placeholders),
  `preview-envsubst-whitelist` (every placeholder in the template is listed in
  the deploy job's `envsubst` whitelist).
- **Detection and tiers.** Rules are deterministic and per-file; no live GitLab
  or DigitalOcean call. All ten are Tier B advisory with no promotion step.
  Template checks read template text/YAML and the injected file list; page and
  table checks read Markdown sections.
- **Fixtures and corpus.** Fixture trees live under
  `scripts/__tests__/fixtures/devops-deploy-preview/`; shared pairs live in
  `devops-deploy-preview-corpus.mjs` spread into the scores fixture, not the
  ratcheted `guardrail-corpus.mjs` (the plan's `tests/fixtures/...` paths are
  stale). Each backlog id gets its own fixture/corpus pair and unit suite like
  the six core ids.

## Amendment 2026-12-25: observability guardrail set and overlap split

`rule-devops-observability` adopts the same Tier B advisory dual-detection
design over section/table parsing plus injected `fileList`. Six core rules:
`observability-redaction-at-emission` (emit with masking at the point of
emission), `observability-behavior-versions` (trace carries prompt, model,
tool-schema and index versions), `observability-no-pii-logged` (log call with a
whole request/user object), `observability-slo-defined` (alert rule with no
service objective), `observability-owner-named` (delegating telemetry/eval/
harness section names owner) and `observability-no-stale-skill-id`
(catalog-wide). The owner-standing backlog adds four Tier B rules:
`obs-health-endpoint`, `obs-structured-logs`, `obs-no-pii-in-logs` (literal PII
fields such as email/password/token/authorization in log payloads, distinct
from the core whole-object rule) and `obs-span-versioning` (span version
attributes). No promotion step exists.

## Amendment 2026-12-25: Docker guardrail set and base image policy

`rule-devops-docker` adopts the same Tier B advisory design with dual
detection over Dockerfile/compose parsing and injected `fileList`. It keeps the
two existing rules (`docker-healthcheck`, `docker-non-root`) and adds three:
`docker-pinned-base-image` enforces the stated base image policy (a pinned major
and patch tag; `node:latest` and floating tags fail),
`docker-multistage-runtime` rejects copying the build toolchain into the
runtime stage, and `docker-owner-named` requires delegating sections to name
an owner. The owner-standing backlog adds three more Tier B rules:
`dockerignore-hardening`, `docker-no-build-secrets`, `compose-hardening`. No
promotion step exists.

## Amendment 2026-12-25: real YAML parsing helper

Template checks use a real YAML parser, not a regex guess. `yaml` 2.9.1 is a
dependency of the server package, and the existing ADR 081 helper bag gains
`parseYaml(text)`: rules import nothing and call `context.helpers.parseYaml`.
The helper is shared by the parse, no-secrets and CI-template checks.

## Consequences

The preview leaf gains a deterministic guardrail family covering its doors,
served templates, YAML parse, TODO labels and the four backlog invariants. The
two templates fail a check when they drift, and the area table/dispatcher rows
stay honest. Ten rules are registered in the skill's `index.js` and frontmatter
with ids equal to the exports; corpus score floors rise by ten.

## What would end this

The references resource or YAML parsing is removed, or the owner folds the four
backlog invariants into `rule-devops` or `rule-devops-docker`.

## Alternatives Considered

1. Ship only the six core rules and omit the backlog (rejected: the owner's
   standing decision implements retained backlog rules in the owning leaf).
2. Make structural preview rules Tier A blocking (rejected: plan fixes Tier B
   advisory; no promotion step).
3. Use a live `doctl` or GitLab call to validate templates (rejected: offline
   deterministic checks only).
