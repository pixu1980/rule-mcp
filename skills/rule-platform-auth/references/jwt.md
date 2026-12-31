# JWTs & Tokens: Stateless Scaling with a Revocation Cost

Reach for **raw JWTs** only when you have a **concrete stateless-scaling reason**:

- API serving multiple client types
- Microservices passing identity between themselves
- Cross-domain access where cookies are awkward

### The Hard Problem: Revocation

Because a JWT is self-contained, it stays valid until expiry **no matter what your server thinks**. Instant logout requires:

1. **Short-lived access tokens** (15 minutes) + refresh-token rotation, OR
2. A **server-side deny-list** checked on every request - which reintroduces the state JWTs were meant to eliminate

> **RFC 9700** (OAuth 2.0 Security BCP, January 2025) is the ratified anchor for refresh-token rotation and short access-token lifetimes.

### Implementation Pattern

```js
// jwt-utils.js
const jwt = require("jsonwebtoken");
const crypto = require("node:crypto");

const ACCESS_TTL = "15m";
const REFRESH_TTL = "7d";
const REFRESH_FAMILY_TTL = "30d";

function signAccessToken(userId, roles = []) {
  return jwt.sign({ sub: userId, roles, type: "access" }, process.env.JWT_PRIVATE_KEY, {
    algorithm: "RS256", // Never accept "none"; pin the algorithm
    expiresIn: ACCESS_TTL,
    issuer: "myapp",
    jwtid: crypto.randomUUID(), // Unique ID for potential deny-listing
  });
}

function signRefreshToken(userId, familyId) {
  // Rotation: each refresh creates a new token, invalidates the old one
  // Family: all tokens in the same family are invalidated on theft detection
  return jwt.sign({ sub: userId, type: "refresh", family: familyId }, process.env.JWT_REFRESH_SECRET, {
    algorithm: "HS256",
    expiresIn: REFRESH_TTL,
    jwtid: crypto.randomUUID(),
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_PUBLIC_KEY, {
    algorithms: ["RS256"], // Pin the algorithm - critical
    issuer: "myapp",
  });
}

// Refresh with rotation + reuse detection
async function rotateRefreshToken(oldToken) {
  let decoded;
  try {
    decoded = jwt.verify(oldToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new Error("Invalid refresh token");
  }

  // Check if this token has already been used (reuse detection)
  const wasUsed = await redis.get(`used_refresh:${decoded.jti}`);
  if (wasUsed) {
    // Token reuse = potential theft - invalidate the entire family
    await redis.del(`refresh_family:${decoded.family}`);
    throw new Error("Token reuse detected - family invalidated");
  }

  // Mark this token as used
  await redis.setex(`used_refresh:${decoded.jti}`, 7 * 86400, "1");

  // Issue new pair
  const newAccess = signAccessToken(decoded.sub);
  const newRefresh = signRefreshToken(decoded.sub, decoded.family);

  // Store family reference (for family-wide invalidation if needed)
  await redis.sadd(`refresh_family:${decoded.family}`, decoded.jti);

  return { accessToken: newAccess, refreshToken: newRefresh };
}
```

### Token Storage: The Golden Rule

> 🔴 **Storing JWTs in `localStorage` is an anti-pattern.** Any XSS on your page can read and exfiltrate the token.

| Storage            | XSS-safe?                  | CSRF-safe?                          | Recommendation                          |
| ------------------ | -------------------------- | ----------------------------------- | --------------------------------------- |
| `localStorage`     | ❌ Any XSS reads it        | ✅ Not auto-sent                    | **Never for tokens**                    |
| `sessionStorage`   | ❌ Any XSS reads it        | ✅ Not auto-sent                    | **Never for tokens**                    |
| `HttpOnly` cookie  | ✅ JS can't read           | ❌ Auto-sent (need CSRF protection) | **✅ Recommended**                      |
| In-memory variable | ✅ Not accessible from DOM | ✅ Not auto-sent                    | ✅ For SPAs + silent refresh via cookie |

**The recommended pattern**: store tokens in `HttpOnly` cookies. For SPAs, keep the access token in a short-lived `HttpOnly` cookie and use a silent refresh endpoint. The JavaScript layer never touches the raw token.

```js
// Setting the access-token cookie from the server
res.cookie("access_token", accessToken, {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  maxAge: 15 * 60 * 1000, // 15 minutes
  path: "/api", // Only sent to API routes
});
```

---
