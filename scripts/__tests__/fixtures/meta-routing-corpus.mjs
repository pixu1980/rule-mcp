/** Routing prompts added by the rule-meta router plan: one per leaf plus a rendering prompt for the meta set. */

/** @type {Array<{ prompt: string, expect: string, area: string, exact?: boolean, note?: string }>} */
export const META_ROUTING_CORPUS = [
  {
    prompt: "astro islands partial hydration",
    expect: "meta-astro",
    area: "meta",
    note: "routes to the Astro leaf without naming the skill",
  },
  {
    prompt: "next server components app router",
    expect: "meta-next",
    area: "meta",
    note: "routes to the Next.js leaf without naming the skill",
  },
  {
    prompt: "nuxt nitro server routes auto imports",
    expect: "meta-nuxt",
    area: "meta",
    note: "routes to the Nuxt leaf without naming the skill",
  },
  {
    prompt: "remix loaders actions nested routing",
    expect: "meta-remix",
    area: "meta",
    note: "routes to the Remix leaf without naming the skill",
  },
  {
    prompt: "rendering with no framework named file based routing",
    expect: "rule-meta-nuxt",
    area: "meta",
    exact: true,
    note: "rendering with no framework named reaches the meta family, not the frontend router",
  },
];
