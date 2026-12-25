---
name: rule-styleguide-i18n
description: >-
  Use when a product ships in more than one language or region. Covers what to externalize and how to key it, plural and gender rules, locale-aware dates, numbers, currencies and units via Intl, right-to-left layout, and the concatenation habits that cannot be translated.
tags:
  - i18n
  - l10n
  - internationalization
  - localization
  - locale
  - translation
  - plural
  - rtl
  - intl
  - currency
  - timezone
  - date-format
  - styleguide
frameworks: [all]
guardrails:
  - i18n-key-convention
  - i18n-no-hardcoded-strings
  - i18n-no-string-concat
  - i18n-rtl-logical-properties
  - i18n-use-intl-date
  - i18n-use-intl-number
---

# rule-styleguide-i18n - Text that survives a second language

## Purpose

Internationalization is the code change; localization is the content that
follows it. This skill is about the first, because the second is cheap once the
first is right and impossible when it is wrong.

Every rule here comes from the same failure. Something about English was treated
as a property of software rather than a property of English: that plurals have
two forms, that dates read month-first, that a sentence can be assembled from
parts, that text starts on the left.

The standards behind the rules are [CLDR](https://cldr.unicode.org/) and its
[UTS #35](https://unicode.org/reports/tr35/) data, the
[ECMA-402](https://tc39.es/ecma402/) `Intl` specification,
[BCP 47](https://www.rfc-editor.org/rfc/rfc5646) language tags, the
[Unicode Bidirectional Algorithm](https://unicode.org/reports/tr9/), and
[ICU MessageFormat](https://unicode-org.github.io/icu/userguide/format_parse/messages/).

## Externalize the string, not the sentence fragment

A component never holds display text. It holds a key, and the text lives in a
translation file the translator can open without reading code.

The rule people break is the second half of it. Splitting one sentence into two
keys so the code can insert a value in the middle is the same as hardcoding: the
translator receives two fragments and no way to reorder them, and word order is
the first thing that changes between languages.

```js
// Bad: German puts the verb where English puts the object
t("cart.you_have") + count + t("cart.items_in_cart");

// Good: one key, one placeholder, one sentence the translator can rewrite whole
t("cart.summary", { count });
```

The same applies to punctuation, spacing and capitalization. French wants a
space before a colon, German capitalizes nouns, Japanese has no spaces between
words. None of that is the component's business. The placeholder syntax and its
plural/select grammar come from
[ICU MessageFormat](https://unicode-org.github.io/icu/userguide/format_parse/messages/).

## Translation keys name the meaning, never the English

A key is an identifier, so it follows the rules identifiers follow: it describes
what the string is for, not what it currently says.

| Key                          | Verdict                                            |
| ---------------------------- | -------------------------------------------------- |
| `checkout.button.submit`     | Good. Survives the copy change                     |
| `checkout.click_here_to_pay` | Bad. Renamed the day marketing rewrites the button |
| `ClickHere`                  | Bad. Neither semantic nor namespaced               |

One semantic key per string, namespaced by feature, and never reuse a key
across two places because the English happens to match. "Open" as a button and
"Open" as a status are the same word in English and two different words almost
everywhere else. Key and message conventions are the CLDR/UTS #35 message model
as carried by [ICU MessageFormat](https://unicode-org.github.io/icu/userguide/format_parse/messages/).

## Plurals, gender and ordinals have more than two forms

English has one and other. Russian has one, few, many and other; Arabic has six;
Japanese has one. Any code that branches on `count === 1` has hardcoded English
grammar into a language switch.

```json
{
  "cart.summary": {
    "one": "You have 1 item in your cart",
    "other": "You have {count} items in your cart"
  }
}
```

Let the i18n library pick the branch, and let it use `Intl.PluralRules` under
the hood - that is the browser's copy of the [CLDR](https://cldr.unicode.org/)
data, and it knows which forms a locale has. Provide the forms English needs
and let the translation file for each locale carry the forms that locale needs;
the extra categories are the translator's job, not a shape the source language
has to anticipate. The category rules are defined in
[UTS #35](https://unicode.org/reports/tr35/) and implemented by
[ECMA-402](https://tc39.es/ecma402/).

Zero is worth a form of its own even where the grammar does not demand one:
"You have 0 items" is grammatical and reads like a bug.

## Gender and ordinals are the same problem

A string that adapts to who it is about ("she updated her profile") needs the
gender as a parameter, selected by the translation, exactly as count is. Do not
resolve it in code and pass the resolved pronoun in, because the pronoun is not
the only word that changes: adjectives and participles agree in most Romance and
Slavic languages. Select gender with ICU `select`, or a message format that
supports it; see [ICU MessageFormat](https://unicode-org.github.io/icu/userguide/format_parse/messages/).

Ordinals go through `Intl.PluralRules` with `type: "ordinal"`. "1st, 2nd, 3rd,
4th" is an English pattern and a string template that appends "th" is wrong four
times in every hundred, in one language, and wrong always in the others. See
[MDN `Intl`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl)
and [ECMA-402](https://tc39.es/ecma402/).

## Dates, times and the timezone strategy

```js
new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(date);
```

Never hand-assemble a date from parts, and never ship a format string. `MM/DD`
and `DD/MM` are the same eight characters and a different day, twelve times a
year, silently.

Two decisions have to be explicit every time:

- **Which timezone.** The server's, the user's, or the event's. Store instants in
  UTC, and render in the timezone that makes the sentence true - a flight departs
  in the airport's timezone, a report covers the account's.
- **Which clock.** 12-hour with an AM/PM marker or 24-hour is a locale property.
  Read it from the locale rather than from a setting nobody will find.

### Timezone strategy

- **Store instants in UTC.** Persist ISO 8601 timestamps with `Z` or epoch
  values; never store a local wall-clock time as if it were an instant.
- **Pass `timeZone` explicitly.** Every `Intl.DateTimeFormat` call names its
  zone. Never rely on the server, build runner, or browser timezone.
- **Choose the zone from the data.** Use the user's profile for personal dates,
  the account's or event's zone for business data, and UTC for logs. The
  server's local zone is never the default.
- **Date-only values are calendar dates.** A birthday, deadline, or invoice date
  is not an instant; keep it as a date value and format it without shifting it
  across zones.
- **When the zone is unknown, use UTC and label it.** Do not silently borrow
  the runtime zone. Show the zone when a time crosses zones.

Timezone and calendar data come from [CLDR](https://cldr.unicode.org/) /
[UTS #35](https://unicode.org/reports/tr35/) and the formatting API from
[ECMA-402](https://tc39.es/ecma402/); see
[MDN `Intl`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl).

## Numbers, currencies and units: Intl.NumberFormat

The separators invert. `1.234,56` and `1,234.56` are the same number, and a
parser that assumes one reads the other off by three orders of magnitude.

```js
new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(amount);
new Intl.NumberFormat(locale, { style: "unit", unit: "kilometer" }).format(distance);
```

Currency is two independent facts and they are routinely confused. The locale
decides where the symbol goes and how the digits group; the currency code decides
what the money is. A price in euros shown to a US user is still euros, formatted
American - it is not converted by changing the locale, and formatting is never
the place a conversion happens.

Units follow the region, not the language: `en-US` wants miles and Fahrenheit,
`en-GB` wants miles and Celsius. Convert the value first, then format it; the
`unit` option formats what you give it and does no arithmetic. See
[ECMA-402](https://tc39.es/ecma402/) and
[MDN `Intl`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl).

## The other Intl constructors

The formatting APIs beyond dates and numbers cover the rest of the locale data:

- **`Intl.PluralRules`** selects cardinal and ordinal categories; never branch
  on `count === 1`.
- **`Intl.RelativeTimeFormat`** formats "3 days ago" with the locale's grammar
  instead of a hand-written ladder.
- **`Intl.ListFormat`** joins a list with the locale's conjunction and
  punctuation (`and`, `e`, `und`, `、`).
- **`Intl.DisplayNames`** names regions, languages, scripts, currencies and
  calendar types in the user's language.
- **`Intl.Segmenter`** splits graphemes, words and sentences; use it for text
  length, cursor movement and search, not `String#length` or `split(" ")`.
- **`Intl.Collator`** sorts and compares text in locale order; use it for
  `localeCompare`-style sorting instead of code-point order.

All six read [CLDR](https://cldr.unicode.org/) data through
[ECMA-402](https://tc39.es/ecma402/); the reference is
[MDN `Intl`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl).

## Right to left is a layout property, not a text property

Arabic, Hebrew, Persian and Urdu mirror the interface, not only the sentences.
Set `dir` on the document root from the locale and let the cascade do the rest,
which it will only if the CSS was written with logical properties:

| Physical           | Logical                 |
| ------------------ | ----------------------- |
| `margin-left`      | `margin-inline-start`   |
| `padding-right`    | `padding-inline-end`    |
| `text-align: left` | `text-align: start`     |
| `left: 0`          | `inset-inline-start: 0` |

Icons that encode direction (back, forward, indent, undo) mirror with the layout;
icons that encode a thing (a play button, a logo, a clock) do not. Anything
positioned with a physical offset in JavaScript needs the same treatment as the
CSS, and that is usually where the first RTL bug is found. See
[rule-styleguide-css](../rule-styleguide-css/SKILL.md) for logical properties and
the [Unicode Bidirectional Algorithm](https://unicode.org/reports/tr9/).

Bidirectional control characters have narrow uses. Unicode isolates (`U+2066`
LRI, `U+2067` RLI, `U+2068` FSI, `U+2069` PDI) can wrap an inline foreign or
user-generated run; legacy embeddings and overrides (`U+202A` LRE,
`U+202B` RLE, `U+202C` PDF, `U+202D` LRO, `U+202E` RLO) are for legacy
protocols. Do not put bidi controls in translation files or use an
override to fake layout direction; set `dir` and use logical CSS instead.

## Language, direction and fonts

- **`lang` on the document root.** Set `<html lang="...">` from the active
  locale using a valid BCP 47 tag such as `en`, `pt-BR`, `zh-Hans-CN`, `ar-EG` or
  `sr-Latn-RS`. The alpha-2 language is the minimum; region and script follow
  [BCP 47](https://www.rfc-editor.org/rfc/rfc5646).
- **`lang` on a foreign run.** Wrap a quoted or embedded phrase from another
  language in an element with its own `lang`, for example
  `<span lang="fr">déjà vu</span>`. A screen reader switches pronunciation at
  the run boundary.
- **`dir` on the document root.** Derive `ltr` or `rtl` from the locale; use
  `dir="auto"` only for user-generated text whose language is unknown.
- **Boundary with accessibility.** `lang` and `dir` are accessibility
  attributes before they are i18n ones; `a11y-html-lang` in
  [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md) owns the check that
  the document declares its language. This skill owns the value chosen from the
  locale.
- **Fonts cover every script shipped.** Each locale's font stack must include
  glyphs for its script, with fallbacks for CJK, Arabic, Hebrew, Devanagari and
  Cyrillic as needed. Do not render text in an icon font or bake text into an
  image, and test with a real translation rather than only Latin text.
- **Locales choose wording, fonts choose glyph coverage.** A translation that
  falls back to tofu boxes is a broken font stack, not a translation defect.

The language-tag standard is [BCP 47](https://www.rfc-editor.org/rfc/rfc5646);
direction and bidi handling are in the
[Unicode Bidirectional Algorithm](https://unicode.org/reports/tr9/).

## Translation file formats

| Format                                                                                  | Use when                                                       | Trade-off                                                                 |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Nested JSON                                                                             | The application reads keys directly or through an i18n library | Easy diff, no built-in plural/select; the library defines its placeholder |
| [ICU MessageFormat](https://unicode-org.github.io/icu/userguide/format_parse/messages/) | Messages need plural, select or gender grammar                 | Portable rich syntax, needs an ICU parser; literal braces must be escaped |
| [XLIFF 2.0](https://docs.oasis-open.org/xliff/xliff-core/v2.0/xliff-core-v2.0.html)     | Translator exchange and TMS round-trips                        | XML with notes and states, verbose; not loaded directly by the app        |

Choose one runtime format per project and one exchange format when a TMS is
involved. XLIFF carries source, target, notes and state; JSON and ICU carry what
the application runs. Do not let two runtime formats share one key space.

## Translator context and text expansion

Every key ships with the context a translator needs:

- where the string appears (screen, dialog, button, error, email);
- a screenshot or a written description of the action and tone;
- the maximum length the layout allows, if any;
- placeholder meaning, plural/gender notes and whether markup is allowed.

Store that context in the translation file comments or in XLIFF notes; see
[XLIFF 2.0](https://docs.oasis-open.org/xliff/xliff-core/v2.0/xliff-core-v2.0.html).
Translating without context is guessing, and the guess ships.

Plan for text expansion. German and Finnish routinely run longer than English,
and a layout that fits the English string breaks. Let containers wrap and
grow, avoid fixed pixel widths and heights on labels, test the longest plausible
translation, and pass the real maximum length to the translator instead of
clipping the result in CSS. See
[rule-styleguide-css](../rule-styleguide-css/SKILL.md) for logical properties and
layout rules.

## Pseudo-localization finds the breakage before a translator does

A pseudo-localization pass runs the app in a fake locale that takes every string
through the translation pipeline and returns it accented and about 40% longer:
`[Ŝàvè çĥàñĝèŝ ~~~~~]`. Three classes of bug appear immediately, and all three
are cheaper now than after the copy exists.

- **Hardcoded strings** stay in plain English and stand out on the page.
- **Fixed-width containers** clip, because German is routinely a third longer
  than English and a button sized to its English label is sized wrong.
- **Concatenation** shows up as a sentence with one accented half.

The repository script is
[`scripts/ci/pseudo-locale/index.mjs`](../../scripts/ci/pseudo-locale/index.mjs).
It reads a nested JSON message file, accents every human-readable string, wraps
it in brackets, pads it by roughly 40%, and preserves placeholders, ICU braces,
HTML tags and URLs:

```bash
node scripts/ci/pseudo-locale/index.mjs messages.en.json > messages.en-XA.json
```

Use the pseudo locale `en-XA` as a rendering locale in CI. A plain-English
string in that render is hardcoded, a clipped label is a layout bug, and a
sentence with mixed accents is concatenation. The script itself is the transform
contract; [CLDR](https://cldr.unicode.org/) and
[BCP 47](https://www.rfc-editor.org/rfc/rfc5646) define the locale data and the
private-use tag.

## Wire the checks into CI, not into a checklist

Extraction and validation are mechanical, so they belong in the pipeline:
extract keys from the source, fail on a key used in code and missing from the
base locale, and report locales below a coverage threshold rather than blocking
on them - a missing translation should fall back to the base language visibly,
not crash and not render the raw key.

Translation memory lives in the TMS (Phrase, Lokalise, Crowdin are the usual
three) and the export is what the build consumes. Nobody edits a non-base locale
file by hand, because that edit is overwritten on the next sync and the loss is
silent. Exchange formats such as
[XLIFF 2.0](https://docs.oasis-open.org/xliff/xliff-core/v2.0/xliff-core-v2.0.html)
keep translator notes and states round-trippable.

## What never goes in a translation file

- **Anything that is not text a user reads.** Not URLs, not tokens, not enum
  values, not the string a `switch` compares against. A translator will
  eventually translate it.
- **Markup with logic in it.** Inline `<strong>` inside a translated sentence is
  fine and often necessary; a template with a conditional is not. Keep the
  message grammar inside [ICU MessageFormat](https://unicode-org.github.io/icu/userguide/format_parse/messages/).
- **Text that is legally fixed.** A license, a regulated disclosure or a brand
  name is copy that is reviewed and replaced, not translated in place.

## Checklist before shipping a feature

- [ ] No display string in a component, and no sentence assembled from keys
- [ ] Keys are semantic and namespaced by feature
- [ ] Counts use plural forms, not a `count === 1` branch
- [ ] Gender and ordinals use ICU select/PluralRules, not English suffixes
- [ ] Dates, times, numbers, currencies and units go through `Intl.*`
- [ ] Timezone chosen deliberately, passed explicitly, and stored in UTC
- [ ] `lang` is set per document and per foreign-language run; `dir` comes from the locale
- [ ] Font stacks cover every script shipped
- [ ] CSS uses logical properties, and `dir` is set from the locale
- [ ] Translation files carry format choice, context and maximum lengths
- [ ] Pseudo-localization script run, with no plain-English strings and no clipping
- [ ] CI fails on a missing key in the base locale

## See also

- [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md) - `lang` and `dir` are accessibility attributes before they are i18n ones
- [rule-styleguide-css](../rule-styleguide-css/SKILL.md) - logical properties and the cascade that makes RTL free
- [rule-data-validation](../rule-data-validation/SKILL.md) - addresses, phone numbers and tax IDs vary by country the same way text varies by language
- [rule-styleguide-javascript](../rule-styleguide-javascript/SKILL.md) - where the formatting calls live
- [rule-frontend](../rule-frontend/SKILL.md) - framework-level wiring for the locale provider
