/** Guardrail `tauri-update-signed`: the updater verifies a public key or signature. */

import { isConfigOrScript } from "./_tauri-source.js";

const UPDATER = /\bupdater\b|plugins\.updater/iu;
const UPDATE_ACTION = /endpoints|checkForUpdates|plugins\.updater/iu;
const VERIFY = /pubkey|publicKey|public_key|verifySignature|verifyUpdateSignature|signature/iu;

export const tauriUpdateSigned = {
  id: "tauri-update-signed",
  label: "Updater verifies a signature",
  description: "An updater configured with endpoints but no public key or signature check trusts whatever the feed serves. Configure the public key and sign release artifacts.",
  check: (code, context) => {
    if (!isConfigOrScript(context?.fileName)) {
      return { pass: true, note: "Not a Tauri config or script, skipping" };
    }
    const text = String(code);
    if (!UPDATER.test(text) || !UPDATE_ACTION.test(text) || VERIFY.test(text)) {
      return { pass: true, note: "No unsigned updater configured" };
    }
    return {
      pass: false,
      failCount: 1,
      detail: ["updater configured without signature verification or a public key"],
      suggestion: "Add plugins.updater.pubkey and sign release artifacts before publishing.",
    };
  },
};
