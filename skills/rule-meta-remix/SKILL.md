---
name: rule-meta-remix
description: >-
  Use when building Remix or React Router applications. Covers nested routing, loaders/actions, SSR, progressive enhancement, and sessions.
tags:
  - "frontend"
  - "meta"
  - "remix"
  - "ssr"
  - "routing"
frameworks: [remix, react]
guardrails:
  - meta-no-duplicate-core-rules
  - meta-no-stale-file-ref
  - meta-no-stale-skill-id
  - meta-owner-named
  - meta-router-linked
  - meta-scaffold-terminated
---

# rule-meta-remix - Remix / React Router Apps with rule-mcp Principles

Remix (now React Router v7) is a React meta-framework with nested routing, loaders, actions, and progressive enhancement. Use alongside [rule-frontend-react](../rule-frontend-react/SKILL.md) for the UI layer.

## When to use rule-meta-remix

- Building a React application with nested routing
- Using server-side loaders/actions for data mutations
- Building forms with progressive enhancement (works without JS)
- Needing sessions, cookies, and middleware built-in
- Deploying to any Node.js or Edge runtime

## Core Rules

Inherits all rules from [rule-frontend-react](../rule-frontend-react/SKILL.md) and [rule-styleguide](../rule-styleguide/SKILL.md):
zero CSS classes, zero inline styles, semantic HTML, barrel file tree.

## File Tree Convention

The Remix shape keeps `app/root.jsx` for the root layout, `app/routes/` with
`_index`, `_layout`, dotted segments (`blog.$slug.jsx`, `dashboard.settings.jsx`)
and `app/styles/app.css`, plus `public/`, `package.json`, `tsconfig.json` and
the framework config at the root. Tree rules live in
[rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md).

## Key Patterns

### Loaders (Server-side data)

```jsx
// app/routes/blog.$slug.jsx
export async function loader({ params, request }) {
  const post = await db.post.findUnique({ where: { slug: params.slug } });
  if (!post) throw new Response("Not Found", { status: 404 });
  return post; // Serialized to JSON automatically
}

export default function Post() {
  const post = useLoaderData();
  return (
    <article>
      <h1>{post.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: post.html }} />
    </article>
  );
}
```

### Actions (Mutations)

```jsx
// app/routes/contact.jsx
export async function action({ request }) {
  const formData = await request.formData();
  const email = formData.get("email");

  if (!email || !email.includes("@")) {
    return { error: "Invalid email" };
  }

  await sendEmail(email);
  return redirect("/thank-you");
}

export default function Contact() {
  const actionData = useActionData();
  return (
    <Form method="post">
      <label>
        Email
        <input type="email" name="email" aria-describedby="email-error" />
      </label>
      {actionData?.error && <p id="email-error">{actionData.error}</p>}
      <button type="submit">Send</button>
    </Form>
  );
}
```

### Progressive Enhancement

Forms work without JavaScript (native `method="post"`). JavaScript adds client-side validation, optimistic UI, and pending states:

```jsx
import { useNavigation } from "react-router";

function SubmitButton() {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  return (
    <button type="submit" disabled={isSubmitting}>
      {isSubmitting ? "Sending..." : "Send"}
    </button>
  );
}
```

### Nested Routes with Layouts

```jsx
// app/routes/_layout.jsx - wraps all child routes
export default function DashboardLayout() {
  return (
    <section data-part="dashboard">
      <nav data-part="dashboard-nav">
        <Link to="settings">Settings</Link>
        <Link to="billing">Billing</Link>
      </nav>
      <main data-part="dashboard-content">
        <Outlet /> {/* Child route content renders here */}
      </main>
    </section>
  );
}
```

### Sessions & Cookies

Session semantics and cookie hardening belong to
[rule-backend-security](../rule-backend-security/SKILL.md); the Remix API stays:

```js
// app/sessions.js
import { createCookieSessionStorage } from "react-router";

export const storage = createCookieSessionStorage({
  cookie: {
    name: "_session",
    secrets: [process.env.SESSION_SECRET],
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  },
});

// In a loader or action:
export async function loader({ request }) {
  const session = await storage.getSession(request.headers.get("Cookie"));
  const userId = session.get("userId");
  return json({ user: await db.user.findUnique({ where: { id: userId } }) });
}
```

### Resource Routes (API-only, no UI)

```js
// app/routes/api.healthcheck.js
export async function loader() {
  return json({ status: "ok" }, { status: 200 });
}
```

### Middleware (headers, redirects)

```js
// app/root.jsx
export async function loader({ request }) {
  const url = new URL(request.url);
  if (url.hostname === "old-domain.com") {
    throw redirect("https://new-domain.com" + url.pathname, 301);
  }
  return null;
}
```

## Deployment

Deployment targets, adapters and hosting operations live with
[rule-platform-web](../rule-platform-web/SKILL.md) and
[rule-devops](../rule-devops/SKILL.md).

## Quick Reference

```
Routing:    app/routes/, nested with _layout.jsx
Data:       loader() -> useLoaderData()
Mutations:  action() -> useActionData()
Forms:      <Form method="post"> - works without JS
Sessions:   createCookieSessionStorage + cookie
```

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-meta](../rule-meta/SKILL.md) - Meta-framework dispatcher
- [rule-frontend](../rule-frontend/SKILL.md) - Frontend skill index
- [rule-frontend-react](../rule-frontend-react/SKILL.md) - React component model
- [rule-styleguide](../rule-styleguide/SKILL.md) - Shared frontend standards
- [rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md) - File tree
- [rule-backend-security](../rule-backend-security/SKILL.md) - Session semantics
- [rule-platform-web](../rule-platform-web/SKILL.md) - Deployment targets
- [rule-devops](../rule-devops/SKILL.md) - Deployment operations
- [rule-devops-testing](../rule-devops-testing/SKILL.md) - Test runner
