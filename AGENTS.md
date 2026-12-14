<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# SecureNote Client

## Purpose

SecureNote is a secure note management and private sharing demo. The frontend
now has real manual session authentication; notes, sharing and the Security Lab
are still in-memory or UI-only demos.

## Technology stack

- Next.js 16 App Router, React 19, JavaScript and JSX.
- HeroUI v3, Tailwind CSS v4 and Lucide icons.
- Express backend in the sibling `secure-note-server` folder; all backend APIs
  stay in `index.js`.
- MongoDB native driver, bcrypt, express-session and connect-mongo.
- No JWT, Better Auth, Mongoose or extra auth libraries.

## Folder structure

```text
src/
  app/(site)/        Public pages: home, login, signup
  app/dashboard/     Protected pages: overview, notes, sent, received,
                     security-lab, settings
  components/
    auth/            Login/signup forms and password strength
    dashboard/       Notes, sharing modals, security monitor
    layout/          Navbar, footer, logo
    sections/        Landing page sections
    ui/              Shared Button, Input, Card helpers
  context/           AuthContext, NotesContext, SecurityContext, AppProviders
  hooks/             Small client hooks
  lib/               Site content and form validation
  services/          Reserved for the future API layer
  utils/             Class-name helper
```

## Implemented features

- Responsive landing page, placeholder-free auth pages and shared design system.
- Real signup and login against the API; signup redirects to login.
- Session restore through `GET /api/auth/me`; dashboard layout protects every
  dashboard page.
- Logout with the required `X-CSRF-Token` header; CSRF token kept in memory.
- Real user name, email and initials in the header, dashboard and settings.
- Notes CRUD with search, simulated sharing, Sent/Received views and dashboard
  counts. All notes/shares are demo data in memory.
- Security Monitor with demo events for Hashing, RSA and Diffie-Hellman.
- Security Lab tabs for Hashing, RSA and Diffie-Hellman; results are not faked
  and unimplemented actions are disabled. Classical Diffie-Hellman remains
  Security-Lab-only (no dashboard key-management flow).
- Real RSA key management in Settings: loads the public key, warns before
  one-time key generation, downloads the private key as a `.pem`, retries that
  download while the key is in memory, and shows, copies and dates the public
  key. Generation is disabled when a key already exists.
- Real note sharing: Share modal validates recipient/self/size, sends
  `POST /api/notes/:id/share`, and Sent Notes loads encrypted snapshots from
  `GET /api/shared-notes/sent`. Received Notes remain demo data until B09.3.

## Completed phases

| Phase | Delivered |
| --- | --- |
| 1–3 | Design system, landing page, auth UI |
| 7 | Dashboard layout, SecurityContext, activity monitor |
| 8 | Security Lab tabs and demo inputs |
| 10 | Final UI review, cleanup, demo labels |
| B04 | Real frontend auth integration |
| B07.3 | Real RSA key management in Settings |
| B09.2 | Real note sharing and sent-notes frontend integration |

## Backend API endpoints

- `GET /` and `GET /api/health` — status checks.
- `POST /api/auth/signup` — `name`, `email`, `password`; returns safe user.
- `POST /api/auth/login` — returns safe user and `csrfToken`; starts a session.
- `GET /api/auth/me` — returns the current user and `csrfToken`.
- `POST /api/auth/logout` — requires `X-CSRF-Token`; destroys the session.
- `GET /api/rsa/public-key` — returns `hasKey`, `publicKey` and `keyCreatedAt`;
  `404` when the account has no key.
- `POST /api/rsa/generate-keys` — requires a session, trusted origin and
  `X-CSRF-Token`; returns the private key once (`201`); `409` if keys exist.
- `POST /api/notes/:id/share` — requires session, trusted origin and
  `X-CSRF-Token`; body `{ recipientEmail }`; encrypts the note JSON snapshot
  with the recipient RSA public key; returns `201 { message, sharedNote }`.
  Rejects invalid/self recipient, missing recipient key, and oversize JSON.
- `GET /api/shared-notes/sent` — requires session; returns
  `{ sharedNotes: [...] }` with `id, noteId, senderId, senderName, senderEmail,
  recipientId, recipientName, recipientEmail, encryptedContent, algorithm,
  createdAt`.
- Login is rate-limited (5 failed attempts per 15 minutes, then `429`).

## Database collections

- `users` — name, email, bcrypt password hash, optional RSA public key and
  creation date, createdAt. Private keys are never stored.
- `notes` — reserved for the notes API.
- `sharedNotes` — encrypted shared-note snapshots and sharing metadata.
- `sessions` — connect-mongo session store.

## Authentication and security rules

- Use `NEXT_PUBLIC_API_URL` from `.env.local` and Fetch with
  `credentials: "include"`.
- Keep the CSRF token in memory only; restore it through `/api/auth/me`.
  Never use localStorage for tokens, sessions or passwords.
- Logout must send `X-CSRF-Token`. If `/me` does not return `csrfToken`, report
  the backend change instead of bypassing CSRF.
- Never store or display passwords, password hashes or session IDs.
- The RSA private key is returned once, kept only in Settings component state
  for a retry download, and never rendered as page text, logged or saved to
  browser storage. It disappears on unmount, logout or account change.
- Never regenerate or rotate RSA keys in the client; let the API answer `409`.
- Server secrets belong in the backend `.env` only (`PORT`, `MONGODB_URI`,
  `DB_NAME`, `CLIENT_URL`, `SESSION_SECRET`). Never commit real values.
- Only these three algorithms are featured: Hashing (password security), RSA
  (note encryption) and classical Diffie-Hellman (shared secret).

## Coding rules

- Write simple, beginner-friendly JavaScript and JSX.
- Use descriptive variable and function names.
- Prefer basic `async`/`await`, `if`/`else` and `try`/`catch` for API work.
- Add short comments for important logic.
- Avoid complex hooks, overengineering and unnecessary abstractions.
- Avoid unnecessary files, components and dependencies.
- Keep all backend APIs in `secure-note-server/index.js`.
- Reuse existing HeroUI components and preserve the current design.
- Keep implementation summaries concise.

## Current status and next phase

- Current: B09.2 send-note frontend integration is complete. `npm run lint`
  and `npm run build` pass with 12 static routes.
- Next: B09.3 Received Notes and Decryption. Keep DH as a Security-Lab-only
  simulation (no DH dashboard/key-management flow).

## B04 phase record

- Changed: `src/context/AuthContext.jsx`, `src/context/AppProviders.jsx`,
  `src/components/auth/LoginForm.jsx`, `src/components/auth/SignupForm.jsx`,
  `src/app/(site)/login/page.jsx`, `src/app/dashboard/layout.jsx`,
  `src/app/dashboard/page.jsx`, `src/app/dashboard/settings/page.jsx`,
  `.env.local`, `next.config.mjs`, `AGENTS.md`.
- Tests: signup 201, duplicate 409, invalid 400, wrong password 401, login and
  `/me` return user + CSRF token, logout without token 403 and with token 200,
  rate limit 429. Browser: guard redirect, signup/login redirects, session
  restore, real profile, logout, no localStorage or cookie exposure, zero
  console errors.
- Blockers: none.
- Next: backend notes/sharing integration.

## B07.3 phase record

- Changed: `src/app/dashboard/settings/page.jsx`, `AGENTS.md`.
- Features: public key loaded from `GET /api/rsa/public-key`; warning modal
  before generation; `POST /api/rsa/generate-keys` with `credentials: "include"`
  and `X-CSRF-Token`; private key downloaded as a `.pem` with retry while it is
  in memory; public key display, copy button and creation date; generation
  disabled when a key exists; loading, API-error and `409` handling; private key
  cleared on unmount, logout and account change.
- Tests: fresh account returned `404`, generation `201` with
  `Cache-Control: no-store`, public-key `200`, duplicate generation `409`,
  post-logout `401`. Headless Edge: warning shown, generation succeeded, one
  `.pem` downloaded, retry downloaded the same private key, refresh restored the
  key state, generation disabled, copy button present, no private key in page
  text, storage empty, logout protects Settings. `npm run lint` and
  `npm run build` pass with 12 static routes.
- Blockers: none.
- Next: B08 Classical Diffie-Hellman.

## B09.1 phase record (backend API contracts)

- Backend APIs (no frontend changes in this record):
  - `POST /api/notes/:id/share` body `{ recipientEmail }`; success `201`
    `{ message, sharedNote }` with sharing metadata (no plaintext snapshot).
  - `GET /api/shared-notes/sent` success `200` `{ sharedNotes: [...] }`; each
    record includes `id, noteId, senderId, senderName, senderEmail,
    recipientId, recipientName, recipientEmail, encryptedContent, algorithm,
    createdAt`.

## B09.2 phase record

- Changed: `src/context/NotesContext.jsx`,
  `src/components/dashboard/ShareNoteModal.jsx`,
  `src/app/dashboard/notes/page.jsx`,
  `src/components/dashboard/SharedNotesPage.jsx`,
  `src/app/dashboard/sent/page.jsx`, `src/app/dashboard/received/page.jsx`,
  `src/app/dashboard/page.jsx`, `AGENTS.md`.
- Features: Share modal now validates email, blocks self-sharing, computes JSON
  UTF-8 payload bytes with `TextEncoder` (190-byte limit, disabled when over),
  calls real share API with session+CSRF, shows loading/API errors, prevents
  double submit, and refreshes sent notes/count on success. Sent Notes loads
  real encrypted snapshots (recipient/date/algorithm/ciphertext view), with
  search/loading/empty/error states and no plaintext/title invention or
  decryption. Dashboard sent count uses real sent-note data. Notes CRUD kept;
  received notes remain labeled demo data for B09.3.
- Tests: API (disposable accounts) — successful share 201, unknown recipient 404,
  recipient without RSA key 400, self-share 400, invalid email 400, oversized
  JSON 400, Unicode `ééééééééé` payload 191 bytes blocked (190 accepted), sent
  notes persisted after reload, original note edit/delete did not remove sent
  snapshot, account isolation (recipient sent list empty). Headless Edge: share
  success, sent-note count 0→1, sent page shows ciphertext/algorithm/recipient,
  search/refresh kept state, logout cleared account state. `npm run lint` and
  `npm run build` pass (12 static routes).
- Blockers: browser automation could not click HeroUI modal controls in one
  headless run (React handler limitation); the same flow was verified via real
  API + UI-state checks. Received notes still demo-only until B09.3.
- Next: B09.3 Received Notes and Decryption. Keep DH as a Security-Lab-only
  simulation.

## Maintenance rule

After every future implementation phase, update this file with the completed
phase, changed files, implemented features, test results, blockers and next
phase. Keep it concise; do not save whole prompts, secrets or unverified claims.

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
