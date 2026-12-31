---
name: rule-meta-next
description: >-
  Use when building Next.js applications. Covers App Router, Server Components, SSR/SSG/ISR, API routes, middleware, and Vercel deployment.
tags:
  - "frontend"
  - "meta"
  - "next"
  - "ssr"
  - "ssg"
  - "routing"
frameworks: [next, react]
guardrails:
  - meta-no-duplicate-core-rules
  - meta-no-stale-file-ref
  - meta-no-stale-skill-id
  - meta-owner-named
  - meta-router-linked
  - meta-scaffold-terminated
---

# rule-meta-next - Next.js Applications with rule-mcp Principles

Next.js is a React meta-framework providing file-based routing, SSR, SSG, ISR, API routes, and middleware. Use alongside [rule-frontend-react](../rule-frontend-react/SKILL.md) for the UI layer.

## When to use rule-meta-next

- Building a React application that needs SSR, SSG, or ISR
- Using the App Router with React Server Components
- Needing file-based routing and API routes built-in
- Deploying to Vercel or self-hosting a Node.js server

## Core Rules

Inherits all rules from [rule-frontend-react](../rule-frontend-react/SKILL.md) and [rule-styleguide](../rule-styleguide/SKILL.md):
zero CSS classes, zero inline styles, semantic HTML, barrel file tree.

## File Tree Convention (App Router)

Keep the `app/` route conventions: `layout.js`, `page.js`, `loading.js`,
`error.js`, `not-found.js`, `[slug]/page.js` and `api/*/route.js`. The shared
layout and barrel rules live in
[rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md).

## Key Patterns

### App Router

- **`layout.js`**: Persistent UI that doesn't re-render on navigation (header, sidebar, footer)
- **`page.js`**: Route-specific content
- **`loading.js`**: Instant loading state via Suspense
- **`error.js`**: Error boundary per route segment
- **`not-found.js`**: Custom 404
- **Parallel routes**: `@modal`, `@sidebar` for multi-slot layouts
- **Intercepting routes**: `(.)photo` for modal-based navigation with URL preservation

### Server Components vs Client Components

```jsx
// app/page.js - Server Component (default)
// Can use async/await directly, access DB, read files
export default async function Page() {
  const data = await db.query("SELECT * FROM posts");
  return <PostList posts={data} />;
}
```

```jsx
"use client"; // Client Component - for interactivity, state, effects

export function LikeButton({ postId }) {
  const [liked, setLiked] = useState(false);
  return <button onClick={() => setLiked(true)}>{liked ? "❤️" : "🤍"}</button>;
}
```

### Data Fetching

```js
// Server Component - fetch with cache control
async function getPosts() {
  // SSG (default): fetch is cached and deduplicated
  const res = await fetch("https://api.example.com/posts");
  return res.json();
}

// SSR: opt out of cache
const res = await fetch("https://api.example.com/posts", { cache: "no-store" });

// ISR: revalidate every 60 seconds
const res = await fetch("https://api.example.com/posts", { next: { revalidate: 60 } });
```

### API Routes

```js
// app/api/contact/route.js
export async function POST(request) {
  const body = await request.json();
  await sendEmail(body);
  return Response.json({ ok: true });
}
```

### Middleware

```js
// middleware.js (at project root)
export function middleware(request) {
  const token = request.cookies.get("session");
  if (!token) {
    return Response.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
```

### Image Optimization

Use `next/image` (`<Image>` with `width`, `height`, `priority` for the LCP image
and `placeholder="blur"`). Image budgets and policy are owned by
[rule-platform-web](../rule-platform-web/SKILL.md).

### Static Export

```js
// next.config.js
module.exports = {
  output: "export", // Generates static HTML/CSS/JS in out/
};
```

## Environment Variables

Environment handling and the public-variable prefix rules are owned by [rule-styleguide-configuration](../rule-styleguide-configuration/SKILL.md).

## Deployment

Deployment targets are owned by [rule-platform-web](../rule-platform-web/SKILL.md) and [rule-devops](../rule-devops/SKILL.md); Vercel and self-hosting details live there.

## See also

- [rule-meta](../rule-meta/SKILL.md) - meta-framework dispatcher
- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher
- [rule-frontend-react](../rule-frontend-react/SKILL.md) - component model
- [rule-frontend](../rule-frontend/SKILL.md) - Frontend skill index
- [rule-styleguide](../rule-styleguide/SKILL.md) - Shared frontend standards
- [rule-styleguide-file-tree](../rule-styleguide-file-tree/SKILL.md) - shared layout and barrel rules
- [rule-styleguide-configuration](../rule-styleguide-configuration/SKILL.md) - environment handling
- [rule-platform-web](../rule-platform-web/SKILL.md) - deployment, budgets and image policy
- [rule-devops-testing](../rule-devops-testing/SKILL.md) - test runner
- [rule-devops](../rule-devops/SKILL.md) - deployment operations
