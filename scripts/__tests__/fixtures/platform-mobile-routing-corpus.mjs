/** Extra routing prompt added by the rule-platform-mobile plan. */

/** @type {Array<{ prompt: string, expect: string, area: string, note?: string }>} */
export const PLATFORM_MOBILE_ROUTING_CORPUS = [
  {
    prompt: "build an Expo mobile app with file-based routes",
    expect: "platform-mobile",
    area: "platform",
    note: "the prompt names Expo, not the skill",
  },
];
