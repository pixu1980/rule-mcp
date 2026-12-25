---
name: rule-platform-web
description: >-
  Use when building browser-based web applications. Covers performance budgets, PWA and offline behaviour, Baseline browser APIs that replace a dependency, and SEO and social metadata.
tags:
  - "platform"
  - "web"
frameworks: [all]
guardrails:
  - platform-budget-single-source
  - platform-no-duplicate-core-rules
  - platform-no-second-chooser
  - platform-no-stale-skill-id
  - platform-owner-named
  - platform-scaffold-heading
---

# rule-platform-web - Web Platform Umbrella

This skill is the thin umbrella for browser-based apps. It owns performance budgets, PWA and offline behaviour, the browser-API catalog that replaces a dependency, and SEO/social metadata. Every other web concern points at its named owner.

## When to use

- Setting performance budgets and Core Web Vitals targets
- Adding PWA offline support, a manifest or a service worker
- Replacing a dependency with a Baseline browser API
- Defining SEO and social metadata

## Core rules

The inherited markup and CSS rules live in rule-styleguide-css and rule-styleguide-html. Choose a framework with rule-frontend; file layout with rule-styleguide-file-tree; code splitting and build with rule-toolchain-vite; environment files with rule-styleguide-configuration; error responses with rule-backend and rule-devops-observability; security and CSP with rule-frontend and rule-devops-docker; deployment with rule-devops; accessibility with rule-styleguide-a11y; internationalization with rule-styleguide-i18n; design tokens and CSS with rule-ui-design-system and rule-styleguide-css. `rule-mcp init` reports the matching project-skeleton template.

## Budgets

| Metric                          | Target            | Tool                    |
| ------------------------------- | ----------------- | ----------------------- |
| LCP (Largest Contentful Paint)  | < 2.5s on slow 3G | Lighthouse CI           |
| INP (Interaction to Next Paint) | < 200ms           | Web Vitals library      |
| CLS (Cumulative Layout Shift)   | < 0.1             | Lighthouse CI           |
| TBT (Total Blocking Time)       | < 200ms           | Lighthouse CI           |
| Bundle size (initial)           | < 150KB gzipped   | bundlesize / size-limit |
| Time to Interactive             | < 3.5s on slow 3G | Lighthouse CI           |

## PWA and offline

- **Offline support**: Service worker with cache-first strategy for assets, network-first for data.
- **Web App Manifest**: `manifest.json` with `display: standalone`, theme color, icons.
- **App shell**: Cache the app shell on first load for instant subsequent opens.
- **Lazy registration**: Register service worker after first meaningful paint.

## Browser APIs that replace a dependency

Check the platform before adding a package. Each is available in every Baseline browser and replaces something that used to be a dependency. Framework workers live with [rule-frontend-workers](../rule-frontend-workers/SKILL.md).

| Instead of                                    | Use                                    | Note                                                                                    |
| --------------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------- |
| axios, request                                | `fetch` + `AbortSignal.timeout()`      | Global in browsers and Node                                                             |
| a state library, for simple persistence       | `localStorage` / `sessionStorage`      | Synchronous: keep writes small                                                          |
| scroll-event libraries                        | `IntersectionObserver`                 | Lazy loading, infinite scroll, view tracking                                            |
| resize-detection utilities                    | `ResizeObserver`                       | Element-level, not just viewport                                                        |
| custom share menus                            | `navigator.share()`                    | Native sheet, needs a user gesture and HTTPS                                            |
| upload helpers                                | File API + `FormData`                  | `URL.createObjectURL` for previews                                                      |
| desktop-style file pickers                    | File System Access API                 | Real read/write handles; Chromium for now, feature-detect                               |
| worker-pool libraries                         | `Worker` + `structuredClone`           | See [rule-frontend-workers](../rule-frontend-workers/SKILL.md)                          |
| crypto packages                               | `crypto.subtle`, `crypto.randomUUID()` | Never hand-roll what SubtleCrypto already does                                          |
| modal libraries                               | `<dialog>` + `showModal()`             | Focus trap, `Esc`, inert background, `::backdrop` - all free                            |
| lock/mutex helpers                            | Web Locks API                          | Coordinate across tabs of the same origin                                               |
| gzip helpers                                  | Compression Streams API                | `CompressionStream("gzip")`                                                             |
| date libraries                                | `Temporal`, `Intl.DateTimeFormat`      | Feature-detect Temporal, it is still landing                                            |
| copy-to-clipboard helpers                     | `navigator.clipboard.writeText()`      | Needs a user gesture and a secure context; read access prompts                          |
| polling for DOM changes                       | `MutationObserver`                     | Batched, asynchronous; disconnect it or it outlives the thing it watched                |
| cross-tab state via `storage` events          | Broadcast Channel API                  | Named channel between same-origin contexts, including workers                           |
| timers that keep running in a hidden tab      | Page Visibility API                    | Stop polling and pause media on `visibilitychange`                                      |
| hand-rolled timing instrumentation            | `PerformanceObserver`                  | Subscribes to real entries: paint, layout shift, long tasks, resources                  |
| a routing library's matcher, for simple cases | URL Pattern API                        | Feature-detect; it is not everywhere yet                                                |
| a hack to stop the screen dimming             | Screen Wake Lock API                   | Release it explicitly, and re-acquire after visibility returns                          |
| an animation library, for discrete effects    | Web Animations API                     | `element.animate()` returns a controllable animation with a promise                     |
| a recorder dependency                         | MediaRecorder API                      | Chunks arrive as events; container support varies, so check it                          |
| a toast for something that happened elsewhere | Notification API                       | Permission is a one-shot request; asking on page load is how you get denied permanently |

Native is not automatically better. A library still wins when it covers browser quirks you would otherwise handle yourself, when the API is behind a flag or Chromium-only, or when you need behavior the platform does not offer. Decide per case, feature-detect, and keep a fallback where support is partial.

## SEO and social

- **Meta tags**: `<title>` and `<meta name="description">` on every page.
- **Open Graph**: `og:title`, `og:description`, `og:image`, `og:url` for social sharing.
- **Structured data**: JSON-LD for pages, articles and products.
- **Sitemap**: `sitemap.xml` for search engines.
- **Canonical URLs**: prevent duplicate content issues.

## See also

- [rule-platform](../rule-platform/SKILL.md) - platform area index
- [rule-frontend](../rule-frontend/SKILL.md) - framework choice
- [rule-styleguide-css](../rule-styleguide-css/SKILL.md) and [rule-styleguide-html](../rule-styleguide-html/SKILL.md) - markup and CSS owners
- [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md) - accessibility rules
- [rule-devops](../rule-devops/SKILL.md) - deployment and operations
- [rule-platform-mobile](../rule-platform-mobile/SKILL.md) - the mobile sibling platform
