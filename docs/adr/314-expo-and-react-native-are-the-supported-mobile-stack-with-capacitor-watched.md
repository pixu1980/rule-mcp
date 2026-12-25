# 314: Expo and React Native are the supported mobile stack with Capacitor watched

- **Date**: 2026-12-25
- **Status**: accepted
- **Tags**: platform, mobile, expo, react-native, capacitor, decision
- **Author**: Emiliano Pisu <pisuemiliano.1980@gmail.com>

## Context

`rule-platform` advertised mobile (Expo) and carried `mobile` and `expo` tags
with no Puff skill serving mobile; that claim was removed until a mobile skill
exists. Two testing skills already carry an exception for it: `rule-devops-testing`
says Expo and React Native use `jest` with the `jest-expo` preset and
`@testing-library/react-native` because the native module layer does not run
under Vitest, and `rule-process-tdd` repeats the exception and adds a reference
to an `expo` rule that does not exist anywhere in the catalog. The earlier
"12 skills mention Expo" figure was mostly the word _Export_; the honest signal
is two testing exceptions and one dangling rule reference. The detector has no
entries for `expo`, `react-native` or `capacitor`.

## Decision

`rule-platform-mobile` is created as the platform leaf for **Expo and React
Native**. It owns six topics: project shape (managed versus bare workflow,
`app/` and `src/` layout, `app.json`/`app.config.ts`, when ejecting is wrong),
navigation (Expo Router file routes against React Navigation and the deep-link
contract both must satisfy), native boundaries (native modules, config plugins,
JS-only dependencies), testing (`jest` + `jest-expo` +
`@testing-library/react-native`), store delivery (build profiles, signing,
review checklist, OTA updates versus store release) and the shared web rules,
which are linked to `rule-styleguide-*` and `rule-platform-web`, not restated.

The testing exception is a **rule**, not a note: `mobile-test-runner` rejects a
Vitest test setup in an Expo or React Native project. `rule-process-tdd` line 85
cites `mobile-test-runner` instead of the missing `expo` rule, and
`rule-devops-testing` links here rather than carrying the only explanation.
The detector's `FRAMEWORK_SKILL_MAP` gains `expo` and `react-native` when this
skill exists.

**Capacitor is watched, not covered.** It shares the property that the web
rules still apply to its renderer, and nothing in the catalog mentions it; no
skill is created until a real project asks. A Capacitor project is out of scope
for this leaf.

The disputed-case sentence: **an Expo or React Native app routes here for its
project shape, navigation, native boundaries, testing runner and store delivery;
a web renderer keeps `rule-styleguide-*` and `rule-platform-web`; a Capacitor
project has no leaf yet.**

## Consequences

`rule-platform` regains its mobile claim only after this skill lands and the
routing corpus asks for the tags; its row and Quick Selection gain the mobile
leaf. The dangling `expo` rule reference is resolved by naming
`mobile-test-runner`. The catalog gains one platform skill, one platform leaf
in the index and detector entries for the two supported frameworks. Expo and
React Native rules have one owner; Vue or Capacitor habits do not enter the
mobile skill.

## What would end this

Capacitor gains real catalog demand and is promoted to a supported stack, or
the mobile leaf merges into `rule-platform-web` because the renderer rules are
the only content it still owns.

## Alternatives Considered

1. Remove the mobile claim permanently and create no skill (rejected: the two
   testing exceptions and the dangling `expo` rule already reference a missing
   owner; the router cannot stop promising what two skills assume).
2. Cover Expo, React Native and Capacitor in one leaf (rejected: Capacitor has
   zero demand and its model differs; it stays watched).
3. Leave the testing exception as a note in `rule-devops-testing` (rejected:
   the `expo` rule citation already shows a note without an owner drifts).
