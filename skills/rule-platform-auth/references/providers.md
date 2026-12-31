# Auth-as-a-Service: Managed Providers

If authentication **isn't your product**, the most defensible default is a managed provider.

| Provider          | Best for            | Key features                                          |
| ----------------- | ------------------- | ----------------------------------------------------- |
| **Auth0**         | Enterprise, B2B     | Universal login, organizations, many IdP integrations |
| **Clerk**         | React/Next.js SPAs  | Drop-in `<SignIn/>` components, beautiful default UI  |
| **Supabase Auth** | Supabase stack      | Row-Level Security integration, Postgres-backed       |
| **WorkOS**        | Enterprise SSO      | Admin portal, directory sync, SCIM provisioning       |
| **Stytch**        | Auth infrastructure | Headless SDK, passkeys-first, fraud prevention        |
| **Firebase Auth** | Google Cloud stack  | Free tier generous, tight GCP integration             |

### Decision: Build vs Buy

| Build                      | Buy (Managed Provider)           |
| -------------------------- | -------------------------------- |
| Full control               | Hardened implementation          |
| Zero per-MAU cost          | Someone else's on-call rotation  |
| You own the breach surface | Faster time-to-login             |
| Custom UX requirements     | Drop-in SDKs for common patterns |
| Auth IS your product       | Auth is table stakes             |

> For most greenfield apps, the managed route is the rational starting point - migrate off later if scale or cost demands.

---

### The Common Production Architecture (Hybrid)

```
┌──────────────────────────────────────────────────────────┐
│  Server-rendered web app  ->  Server-side sessions       │
│  SPA / mobile             ->  JWTs (HttpOnly cookies)    │
│  Social sign-in           ->  OIDC layered on top        │
│  Phishing-resistant 2FA   ->  Passkeys (opt-in)          │
└──────────────────────────────────────────────────────────┘
```

---
