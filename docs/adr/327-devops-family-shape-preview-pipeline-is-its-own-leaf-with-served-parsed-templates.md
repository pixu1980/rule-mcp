# 327: DevOps family shape: the preview pipeline is its own leaf with served parsed templates

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: devops, deploy-preview, gitlab, digitalocean, skills, family, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The `rule-devops` router owns four leaves: containerisation
(`rule-devops-docker`), preview environments (`rule-devops-deploy-preview`),
observability (`rule-devops-observability`) and testing
(`rule-devops-testing`). This is the first devops leaf plan, so the family shape
needs its first record. `rule-devops-deploy-preview` is the only GitLab-specific
skill in the catalog: a procedural runbook plus two template assets under
`assets/templates/` (`.gitlab-ci.preview.yml`, `review-app.yaml`) that no
resource serves and no gate parses. Re-measured state: body 107 lines (plan says
111), two templates with five `# TODO` markers, no `guardrails/` or
`references/` folder. The `rule-devops` table and Quick Selection already carry
the preview row and line; the `rule-mcp` dispatcher still has no preview row.

## Decision

The devops family has one shape across its leaves:

- **One concern per leaf.** `rule-devops-deploy-preview` owns the ephemeral
  per-merge-request preview pipeline: GitLab review-app jobs, DOCR build, App
  Spec template, dynamic environment URL and teardown. It is its own leaf, not a
  section of the docker skill. `rule-devops-docker` owns Dockerfiles and
  compose; `rule-devops-observability` owns SLOs, telemetry and alerting;
  `rule-devops-testing` owns runners, mocking and coverage gates. Shared
  owners stay: `rule-platform-web` owns budgets, `rule-toolchain-*` build tools,
  `rule-backend-security` secrets and auth, `rule-devops` the area index.
- **Procedural bodies plus served references.** A devops leaf keeps its runbook
  steps in the body; long templates and assets move under `references/` and are
  served through the references surface (`rule://<skill>/references`), with the
  body pointing at the served path.
- **Templates are checked.** The two preview templates under
  `references/templates/` are parsed as YAML by the suite and their `# TODO`
  markers are counted/labelled; a YAML break fails a gate instead of a reviewer.
- **Doors.** Every devops leaf is listed in the `rule-devops` table and in the
  `rule-mcp` dispatcher; the preview table row and Quick Selection line already
  exist, the dispatcher row is added by this leaf.
- **Backlog included.** This node also implements the retained area backlog
  rules for its own leaf (see ADR 328): `preview-on-stop`, `preview-auto-stop`,
  `preview-no-secrets-spec`, `preview-envsubst-whitelist`.

## Amendment 2026-12-25: Docker owns the image contract

`rule-devops-docker` owns the container image contract: Dockerfile multi-stage
shape, the base image policy (`alpine` variant of the Node major, pinned; never
`node:latest`), healthcheck, non-root runtime user, `.dockerignore` build
context and the development/autodeploy compose files. The preview pipeline and
CI stay with `rule-devops-deploy-preview` and the toolchain skills; Docker links
them instead of restating them. The validation checklist's owner (human versus
automated pipeline) is a Phase 3 decision of the Docker plan and is not settled
here.

## Consequences

The preview runbook remains a compact procedural leaf while its two templates
become served and parsed assets. Each devops concern has one home; the preview
pipeline no longer depends on an unserved template file or an unparsed YAML
sheet. The area router and dispatcher both reach the leaf.

## What would end this

The references resource is dropped and templates must be declared in the body
instead, or the owner folds preview into docker.

## Alternatives Considered

1. Keep preview inside `rule-devops-docker` (rejected: ephemeral review apps are
   a distinct lifecycle and the catalog's only GitLab pipeline).
2. Leave templates under `assets/` unserved (rejected: no surface reaches them
   and a YAML typo reaches the user before a gate).
3. Treat deploy preview as an area router responsibility (rejected: the router
   indexes, leaves own their procedures).
