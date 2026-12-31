# Sessions: The Default for Server-Rendered Apps

For a server-rendered monolith, start with **server-side sessions** in a signed, `HttpOnly`, `Secure`, `SameSite` cookie.

### Why Sessions First

- Simplest correct option
- Instant revocation (delete the record)
- No auth state in JavaScript
- Logout = single server-side delete

### Implementation Pattern

```js
// Node.js + Express session pattern
const express = require("express");
const session = require("express-session");
const RedisStore = require("connect-redis").default;
const { createClient } = require("redis");
const crypto = require("node:crypto");

const redisClient = createClient({ url: process.env.REDIS_URL });
redisClient.connect();

const app = express();

app.use(
  session({
    store: new RedisStore({ client: redisClient }),
    name: "sid", // Don't use default 'connect.sid'
    secret: process.env.SESSION_SECRET, // High-entropy, rotated
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true, // JS cannot read it -> blunts XSS exfiltration
      secure: true, // HTTPS only
      sameSite: "lax", // Mitigates CSRF on top-level navigations
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  }),
);

app.post("/login", async (req, res) => {
  // Verify password with Argon2 first (see below)
  const user = await verifyCredentials(req.body.email, req.body.password);
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  // Regenerate session ID on login to prevent session fixation
  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ error: "Session error" });
    req.session.userId = user.id;
    res.json({ ok: true });
  });
});

app.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    res.clearCookie("sid");
    res.json({ ok: true });
  });
});
```

### Session ID Rules

- Generate with `crypto.randomBytes(32)` - OWASP recommends at least 128 bits of entropy
- Never embed sensitive data in the session ID itself
- Rotate the ID on login (`req.session.regenerate()`) to prevent session fixation
- Set an absolute timeout + idle timeout

### Trade-offs

| Concern     | Mitigation                                                   |
| ----------- | ------------------------------------------------------------ |
| **Scaling** | Shared store (Redis) so any instance can resolve any session |
| **CSRF**    | `SameSite=Lax` + CSRF token with constant-time comparison    |
| **XSS**     | `HttpOnly` flag closes the JS read path                      |

### Password Hashing: Argon2

```js
const argon2 = require("argon2");

// Hash before storage
const hash = await argon2.hash(password, {
  type: argon2.argon2id, // Hybrid: resistant to both GPU and side-channel
  memoryCost: 19456, // 19 MiB
  timeCost: 2,
  parallelism: 1,
});

// Verify
const valid = await argon2.verify(hash, password);
```

> OWASP Password Storage Cheat Sheet: Argon2id is the current first-choice algorithm.

---
