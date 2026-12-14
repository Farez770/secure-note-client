<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Code Simplicity

- Write beginner-friendly JavaScript and JSX.
- Prefer simple, readable code over advanced patterns.
- Minimize file and component creation.
- Keep small sections and components in the same file.
- Extract components only when reused or necessary.
- Avoid unnecessary custom hooks, abstractions and dependencies.
- Use descriptive variable and function names.
- Add short comments for important logic.
- Avoid overengineering.
- Preserve existing functionality and design.
- Keep implementation summaries concise.

## UI Guidelines

- Use HeroUI, Tailwind CSS and Lucide React, react icons.
- Prefer existing HeroUI components and official patterns.
- Preserve existing colors, typography and design tokens.
- Write beginner-friendly JSX.
- Minimize files and unnecessary abstractions.
- Reuse existing components.
- Read relevant files only.
- Keep output and summaries concise.

## Manual Session Authentication (B04)

- The frontend talks to the Express API through `NEXT_PUBLIC_API_URL` from `.env.local` using the Fetch API with `credentials: "include"`.
- Auth state lives in `src/context/AuthContext.jsx`: the user, loading state, auth actions and the CSRF token.
- The CSRF token stays in memory only and is restored by `GET /api/auth/me`. Never put it in localStorage.
- Logout must send `X-CSRF-Token`; if `/me` does not return a CSRF token, report the backend change instead of skipping the header.
- Dashboard pages are protected by the guard in `src/app/dashboard/layout.jsx`. Do not remove it.
- Never store passwords, session IDs or tokens in localStorage. Never display password hashes.
- No JWT, Better Auth or new auth libraries. Sessions are manual httpOnly cookies managed by the backend.

