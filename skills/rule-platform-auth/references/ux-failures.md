# UX Failure Modes: What Backend Logs Miss

These only surface in the browser - session replay captures them, error logs don't.

| Failure mode                         | Cause                                                              | Detection                                        |
| ------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------ |
| **Silent token-expiry logout loops** | Refresh token expires mid-session, SPA bounces to login repeatedly | Each request returns valid 401 - logs look fine  |
| **Abandoned passkey enrollment**     | User cancels OS WebAuthn prompt                                    | Browser-side only; server never sees the attempt |
| **OAuth redirect dead-ends**         | Mismatched redirect URI or lost state parameter                    | Round-trip happens off your server               |
| **Browser-specific cookie failures** | SameSite/Secure issues on specific browser versions                | Reproduces only on that browser                  |

> Authentication is a **UX surface**, not just a protocol choice. Watch the real flow after launch.

---
