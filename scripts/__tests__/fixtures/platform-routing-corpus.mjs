/** Routing prompts added by the rule-platform router plan: one per leaf. */

/** @type {Array<{ prompt: string, expect: string, area: string, targetOnly?: boolean, note?: string }>} */
export const PLATFORM_ROUTING_CORPUS = [
  {
    prompt: "authentication strategy web app sessions jwt oauth passkeys",
    expect: "platform-auth",
    area: "platform",
    targetOnly: true,
    note: "routes to the auth leaf in the full union (target-only skill excluded from the base-universe measurement)",
  },
  {
    prompt: "cross platform desktop app process split security",
    expect: "platform-desktop",
    area: "platform",
    note: "routes to the desktop umbrella without naming the skill",
  },
  {
    prompt: "npm package public api dual esm cjs",
    expect: "platform-library",
    area: "platform",
    note: "routes to the library leaf without naming the skill",
  },
  {
    prompt: "pwa offline browser apis seo performance budgets",
    expect: "platform-web",
    area: "platform",
    note: "routes to the web umbrella without naming the skill",
  },
];
