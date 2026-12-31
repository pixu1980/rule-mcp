---
name: rule-styleguide-markdown
description: >-
  Use when writing Markdown documentation following rule-mcp style. Covers document structure and frontmatter, GFM elements, links and anchors, Prettier plus markdownlint, and repository generated-doc conventions.
tags:
  - "markdown"
  - "documentation"
  - "writing"
  - "formatting"
  - "gfm"
frameworks: [all]
guardrails:
  - md-fence-language
  - md-final-newline
  - md-heading-order
  - md-no-trailing-spaces
  - md-relative-links
  - md-single-h1
---

# Markdown Style Guide and Standards

## Purpose

- Markdown is for writing docs that are easy to read in plain text and render consistently.
- Optimize for scalability, stable diffs, and predictable structure.

The syntax follows [CommonMark](https://spec.commonmark.org/) plus
[GitHub Flavored Markdown](https://github.github.com/gfm/); the practical guide
is [Markdown Guide](https://www.markdownguide.org/) and
[GitHub Docs](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax).

## Document structure

- Start with exactly one `# Title` at the top.
- Follow with a short intro paragraph stating what the document is and who it is for.
- Use headings in order, do not skip levels (`##` -> `###`, never `##` -> `####`).
- Keep sections focused; split long sections into subheadings.
- Add a table of contents once a document passes roughly two screens, before the
  first section.
- Add YAML frontmatter for the documents the docs site consumes, with `title` and
  the metadata the site reads; keep the H1 matching the title.

```md
---
title: Document title
description: What this page covers in one sentence.
---

# Document title

Short intro that explains what this is and who should read it.
```

## Headings

- Use sentence case for headings unless the project uses a different convention.
- Do not include trailing punctuation in headings.
- Prefer meaningful headings over clever ones.
- Do not duplicate a heading in the same document; anchors collide.

## Lists

- Use `-` for unordered lists, one space after the dash.
- Use `1.` for ordered lists, let the renderer handle numbering.
- Keep list items parallel in grammar.
- For nested lists, indent by 2 spaces per level.

## GFM elements

GitHub Flavored Markdown adds six elements this repository uses on purpose:

1. **Tables** for comparisons and matrices: one header row, an alignment row and
   consistent pipes. Use tables only when they improve comprehension.
2. **Task lists** for plans and checklists: `- [ ]` pending and `- [x]` done.
   The repository's own plans use them.
3. **Footnotes** for source references that would crowd the prose:
   `[^1]` in the text and `[^1]: Source note.` at the end.
4. **Alerts** for the lines a reader must not miss: `> [!NOTE]`,
   `> [!WARNING]`, `> [!TIP]`, `> [!IMPORTANT]` or `> [!CAUTION]`, in place of
   bold paragraphs.
5. **HTML comment markers** for generated content: comment pairs such as
   `<!-- census:begin -->` and `<!-- census:end -->` are invisible in the render
   and mark blocks the generator owns.
6. **Explicit section anchors** for cross-document links: a heading gets a
   stable anchor next to it (for example `<a id="stable-name"></a>`) when a
   renamed heading must not break a link silently.

```md
> [!WARNING]
> This section is generated. Edit the source, not the block.

- [ ] Pending step
- [x] Done step

| Column | Meaning   |
| ------ | --------- |
| `id`   | Stable id |

Text with a footnote.[^1]

[^1]: Source note.
```

GFM is specified in the [GFM specification](https://github.github.com/gfm/);
GitHub documents alerts, task lists and tables in
[GitHub Docs](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax).

## Links

- Use relative paths for internal references between files in this repository.
- Use descriptive link text that names the target; "click here" and "here" are out,
  and raw URLs do not belong in prose.
- Verify an anchor when a link crosses documents. Do not link to a heading slug
  that no longer exists; use an explicit anchor when the heading may change.
- Keep a link on one line with its text; do not wrap the label separately from
  the destination.
- External links use the canonical page URL, not a redirect.

```md
Read [the release guide](./08-release.md#cut-a-release) before tagging.
```

The CommonMark link rules are in
[CommonMark](https://spec.commonmark.org/); GitHub rendering details are in
[GitHub Docs](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax).

## Images

- Use alt text that describes the content and intent.
- Store images in a predictable folder, for example `docs/assets/`.
- Prefer SVG for diagrams.

```md
![Architecture diagram showing data flow](docs/assets/architecture.svg)
```

## Inline code

- Use single backticks for identifiers, filenames, commands, and short snippets.
- Avoid wrapping entire sentences in inline code.

## Code blocks

- Use fenced code blocks with triple backticks.
- Always specify the language when known: `js`, `css`, `html`, `json`, `bash`.
- Keep code blocks focused. If a block is long, extract into a file and link it.

````md
```js
const example = true;
```
````

## Tables

- Use tables only when they improve comprehension.
- Keep tables small and readable.
- Align pipes consistently.

## Formatting rules

- Use 1 blank line between blocks: headings, paragraphs, lists, and code fences.
- Keep lines reasonably short when it improves diffs, but do not hard wrap in a way that harms readability.
- Use consistent indentation: 2 spaces for nested structures.
- End files with a newline.

## Tone and content conventions

- Prefer clear, direct language.
- Explain "why" for decisions, not only "what".
- Avoid unnecessary fluff. Add examples when they reduce ambiguity.
- **ASD-STE100 (~80%).** Write short sentences, active voice, one idea per sentence, and the same word for the same thing. Keep about 20% natural tone. Prefer concrete verbs and named artifacts. Canonical string and banned-pattern scan live in `src/core/directive/_ste100.js` (`STE100_DIRECTIVE`, `scanSte100Prose`). Do not invent a second wording.

## Repo conventions

- Use `kebab-case.md` for docs unless the repo standard differs.
- Use a table of contents for long documents.
- The census markers (`<!-- census:begin -->` and `<!-- census:end -->`) are the
  generated-block contract when a generator owns a block inside a hand-written
  document; keep the pair matched.
- The numbered docs (`docs/13-skills.md` through `docs/23-env-readers.md`) are
  whole generated files: never edit them by hand. Their header says
  `Do not edit this file. pnpm census writes it from the live registries.`
  Add a new owned document to the `GENERATED_DOCS` registry in
  `scripts/reports/census/_docs.mjs`, then run `pnpm census`; do not write into
  a generated file. See [ADR 063](../../docs/adr/063-the-census-generates-eight-numbered-documents-and-three-fenced-blocks-inside-the-chapters-a-person-writes.md).

## Validation and maintenance

- Prettier owns Markdown formatting. The repository `format` and `format:fix`
  scripts run Prettier over `**/*.{js,mjs,json,md}`; run `pnpm format` or
  `pnpm exec prettier --write <file.md>`.
- markdownlint covers the rules Prettier does not: heading order (`MD001`),
  duplicate headings (`MD024`), fence language (`MD040`), empty links (`MD042`),
  trailing spaces (`MD009`) and final newline (`MD047`). The repository
  configuration is [`.markdownlint.json`](../../.markdownlint.json); the
  [markdownlint rule catalog](https://github.com/DavidAnson/markdownlint/blob/main/doc/Rules.md)
  is the citation source. Prettier and markdownlint are complementary, not two
  formatters.
- Check rendered output in the target platform (GitHub, docs site) when adding
  complex formatting. Prettier settings are in [`.prettierrc`](../../.prettierrc).

## Boundaries

- [rule-process-ai](../rule-process-ai/SKILL.md) owns ASCII punctuation, dashes and prose tells.
- [rule-process-ai](../rule-process-ai/SKILL.md) owns American spelling and English-only prose.
- [rule-process-readme](../rule-process-readme/SKILL.md) owns the README structure.
- [rule-process-adr](../rule-process-adr/SKILL.md) owns the ADR template.
- This skill owns the Markdown syntax and document structure those owners write inside.

## Example skeleton

````md
# Document title

Short intro that explains what this is and who should read it.

## Goals

- Goal 1
- Goal 2

## Usage

1. Install dependencies
2. Run the project

## Examples

```js
console.log("Hello, docs");
```
````

---

## See also

- [rule-styleguide](../rule-styleguide/SKILL.md) - Style guides index
- [rule-mcp](../rule/SKILL.md) - Central skill index
