/** Project-skeleton lookup beside the component catalog. */

import { PROJECT_SKELETONS } from "./_project-skeleton.data.js";

/** Every project skeleton, with its name, description and file paths. */
export function listProjectSkeletons() {
  return Object.values(PROJECT_SKELETONS).map(({ name, description, files }) => ({ name, description, files: [...files] }));
}

/** One project skeleton by name, or null when it does not exist. */
export function getProjectSkeleton(name = "web") {
  return PROJECT_SKELETONS[name] ?? null;
}
