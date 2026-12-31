---
name: rule-platform-mobile
description: >-
  Use when building mobile applications with Expo or React Native. Covers project shape, navigation, native boundaries, jest-expo testing, store delivery and shared web rules.
tags:
  - "platform"
  - "mobile"
  - "expo"
  - "react-native"
frameworks: [expo, react-native, mobile]
guardrails:
  - mobile-no-stale-skill-id
  - mobile-no-web-only-api
  - mobile-owner-named
  - mobile-test-runner
---

# rule-platform-mobile - Mobile Applications with Expo and React Native

This skill is the platform leaf for **Expo and React Native** apps. It owns the
mobile runtime contract; the renderer still follows the web rules, linked from
[rule-platform-web](../rule-platform-web/SKILL.md) and the styleguides.

Capacitor is watched, not covered: there is no leaf for it until a real project
asks.

## Project shape

- **Expo managed** is the default: Expo builds the native projects and upgrades
  the native layer for you. Use a **bare** workflow only when a native module
  requires direct `android/` or `ios/` edits.
- Keep source in `src/` and routes in `app/` for Expo Router; keep config in
  `app.json` or `app.config.ts` (the TypeScript config when values are computed).
- Ejecting to native projects is rarely the right first answer. Try a config
  plugin first; eject when the module cannot be configured or you must maintain
  native code by hand.

## Navigation

Expo Router uses file-based routes under `app/`; React Navigation uses explicit
navigators. Pick one per app and do not mix two navigation roots.

- Both must satisfy one deep-link contract: a stable scheme, route parameters
  parsed at the boundary, and a fallback for unknown links.
- Expo Router derives deep links from the route tree; verify that the scheme in
  `app.json` or `app.config.ts` matches the links you publish.
- React Navigation keeps the linking config beside the navigator; test cold-start
  and background links, not only in-app navigation.

## Native boundaries

- A native module is code that runs outside JS on iOS or Android; a config plugin
  is the cheaper bridge when setup only edits native config at build time.
- Prefer a JS-only dependency when the feature can stay in JS; verify it does not
  pull a native module before adding it.
- Keep native access behind one module boundary so screens and stores do not
  import platform APIs directly.

## Testing

Testing uses `jest` with the `jest-expo` preset and
`@testing-library/react-native`. The native module layer does not run under
Vitest, which is why Expo and React Native are the exception in
[rule-devops-testing](../rule-devops-testing/SKILL.md). The
`mobile-test-runner` guardrail rejects a Vitest test setup in a native project;
testing policy and coverage are owned by
[rule-process-tdd](../rule-process-tdd/SKILL.md).

## Store delivery

Store delivery has two paths, and they are not interchangeable:

- **Store release**: EAS build profiles and credentials sign the binary, then
  App Store or Play review checks the submitted build. Keep the review checklist
  beside the release config.
- **Over-the-air update**: ship JS and asset updates through EAS Update only for
  changes allowed by the store policy; a new native module or permission needs a
  new store build.
- Signing keys stay in the build service or secret store, never in the repo.
  Release tags and changelogs stay with
  [rule-process-changelog](../rule-process-changelog/SKILL.md).

## Shared web rules

The renderer is a web app: markup, CSS, accessibility and web-platform rules
still apply. Read [rule-platform-web](../rule-platform-web/SKILL.md),
[rule-styleguide-html](../rule-styleguide-html/SKILL.md) and
[rule-styleguide-css](../rule-styleguide-css/SKILL.md) instead of restating them
here. Use platform guards when a browser-only API is optional on native; the
`mobile-no-web-only-api` guardrail catches an unguarded use.

## See also

- [rule-platform](../rule-platform/SKILL.md) - platform area index
- [rule-platform-web](../rule-platform-web/SKILL.md) - web renderer rules
- [rule-process-tdd](../rule-process-tdd/SKILL.md) - testing policy and mobile-test-runner reference
- [rule-devops-testing](../rule-devops-testing/SKILL.md) - jest-expo exception and test setup
- [rule-styleguide-javascript](../rule-styleguide-javascript/SKILL.md) - JS runtime rules
- [rule-styleguide-typescript](../rule-styleguide-typescript/SKILL.md) - TypeScript and tsconfig
