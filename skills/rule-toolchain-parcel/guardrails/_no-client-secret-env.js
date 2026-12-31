/** Guardrail `parcel-no-client-secret-env`: client code never reads a secret-looking process.env name. */

/** A statically read process.env property, dotted or bracketed. */
const ENV_READ = /process\.env(?:\.([A-Za-z_$][\w$]*)|\[\s*["']([^"']+)["']\s*\])/gu;

/** A destructured read from process.env. */
const ENV_DESTRUCTURE = /\{([^{}]+)\}\s*=\s*process\.env\b/gu;

/** A name that looks like a credential rather than a public setting. */
const SECRET = /(?:SECRET|TOKEN|PASSWORD|PASSWD|CREDENTIAL|PRIVATE|API_KEY|ACCESS_KEY|AUTH)/iu;

/** Every name read from process.env in the body. */
function readNames(body) {
  const names = [];

  for (const match of body.matchAll(ENV_READ)) {
    names.push(match[1] ?? match[2]);
  }

  for (const match of body.matchAll(ENV_DESTRUCTURE)) {
    for (const part of match[1].split(",")) {
      const name = part.trim().split(":").at(-1)?.trim().replace(/=.*$/u, "");

      if (name && /^[A-Za-z_$][\w$]*$/u.test(name)) {
        names.push(name);
      }
    }
  }

  return names;
}

export const parcelNoClientSecretEnv = {
  id: "parcel-no-client-secret-env",
  label: "No secret-looking env name read in client code",
  description:
    "Anything read from process.env in code that ships to the browser is inlined and public. A name that looks like a credential is exposed the moment the bundle is built.",
  check: (code) => {
    const offenders = readNames(String(code))
      .filter((name) => SECRET.test(name))
      .map((name) => `process.env.${name}`);

    return {
      pass: offenders.length === 0,
      failCount: offenders.length,
      detail: offenders.slice(0, 10),
      suggestion: "Remove the secret from client code; read it in a server process and give the browser a public value.",
    };
  },
};
