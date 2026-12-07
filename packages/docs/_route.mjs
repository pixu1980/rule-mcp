/**
 * @module packages/docs/route
 *
 * How a URL becomes a file on disk for the local preview.
 *
 * GitHub Pages serves `/docs/install` from `docs/install.html`, so a link
 * written the way the published site expects works there and 404s here. The
 * preview is what a person checks a page in before pushing, and a preview that
 * answers a different way from production sends the reader looking for the
 * wrong problem: the one clicked first was `/docs/analysis/intercom`.
 *
 * The same order as the host: the path as given, then `.html` when it has no
 * extension, then `index.html` inside a directory.
 */

import { existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

/**
 * The file one URL names, or null when nothing is there or the path escapes the
 * output directory.
 *
 * @param {string} outDir - absolute directory the site was built into
 * @param {string} path - the URL path, starting with `/`
 * @returns {string|null}
 */
export function routeFile(outDir, path) {
  const trimmed = path.endsWith("/") ? path.slice(0, -1) : path;
  const candidates = [join(outDir, trimmed)];

  if (extname(trimmed) === "") {
    candidates.push(join(outDir, `${trimmed}.html`));
  }

  candidates.push(join(outDir, trimmed, "index.html"));

  for (const candidate of candidates) {
    const file = normalize(candidate);

    if (!file.startsWith(normalize(outDir))) {
      return null;
    }

    if (!existsSync(file)) {
      continue;
    }

    try {
      if (statSync(file).isFile()) {
        return file;
      }
    } catch {
      /* a file that vanished between the check and the read is simply not here */
    }
  }

  return null;
}
