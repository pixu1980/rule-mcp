# CSRF Protection

Cookies are sent **automatically** on cross-site requests. Combine defenses:

```js
// 1. SameSite cookie attribute (baseline)
cookie: {
  sameSite: "lax";
}

// 2. CSRF token with constant-time comparison
const crypto = require("node:crypto");

function generateCsrfToken() {
  return crypto.randomBytes(32).toString("hex");
}

function verifyCsrfToken(stored, received) {
  if (!stored || !received) return false;
  return crypto.timingSafeEqual(Buffer.from(stored, "hex"), Buffer.from(received, "hex"));
}

// 3. Custom request header requirement (for SPAs)
// Browsers don't allow cross-site requests to set custom headers
// Require X-Requested-With: XMLHttpRequest or similar
```

### Double-Submit Cookie Pattern (for SPAs)

```js
// Server sets a non-HttpOnly CSRF cookie
res.cookie("csrf_token", token, {
  secure: true,
  sameSite: "strict",
  httpOnly: false, // JS can read this one (but it's not the auth token)
});

// Client reads it and sends it back in a header
fetch("/api/data", {
  headers: { "X-CSRF-Token": readCookie("csrf_token") },
});
```

---
