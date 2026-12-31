/** Guardrail `electron-update-signed`: an update path verifies a signature. */

import { isJsFile } from "./_electron-source.js";

const UPDATE_USE = /\b(?:autoUpdater|electron-updater)\b/u;
const UPDATE_ACTION = /\b(?:checkForUpdates|setFeedURL|quitAndInstall)\b/u;
const SIGNATURE = /\b(?:verifyUpdateCodeSignature|verifySignature|verifyUpdateSignature|forceCodeSigning)\b/iu;

export const electronUpdateSigned = {
  id: "electron-update-signed",
  label: "Updates verify a signature",
  description:
    "An update path that downloads or applies a release without verifying its signature trusts whatever the feed serves. Verify the signature before applying an update.",
  check: (code, context) => {
    if (!isJsFile(context?.fileName)) {
      return { pass: true, note: "Not a JavaScript or TypeScript file, skipping" };
    }
    const text = String(code);
    if (!UPDATE_USE.test(text) || !UPDATE_ACTION.test(text) || SIGNATURE.test(text)) {
      return { pass: true, note: "No unsigned update path found" };
    }
    return {
      pass: false,
      failCount: 1,
      detail: ["update path has no signature verification"],
      suggestion: "Verify the update signature before applying it, for example with verifyUpdateCodeSignature and a signed release feed.",
    };
  },
};
