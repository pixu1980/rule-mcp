/** @module core/telemetry/store/retention-sweep */

import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

import { projectsRoot } from "@mcp/cli/paths/index.js";

import { RAW_RETENTION_DAYS } from "./_constants.js";
import { rollupFile } from "./_paths.js";

/** One day, in milliseconds. */
const DAY_MS = 86_400_000;

/**
 * Delete every project state directory whose telemetry files are all past
 * retention (WS2-T2). A project with no telemetry file is left alone, because
 * another feature may own it.
 *
 * @param {{ now?: number }} [options]
 * @returns {{ removed: string[] }}
 */
export function sweepProjects({ now = Date.now() } = {}) {
  const root = projectsRoot();
  const cutoff = now - RAW_RETENTION_DAYS * DAY_MS;
  const removed = [];
  let names;

  try {
    names = readdirSync(root);
  } catch {
    return { removed };
  }

  for (const name of names) {
    const dir = join(root, name);

    try {
      if (!statSync(dir).isDirectory()) {
        continue;
      }
    } catch {
      continue;
    }

    const files = ["telemetry.jsonl", "telemetry-rollup.json"].map((file) => join(dir, file)).filter((file) => existsSync(file));

    if (files.length === 0 || files.some((file) => statSync(file).mtimeMs >= cutoff)) {
      continue;
    }

    rmSync(dir, { recursive: true, force: true });
    removed.push(name);
  }

  return { removed };
}

/**
 * Drop the rollup file when nothing has written it for the retention window
 * (WS3-T3). A rollup nobody refreshes is a store with no age limit otherwise.
 *
 * @param {{ now?: number }} [options]
 * @returns {boolean} whether the file was removed
 */
export function purgeRollup({ now = Date.now() } = {}) {
  const file = rollupFile();
  const cutoff = now - RAW_RETENTION_DAYS * DAY_MS;

  try {
    if (existsSync(file) && statSync(file).mtimeMs < cutoff) {
      rmSync(file, { force: true });

      return true;
    }
  } catch {
    /* an unreadable rollup is left for the next run */
  }

  return false;
}
