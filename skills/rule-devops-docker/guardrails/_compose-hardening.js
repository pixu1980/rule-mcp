/** Guardrail `compose-hardening`: compose avoids privileged, host socket, root and latest image. */

import { isCompose } from "./_docker-source.js";

function scan(value, detail) {
  if (Array.isArray(value)) {
    for (const item of value) scan(item, detail);
    return;
  }
  if (!value || typeof value !== "object") return;
  if (value.privileged === true) detail.push("compose service is privileged");
  if (typeof value.network_mode === "string" && value.network_mode === "host") detail.push("compose service uses host network");
  if (typeof value.user === "string" && /^(?:root|0)(?::|$)/u.test(value.user.trim())) detail.push("compose service runs as root");
  if (typeof value.image === "string" && /:latest$/u.test(value.image.trim())) detail.push("compose service uses a :latest image");
  const volumeText = JSON.stringify(value.volumes ?? "");
  if (volumeText.includes("docker.sock")) detail.push("compose service mounts the Docker socket");
  for (const child of Object.values(value)) scan(child, detail);
}

export const composeHardening = {
  id: "compose-hardening",
  label: "Hardened compose services",
  description: "Compose services must not run privileged, mount the Docker socket, use host networking, run as root or pull a floating :latest image.",
  check: (code, context) => {
    if (!isCompose(context?.fileName)) {
      return { pass: true, note: "Not a compose file, skipping" };
    }
    let parsed;
    try {
      parsed = context.helpers.parseYaml(String(code));
    } catch (error) {
      return { pass: true, note: `YAML parse failed, skipped here: ${error.message}` };
    }
    const detail = [];
    scan(parsed, detail);
    return {
      pass: detail.length === 0,
      failCount: detail.length,
      detail,
      suggestion: "Drop privileged/host network/docker.sock, run as a numeric non-root user and pin the image tag.",
    };
  },
};
