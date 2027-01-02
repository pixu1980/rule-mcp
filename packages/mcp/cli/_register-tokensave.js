/**
 * @module cli/register-tokensave
 *
 * The `tokensave-sync` command: the git hooks' way to put the code graph back on
 * `HEAD` over MCP (`tokensave_sync`) instead of running the TokenSave CLI.
 *
 * The handler is imported inside the action, so `--help` and `--version` stay
 * off the MCP client's import graph.
 */

/** Register the `tokensave-sync` command. */
export function registerTokensaveSyncCommand(program) {
  program
    .command("tokensave-sync")
    .description("Sync the project's TokenSave graph over MCP (the git sync hooks call this)")
    .option("--dir <path>", "project directory (default: cwd)")
    .option("--json", "print the sync result as JSON")
    .allowExcessArguments(false)
    .action(async (options) => {
      const { tokensaveSyncCommand } = await import("./commands/_tokensave-sync.js");

      process.exitCode = await tokensaveSyncCommand({ projectDir: options.dir, json: !!options.json });
    });
}
