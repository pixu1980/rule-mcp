/** Session command registrar: the `adr` command. */

/** Register the `adr` command. */
export function registerAdrCommand(program) {
  program
    .command("adr")
    .description("Create a new Architecture Decision Record (ADR)")
    .argument("[action]", "new")
    .argument("[title]")
    .option("--status <s>", "proposed | accepted (default) | deprecated | superseded")
    .option("--context <text>", "context forcing factors")
    .option("--decision <text>", "decision made and why")
    .option("--consequences <text>", "positive and negative consequences")
    .option("--tags <list>", "comma-separated tags (default: architecture)")
    .option("--ends-when <text>", "what would end this decision: the observation that makes it wrong")
    .option("--alternatives <text>", "an alternative considered (repeatable)", (value, previous) => [...previous, value], [])
    .option("--supersedes <n>", "three-digit number of the record this one replaces")
    .option("--superseded-by <n>", "three-digit number of the record that replaces this one")
    .allowExcessArguments(false)
    .action(async function adrAction(action, title, options, command) {
      if (action !== "new" || !title) {
        command.outputHelp();

        return;
      }

      const { callTool } = await import("../tools/router/index.js");
      const { loadAllSkills } = await import("../core/skills/index.js");
      await loadAllSkills();
      const result = await callTool("rule_tool_process_adr", {
        title,
        status: options.status ?? "accepted",
        context: options.context ?? "",
        decision: options.decision ?? "",
        consequences: options.consequences ?? "",
        tags: (options.tags ?? "architecture").split(","),
        endsWhen: options.endsWhen,
        alternatives: options.alternatives,
        supersedes: options.supersedes,
        supersededBy: options.supersededBy,
        // CLI `adr new` is an intentional record; default policy is handoff-only.
        moment: "handoff",
      });

      process.stdout.write(`${result.content[0].text}\n`);
    });
}
