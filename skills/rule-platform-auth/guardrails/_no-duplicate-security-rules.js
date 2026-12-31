/** Guardrail `auth-no-duplicate-security-rules`: strategy and lifecycle rules stay with their owner. */

const AUTH_DOCUMENT = /rule-platform-auth\/SKILL\.md$/u;
const SECURITY_DOCUMENT = /rule-backend-security\/SKILL\.md$/u;

const AUTH_OWNED = [
  { pattern: /sessions?\s+(?:versus|vs\.?)\s+jwts?/iu, label: "session versus JWT comparison" },
  { pattern: /\bdouble-submit\b/iu, label: "double-submit CSRF pattern" },
  { pattern: /\bHttpOnly\b/u, label: "HttpOnly cookie rule" },
  { pattern: /\bSameSite\b/u, label: "SameSite cookie rule" },
  { pattern: /\bPKCE\b/u, label: "PKCE protocol rule" },
  { pattern: /\bWebAuthn\b/iu, label: "WebAuthn protocol rule" },
  { pattern: /\bpasskeys?\b/iu, label: "passkey rule" },
];

const SECURITY_OWNED = [
  { pattern: /\bJWT verification\b/iu, label: "JWT verification" },
  { pattern: /\bverify(?:ing)? (?:a |the )?JWT\b/iu, label: "JWT verification" },
  { pattern: /\brevoc(?:ation|e|ed|ing)\b/iu, label: "revocation" },
  { pattern: /\blogout\b/iu, label: "logout" },
  { pattern: /\bpassword reset\b/iu, label: "password reset" },
  { pattern: /\bstep-up\b/iu, label: "step-up authentication" },
  { pattern: /\bremembered devices?\b/iu, label: "remembered devices" },
];

export const authNoDuplicateSecurityRules = {
  id: "auth-no-duplicate-security-rules",
  label: "Auth rules stay with their ADR 310 owner",
  description:
    "Rule-platform-auth owns strategy, protocols and credential storage; rule-backend-security owns lifecycle and enforcement. A rule restated in the other skill duplicates its owner and drifts when the owner changes.",
  check: (code, context) => {
    const fileName = String(context?.fileName ?? "");
    const authDocument = AUTH_DOCUMENT.test(fileName);
    const securityDocument = SECURITY_DOCUMENT.test(fileName);

    if (!authDocument && !securityDocument) {
      return { pass: true, note: "Not an auth owner skill, skipping" };
    }

    const owned = authDocument ? SECURITY_OWNED : AUTH_OWNED;
    const owner = authDocument ? "rule-backend-security" : "rule-platform-auth";
    const text = String(code)
      .split("\n")
      .filter((line) => !line.includes(owner))
      .join("\n");
    const detail = owned.filter((entry) => entry.pattern.test(text)).map((entry) => entry.label);

    if (detail.length === 0) {
      return { pass: true, note: "No restated rule from the other owner" };
    }

    const scope = authDocument ? "lifecycle" : "strategy";

    return {
      pass: false,
      failCount: detail.length,
      detail: [`duplicate ${scope} rule restated outside its owner ${owner}: ${detail.join(", ")}`],
      suggestion: `Link ${owner} for these rules instead of restating them; each rule has one owner under ADR 310.`,
    };
  },
};
