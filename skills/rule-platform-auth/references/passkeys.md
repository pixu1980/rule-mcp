# Passkeys & WebAuthn: Phishing-Resistant Authentication

Built on WebAuthn/FIDO2. A passkey is a public/private key pair - the private key stays in device secure hardware and signs a server challenge after local biometric/PIN check.

### Why Passkeys

- **Origin-bound** - cannot be phished (credential never leaves the device)
- **Replay-resistant** - each assertion includes a fresh server challenge
- **No shared secret** - server only stores the public key

### Current State (2026)

- **NCSC (April 2026)**: passkeys should be consumers' first choice across all digital services
- **Support**: Windows, ChromeOS, macOS, Android, iOS, major Linux distros, Chrome, Firefox, Edge, Safari
- **Enrollment UX is the bottleneck**: first-try web enrollment ~49-83% on iOS, only ~25-39% on Windows (vendor benchmark, not neutral statistic)

### Implementation Strategy

```
Passkeys are an opt-in upgrade, not the only door.
Always provide a password fallback.
Design account recovery before launch.
```

### Enrollment Flow

```js
// Server: generate registration challenge
const { generateRegistrationOptions, verifyRegistrationResponse } = require("@simplewebauthn/server");

app.get("/auth/passkey/register-options", async (req, res) => {
  const user = req.session.userId; // Must be already logged in (to bind passkey)

  const options = await generateRegistrationOptions({
    rpName: "MyApp",
    rpID: "myapp.com",
    userName: user.email,
    attestationType: "none", // Don't collect attestation for UX
    authenticatorSelection: {
      residentKey: "required", // Discoverable credential = passkey
      userVerification: "preferred",
    },
  });

  // Store challenge server-side
  req.session.passkeyChallenge = options.challenge;

  res.json(options);
});

// Server: verify registration
app.post("/auth/passkey/register-verify", async (req, res) => {
  const verification = await verifyRegistrationResponse({
    response: req.body,
    expectedChallenge: req.session.passkeyChallenge,
    expectedOrigin: "https://myapp.com",
    expectedRPID: "myapp.com",
  });

  if (verification.verified) {
    // Store the credential public key + credential ID
    await db.saveCredential({
      userId: req.session.userId,
      credentialId: verification.registrationInfo.credentialId,
      publicKey: verification.registrationInfo.credentialPublicKey,
      counter: verification.registrationInfo.counter,
    });
    req.session.passkeyChallenge = null; // Consume the challenge
    res.json({ ok: true });
  } else {
    res.status(400).json({ error: "Verification failed" });
  }
});
```

### Authentication Flow

```js
// Server: generate authentication challenge
const { generateAuthenticationOptions, verifyAuthenticationResponse } = require("@simplewebauthn/server");

app.get("/auth/passkey/auth-options", async (req, res) => {
  const options = await generateAuthenticationOptions({
    rpID: "myapp.com",
    userVerification: "preferred",
  });

  req.session.passkeyAuthChallenge = options.challenge;
  res.json(options);
});

app.post("/auth/passkey/auth-verify", async (req, res) => {
  const credential = await db.getCredential(req.body.id);

  const verification = await verifyAuthenticationResponse({
    response: req.body,
    expectedChallenge: req.session.passkeyAuthChallenge,
    expectedOrigin: "https://myapp.com",
    expectedRPID: "myapp.com",
    credential: {
      id: credential.credentialId,
      publicKey: credential.publicKey,
      counter: credential.counter,
    },
  });

  if (verification.verified) {
    // Update counter to prevent replay
    await db.updateCounter(credential.id, verification.authenticationInfo.newCounter);

    // Issue session / token
    req.session.userId = credential.userId;
    res.json({ ok: true });
  } else {
    res.status(400).json({ error: "Verification failed" });
  }
});
```

### Recovery Design (Must-Have)

- A lost device with no recovery path = locked-out user
- Offer **recovery codes** (one-time use, generated at passkey enrollment)
- Allow **multiple passkeys** per account (phone + laptop + security key)
- Always keep a fallback authentication method active

---
