/** Guardrail `changelog-release-fetch-depth`: history-reading workflows check out full history. */

const WORKFLOW_FILE = /(?:^|\/)\.github\/workflows\/[^/]+\.ya?ml$/iu;
const HISTORY =
  /\bgit\s+(?:tag|describe|log|rev-list)\b|scripts\/build\/changelog\/index\.mjs[^\n]*--check\b|scripts\/build\/version\/index\.mjs[^\n]*--next\b|scripts\/build\/commit-types\/index\.mjs[^\n]*--lint-range\b/iu;
const CHECKOUT = /^(\s*)-\s+uses:\s*actions\/checkout@/u;

function jobBlocks(body) {
  const lines = body.split("\n");
  const start = lines.findIndex((line) => /^jobs:\s*$/u.test(line));

  if (start === -1) {
    return [];
  }

  const jobs = [];
  let current;

  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index];

    if (/^[^\s#]/u.test(line)) {
      break;
    }

    const header = /^  ([\w-]+):\s*$/u.exec(line);

    if (header) {
      current = { name: header[1], lines: [] };
      jobs.push(current);
      continue;
    }

    current?.lines.push(line);
  }

  return jobs;
}

function checkoutHasDepth(lines) {
  for (let index = 0; index < lines.length; index += 1) {
    const match = CHECKOUT.exec(lines[index]);

    if (!match) {
      continue;
    }

    const indent = match[1].length;
    const block = [lines[index]];

    for (let next = index + 1; next < lines.length; next += 1) {
      const line = lines[next];

      if (line.trim() !== "" && line.length - line.trimStart().length <= indent) {
        break;
      }

      block.push(line);
    }

    if (!/fetch-depth:\s*["']?0["']?\b/u.test(block.join("\n"))) {
      return false;
    }
  }

  return true;
}

export const changelogReleaseFetchDepth = {
  id: "changelog-release-fetch-depth",
  label: "History-reading release and changelog workflows fetch full history",
  description:
    "A workflow that reads tags or git history (changelog --check, version --next, commit range checks) needs `fetch-depth: 0`; a shallow clone has no tags and one commit. A workflow that never touches history is exempt.",
  check: (code, context) => {
    if (!WORKFLOW_FILE.test(String(context?.fileName ?? ""))) {
      return { pass: true, note: "Not a GitHub workflow, skipping" };
    }

    const body = String(code);
    const offenders = [];

    for (const job of jobBlocks(body)) {
      const text = job.lines.join("\n");

      if (HISTORY.test(text) && !checkoutHasDepth(job.lines)) {
        offenders.push(`${job.name}: checkout lacks fetch-depth: 0 while the job reads git history`);
      }
    }

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders,
      suggestion: "Add `with: fetch-depth: 0` to the checkout step of every history-reading job.",
    };
  },
};
