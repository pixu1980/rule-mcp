/** Guardrail `vite-host-local`: exposing the dev server needs an explicit allowedHosts list. */
import { blockOf, isJsConfig } from "./_config.js";

/** The host values that listen on all interfaces. */
const EXPOSED_HOST = /^(?:true|["']0\.0\.0\.0["'])$/u;

export const viteHostLocal = {
  id: "vite-host-local",
  label: "Dev server stays local or has an explicit allowedHosts list",
  description:
    "server.host defaults to localhost. Setting host true or 0.0.0.0 listens on every interface, and allowedHosts true allows any host; an exposed server needs an explicit host list.",
  check: (code, context) => {
    if (!isJsConfig(context)) {
      return { pass: true, note: "Not a JS config, skipping" };
    }

    const server = blockOf(String(code), "server");

    if (!server) {
      return { pass: true, failCount: 0, detail: [] };
    }

    const host = /(?:^|[{,\s])["']?host["']?\s*:\s*([^,}\s]+|"[^"]*"|'[^']*')/u.exec(server)?.[1]?.trim();
    const allowed = /(?:^|[{,\s])["']?allowedHosts["']?\s*:\s*(\[[^\]]*\]|true|false)/u.exec(server)?.[1]?.trim();
    const problems = [];

    if (allowed === "true") {
      problems.push("allowedHosts is true (allows any host)");
    }

    if (EXPOSED_HOST.test(host ?? "") && (allowed === undefined || /^\[\s*\]$/u.test(allowed) || allowed === "true")) {
      problems.push("server.host exposes all interfaces without an explicit allowedHosts list");
    }

    return {
      pass: problems.length === 0,
      failCount: problems.length,
      detail: problems,
      suggestion: 'Keep server.host at "localhost", or list explicit hosts in server.allowedHosts and never set it to true.',
    };
  },
};
