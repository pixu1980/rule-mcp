# OAuth 2.0/2.1 + OIDC: Delegated Identity

Use OAuth 2.0 + OpenID Connect when you need:

- "Sign in with Google/GitHub/Microsoft"
- Enterprise SSO (Okta, Azure AD)
- Delegated API access

### The Standard

- **OAuth 2.0**: RFC 6749 - delegated authorization (access tokens)
- **OpenID Connect**: Layers identity on top - tells you _who_ the user is (id_token)
- **OAuth 2.1**: IETF draft-15 (March 2026) - not yet RFC, but direction is settled:
  - PKCE **required** for all authorization code flows
  - Exact redirect-URI matching (no wildcards)
  - Implicit grant and password grant **removed**

> Treat OAuth 2.1 as the target profile. Major identity providers already enforce PKCE and exact URI matching.

### When OAuth is Overkill

For an MVP with **first-party login only** (no social sign-in, no SSO), OAuth adds machinery you won't use: authorization codes, PKCE, scopes, redirect URIs, JWKS key rotation. Start with sessions or a managed provider instead.

### Implementation Pattern (Authorization Code + PKCE)

```js
// server.js - OAuth 2.1-compliant flow
const crypto = require('node:crypto');

// Step 1: Generate PKCE code verifier + challenge
function generatePKCE() {
  const verifier = crypto.randomBytes(32).toString('base64url');
  const challenge = crypto
    .createHash('sha256')
    .update(verifier)
    .digest('base64url');
  return { verifier, challenge };
}

// Step 2: Redirect user to authorization endpoint
app.get('/auth/google', (req, res) => {
  const { verifier, challenge } = generatePKCE();
  const state = crypto.randomBytes(16).toString('hex');

  // Store verifier + state server-side (Redis or session)
  await redis.setex(`pkce:${state}`, 600, verifier);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: `${process.env.BASE_URL}/auth/google/callback`,
    scope: 'openid profile email',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

// Step 3: Handle callback - exchange code for tokens
app.get('/auth/google/callback', async (req, res) => {
  const { code, state } = req.query;

  // Verify state to prevent CSRF
  const verifier = await redis.getDel(`pkce:${state}`);
  if (!verifier) return res.status(400).send('Invalid state');

  // Exchange code + verifier for tokens
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: `${process.env.BASE_URL}/auth/google/callback`,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      code_verifier: verifier,
    }),
  });

  const tokens = await tokenResponse.json();

  // Verify the id_token, create/update user, issue your own session/token
  const user = await upsertUserFromOIDC(tokens.id_token);
  // ... issue session or token as per your chosen strategy
});
```

---
