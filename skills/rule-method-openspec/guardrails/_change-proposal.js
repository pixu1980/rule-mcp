/** Guardrail `openspec-change-proposal`: every active OpenSpec change directory has a proposal. */

const CHANGE_FILE = /(?:^|\/)openspec\/changes\/([^/]+)\//u;
const PROPOSAL = /(?:^|\/)openspec\/changes\/([^/]+)\/proposal\.md$/u;

export const openspecChangeProposal = {
  id: "openspec-change-proposal",
  label: "Active OpenSpec changes carry a proposal",
  description:
    "An OpenSpec change starts from `openspec/changes/<change>/proposal.md` and delta specs. A change directory with no proposal has no stated why or scope; archived changes are historical and exempt.",
  check: (code, context) => {
    const files = context?.fileList;

    if (!Array.isArray(files)) {
      return { pass: true, note: "no file list supplied" };
    }

    const changes = new Set();
    const proposed = new Set();

    for (const file of files) {
      const change = CHANGE_FILE.exec(file)?.[1];

      if (change && change !== "archive") {
        changes.add(change);
      }

      const proposal = PROPOSAL.exec(file)?.[1];

      if (proposal) {
        proposed.add(proposal);
      }
    }

    const missing = [...changes].filter((change) => !proposed.has(change));

    return {
      pass: missing.length === 0,
      failCount: missing.length,
      detail: missing.map((change) => `openspec/changes/${change} has no proposal.md`),
      suggestion: "Start each active change with /openspec-propose so its proposal.md exists beside specs/.",
    };
  },
};
