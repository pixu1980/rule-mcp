# 296: Baseline guardrails read Markdown prose as sentences

- **Date**: 2026-12-24
- **Status**: accepted
- **Tags**: baseline, styleguide, guardrails, markdown, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

The Baseline skill now owns three advisory guards over feature-support prose: `baseline-no-date` (Tier A) rejects a support claim that cites a month and a year, `baseline-state-annotation` (Tier B) requires a curated feature recommendation to name widely available, newly available or limited availability in the same sentence, and `baseline-vague` (Tier B) rejects a blanket claim that names neither a state nor a browser set. Existing prose guardrails check house language and fingerprint rules at document level; no styleguide guardrail family extracted Markdown prose into sentences and judged feature-support claims. The rules need to ignore frontmatter, fenced code and comments, join wrapped Markdown lines into one sentence, and keep the curated feature list in one place.

## Decision

Treat the Baseline rules as a Markdown-reading guardrail family under `skills/rule-styleguide-baseline/guardrails`. A local `_markdown.js` helper strips frontmatter, fenced code and comments, joins wrapped lines per paragraph and splits prose into sentences. A local `_baseline-data.js` holds the three state names, the four Baseline browsers, the curated feature list and the blanket phrase list. Rules apply only to `.md`, `.markdown` and `.mdx` files and skip other files with a note. `baseline-no-date` is Tier A and promotes on a 100 percent corpus precision and recall gate; the other two are Tier B advisory rules. The corpus scan over skills checks every curated feature recommendation and the alignment fixture pins the public states, the 2.5-year window and the Chrome, Edge, Firefox and Safari set.

## Consequences

Markdown documents can be checked sentence by sentence without adding a Markdown parser dependency, and code fences and frontmatter cannot fake a support claim. The curated list lives in one file and the corpus scan fails when a recommendation loses its state; a new feature is added to that list and the rules apply immediately. Rules skip non-Markdown files, so generated HTML or CSS templates are not mistaken for prose. The alignment fixture makes a public Baseline definition change fail loudly instead of drifting through the skill.

## What would end this

The engine gains a shared Markdown parser or sentence helper that every prose guardrail uses, so the local `_markdown.js` helper becomes redundant; or Baseline replaces its three-state vocabulary with a different public model.

## Alternatives Considered

1. Scan raw lines with regexes only (rejected: wrapped sentences separate the feature from its state across lines).
2. Add an external Markdown parser dependency (rejected: rules import nothing and the helper needs only frontmatter, fences, comments and sentence splitting).
3. Put the curated feature list in each rule (rejected: the three rules and the corpus scan would drift apart).
4. Require `browserslist` in this repository (rejected: no browser build consumes it; the floor is documented in prose only here).
