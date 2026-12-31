# CodeQL triage

Date: 2026-12-31. Workflow: `.github/workflows/codeql.yml` (JavaScript/TypeScript).

The first JavaScript/TypeScript CodeQL analysis reported 21 alerts; subsequent
analyses produced 3 follow-up ids (#22-#24) while fixes landed. Extending the
matrix to `actions` produced 4 workflow alerts (#25-#28). Final state: 28
alerts, 14 fixed, 14 dismissed, 0 open. See [SECURITY.md](../../SECURITY.md)
for the security policy.

## Fixed

| Alert    | Rule                                          | Location                                                          | Fix                                                                                                                                                 |
| -------- | --------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| #1       | `js/polynomial-redos`                         | `packages/mcp/cli/paths/_project.js`                              | Replaced the backtracking hyphen-trim alternation with a linear index scan; regression test added.                                                  |
| #11, #22 | `js/bad-tag-filter`                           | `skills/rule-styleguide-i18n/guardrails/_no-hardcoded-strings.js` | Script/style closing-tag patterns accept whitespace and attributes (`</script[^>]*>`); test added.                                                  |
| #12      | `js/incomplete-multi-character-sanitization`  | `packages/docs/_decorate.mjs`                                     | Heading slugs strip tags with a left-to-right scanner instead of a single regex replacement.                                                        |
| #13      | `js/incomplete-multi-character-sanitization`  | `packages/mcp/core/guardrails/_util.js`                           | Style extraction captures inner CSS and strips tags without a regex sanitizer; test added.                                                          |
| #16      | `js/incomplete-multi-character-sanitization`  | `skills/rule-process-readme/guardrails/_readme-doc.js`            | Comment stripping iterates a scanner until no opener remains; test added.                                                                           |
| #17      | `js/incomplete-multi-character-sanitization`  | `skills/rule-styleguide-html/guardrails/_boilerplate.js`          | Title text strips tags with a scanner instead of a regex replacement; test added.                                                                   |
| #18      | `js/incomplete-multi-character-sanitization`  | `skills/rule-styleguide-html/guardrails/_html.js`                 | Comment stripping iterates a scanner until no opener remains; test added.                                                                           |
| #19, #23 | `js/shell-command-injection-from-environment` | `packages/shared/_process.js`                                     | `tryExecFile` forces `shell: false`, constructs explicit safe options without a spread, and ignores a caller `shell` option; regression test added. |

## Actions language (2026-12-31)

`codeql.yml` now uses a matrix over `actions` and `javascript-typescript`.
The code-scanning default-setup API reports `state: not-configured` with
candidate languages `actions`, `javascript`, `javascript-typescript`, `ruby`
and `typescript`; no default-setup configuration exists to conflict with, so
the advanced workflow remains the single source. The code-quality API returns
404 (Code Quality is not available for this repository).

| Alert   | Rule                                      | Location                      | Fix                                                                                                                                                                                                      |
| ------- | ----------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #25-#28 | `actions/cache-poisoning/poisonable-step` | `.github/workflows/pages.yml` | Removed the pnpm cache from the privileged `workflow_run` build and removed the `workflow_dispatch` trigger; the page build now runs only from the successful `ci` run and restores no repository cache. |

## Dismissed

| Alert  | Rule                                          | Location                                                                   | Reason         | Comment                                                                                                                                                                                                               |
| ------ | --------------------------------------------- | -------------------------------------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #2     | `js/incomplete-url-substring-sanitization`    | `packages/mcp/core/text/__tests__/_compression.test.mjs`                   | used in tests  | Test-only assertion that compression preserves a URL string; not runtime validation.                                                                                                                                  |
| #3     | `js/incomplete-url-substring-sanitization`    | `scripts/__tests__/docs/packaging-manifests.test.mjs`                      | used in tests  | Test-only documentation fixture mentions the registry host.                                                                                                                                                           |
| #4, #5 | `js/incomplete-url-substring-sanitization`    | `scripts/__tests__/docs/security-policy.test.mjs`                          | used in tests  | Test-only check of the documented private-reporting URL text.                                                                                                                                                         |
| #6     | `js/incomplete-url-substring-sanitization`    | `scripts/__tests__/installers/host-evidence.test.mjs`                      | used in tests  | Test-only host-evidence fixture names the vendor docs site.                                                                                                                                                           |
| #7, #8 | `js/disabling-certificate-validation`         | `packages/mcp/transport/__tests__/_https.test.mjs`                         | used in tests  | Local self-signed HTTPS test server fixture; not production TLS.                                                                                                                                                      |
| #9     | `js/disabling-certificate-validation`         | `packages/mcp/transport/http/__tests__/_start.test.mjs`                    | used in tests  | Local self-signed HTTPS test server fixture; not production TLS.                                                                                                                                                      |
| #10    | `js/bad-tag-filter`                           | `scripts/__tests__/ci/pseudo-locale-render.test.mjs`                       | used in tests  | Test-only regex over a deterministic fixture; no browser path.                                                                                                                                                        |
| #14    | `js/incomplete-multi-character-sanitization`  | `scripts/__tests__/ci/pseudo-locale-render.test.mjs`                       | used in tests  | Test-only fixture string sanitization.                                                                                                                                                                                |
| #15    | `js/incomplete-multi-character-sanitization`  | `scripts/__tests__/docs/site-prose-ste100.test.mjs`                        | used in tests  | Test-only fixture string sanitization.                                                                                                                                                                                |
| #20    | `js/identity-replacement`                     | `packages/mcp/prompts/__tests__/_handoff-prompt.test.mjs`                  | false positive | Intentional identity replacement on a test fixture string.                                                                                                                                                            |
| #21    | `js/identity-replacement`                     | `skills/rule-styleguide-a11y/guardrails/__tests__/_heading-order.test.mjs` | false positive | Intentional identity replacement on a test fixture string.                                                                                                                                                            |
| #24    | `js/shell-command-injection-from-environment` | `packages/shared/_process.js`                                              | false positive | `execFileSync` never spawns a shell here: `shell: false` is explicit, options are explicit, and callers pass literal `pnpm`/`node` commands; CodeQL still models the generic `file` parameter as environment-derived. |
