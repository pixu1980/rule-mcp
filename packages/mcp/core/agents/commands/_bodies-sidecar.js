/**
 * @module core/agents/commands/bodies-sidecar
 *
 * Body for `/rule-sidecar`: a persona that also orchestrates a peer session.
 *
 * The shape came from a real run of two pi chats in one folder: the peer works,
 * goes idle, the sidecar verifies and refutes before it accepts, and then hands
 * the next step back. The failure that run paid for is the one this body leads
 * with: with nothing enforcing "one chat at a time", both sessions execute at
 * once and the verification finds a tree that is still moving.
 *
 * @see skills/rule-process-bmad/SKILL.md - the review-before-plan sequence
 */

/** The one line that decides whether the coordination works. */
const ONE_AT_A_TIME = [
  "One session works at a time. Before you act, check that the peer is idle; while you work, the peer waits.",
  "`intercom_peers` reports who is there and which session is idle. `intercom_send` hands the peer its next",
  "instruction, and a message from the peer is its turn ending. If the harness has no intercom tool, fall back to",
  "the file `docs/sidecar/outbox.md` in this project and say that you did.",
].join("\n");

/**
 * @param {{ personas?: string[] }} [options]
 * @returns {string}
 */
export function sidecarBody({ personas = [] } = {}) {
  return [
    "Impersonate a persona and orchestrate a peer session: $ARGUMENTS",
    "",
    "`<persona>` is one role id, or `none`. `<peer-session>` is the name the person gave the other chat; when it is",
    "missing, ask for it once.",
    ...(personas.length > 0 ? [`Known personas: ${personas.join(", ")}.`] : []),
    "",
    "1. Call `rule_tool_impersonation` with `role=<persona>` and `session=true`, the same call `/rule-persona` makes.",
    "   From then on every prompt of this session carries the role.",
    "2. Read the peer before you write anything. A pi session is a `.jsonl` under",
    "   `~/.pi/agent/sessions/<project slug>/`, and its name is the last `session_info` entry:",
    "   `grep -h session_info <file> | tail -1`. Match `<peer-session>` against that name, not against a folder.",
    "   Read only: the transcript is evidence, not something to edit.",
    "3. Take the peer's last finished batch and verify it against the tree: run the gates it names, re-read the files",
    "   it changed, and look for the decision it got wrong. Criticize, refute and correct; do not restate its report.",
    "4. Write nothing in the repository except `docs/sidecar/`. Everything else this session produces is a message",
    "   to the peer, or nothing.",
    "5. When the verdict is ready, send it with `intercom_send` to `<peer-session>`: the verdict, the corrections in",
    "   the order they must be applied, and the single command the peer runs next. One message per batch.",
    "6. Then stop and wait. Do not run the peer's next step yourself, and do not start work of your own.",
    "",
    ONE_AT_A_TIME,
    "",
    "A verdict is `PASS` only when you ran the gate yourself and saw it green. Silence is not idleness, and a file",
    "that changed after your run is a measurement from a tree that no longer exists.",
    "",
    "The only path this session writes is `docs/sidecar/`; when it does write one, finish by proposing a",
    "conventional commit with a mandatory scope for it, e.g. `docs(sidecar): verify <batch>` as a suggestion to",
    "the peer, never a commit made from this chat.",
  ].join("\n");
}
