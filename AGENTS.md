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
has real manual session authentication, real note CRUD/sharing/decryption, real
security activity, and real Security Lab demonstrations.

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
  utils/             Class-name helper
```

## Implemented features

- Responsive landing page, placeholder-free auth pages and shared design system.
- Real signup and login against the API; signup redirects to login.
- Session restore through `GET /api/auth/me`; dashboard layout protects every
  dashboard page.
- Logout with the required `X-CSRF-Token` header; CSRF token kept in memory.
- Real user name, email and initials in the header, dashboard and settings.
- Real notes CRUD with search and dashboard counts through the notes API.
- Security Monitor with real account activity from
  `GET /api/security/activities`: algorithm filters, operation labels, duration,
  status, refresh, retry and confirmed clear history through
  `DELETE /api/security/activities`.
- Security Lab with real API demonstrations:
  - Hashing: bcrypt sample-password hashing and verification with measured
    durations, byte limits, reset and beginner explanations.
  - RSA: temporary demo key generation, hidden-by-default private key reveal,
    Base64 encryption/decryption, 190-byte message limit and stale-result
    clearing.
  - Diffie-Hellman: real modp14/2048-bit demonstration with encoded group
    values, public keys, optional private-value reveal, matches and durations.
  - Every attempt refreshes the activity monitor; no lab results are faked and
    account RSA keys are never modified.
- Real RSA key management in Settings: loads the public key, warns before
  one-time key generation, downloads the private key as a `.pem`, retries that
  download while the key is in memory, and shows, copies and dates the public
  key. Generation is disabled when a key already exists.
- Real note sharing: Share modal validates recipient/self/size, sends
  `POST /api/notes/:id/share`, and Sent Notes loads encrypted snapshots from
  `GET /api/shared-notes/sent`.
- Real received notes and decryption: Received Notes loads encrypted snapshots
  from `GET /api/shared-notes/received`; a temporary modal uploads the account
  RSA private key and calls `POST /api/shared-notes/:id/decrypt`. Decrypted
  content is shown only while the modal is open, and every submitted attempt
  refreshes the Security Monitor.

## Completed phases

| Phase | Delivered                                             |
| ----- | ----------------------------------------------------- |
| 1–3   | Design system, landing page, auth UI                  |
| 7     | Dashboard layout, SecurityContext, activity monitor   |
| 8     | Security Lab tabs and demo inputs                     |
| 10    | Final UI review, cleanup, demo labels                 |
| B04   | Real frontend auth integration                        |
| B07.3 | Real RSA key management in Settings                   |
| B09.2 | Real note sharing and sent-notes frontend integration |
| B09.3 | Real received notes and RSA decryption frontend integration |
| B10.2 | Real security activity monitor, filters and clear history |
| B11.2 | Real Security Lab hashing, RSA and DH frontend integration |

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
- `GET /api/shared-notes/received` — requires session; returns the same safe
  shared-note fields for records where the current user is the recipient.
- `POST /api/shared-notes/:id/decrypt` — requires session, trusted origin and
  `X-CSRF-Token`; body `{ privateKey }`; returns
  `200 { message, sharedNoteId, note: { title, content } }`. Only the intended
  recipient can decrypt; the API returns `404` for another account's note,
  `400` for invalid/missing/mismatched keys, `401` without a session and `403`
  without CSRF. Decrypted content is not stored.
- `GET /api/security/activities` — requires session; returns
  `{ activities: [...] }` with `id, algorithm, operation, duration, status,
  createdAt`, newest first and limited to the latest 100.
- `DELETE /api/security/activities` — requires session, trusted origin and
  `X-CSRF-Token`; deletes only the current user's activities; returns
  `{ message, deletedCount }`.
- `POST /api/lab/hashing/hash` — session + CSRF; body `{ password }` (max 72
  UTF-8 bytes); returns `{ hash, duration }`.
- `POST /api/lab/hashing/verify` — session + CSRF; body `{ password, hash }`;
  returns `{ matched, duration }` and records success/failure.
- `POST /api/lab/rsa/generate-keys` — session + CSRF; returns temporary
  `{ publicKey, privateKey, duration }` without touching account keys.
- `POST /api/lab/rsa/encrypt` — session + CSRF; body `{ message, publicKey }`
  (max 190 UTF-8 bytes); returns `{ ciphertext, duration }`.
- `POST /api/lab/rsa/decrypt` — session + CSRF; body `{ ciphertext, privateKey }`;
  returns `{ decryptedMessage, duration }`.
- `POST /api/lab/dh/demonstrate` — session + CSRF; returns modp14 group values,
  temporary Alice/Bob keys and secrets, `secretsMatch` and `durations`.
- Lab endpoints are rate-limited to 30 requests per minute per account.
- Login is rate-limited (5 failed attempts per 15 minutes, then `429`).

## Database collections

- `users` — name, email, bcrypt password hash, optional RSA public key and
  creation date, createdAt. Private keys are never stored.
- `notes` — personal notes owned by each user.
- `sharedNotes` — encrypted shared-note snapshots and sharing metadata.
- `securityActivities` — per-user bcrypt/RSA/DH/lab operation records (no
  secrets).
- `sessions` — connect-mongo session store.

## Authentication and security rules

- Use `NEXT_PUBLIC_API_URL` from `.env` (or `.env.local`) and Fetch with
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
- Received notes stay as encrypted metadata until decryption. Uploaded account
  private keys and decrypted note content stay only in temporary modal state;
  never put either in NotesContext, browser storage, page text or logs. Clear
  them after every attempt, on close, note change, page exit, logout and account
  change, and ignore stale decryption responses. Render decrypted values as
  plain React text and warn that lost private keys cannot be recovered.
- Security activity is read from the API only. Never create activities, fake
  durations or fabricate DH events in the frontend, and never send a `userId`
  with activity requests.
- Keep activity state in memory only; clear it on logout or account change and
  ignore stale responses from a previous account.
- Security Lab data (sample passwords, hashes, temporary RSA private keys,
  messages, DH private values and shared secrets) stays in component state
  only. Never save or log it, and clear it on reset, tab change, page exit,
  logout or account change. Long values are rendered as plain text and private
  keys/values stay hidden until the user reveals them.
- Lab calls reuse `apiRequest` with session cookies and `X-CSRF-Token`, handle
  `401` through `expireSession()` and show a clear message on `429` (30 lab
  requests per account per minute). Prevent duplicate submissions, ignore stale
  responses, and call `refreshActivities()` after every lab attempt including
  failed crypto operations.
- Temporary lab RSA keys never read or change account RSA keys. Classical
  Diffie-Hellman is Security-Lab-only; do not add dashboard DH key management or
  readiness indicators.
- Never claim end-to-end encryption. Diffie-Hellman establishes a shared
  secret but does not encrypt messages by itself, and unauthenticated DH is
  vulnerable to man-in-the-middle attacks.
- `DELETE /api/security/activities` must send `X-CSRF-Token` and keep the UI
  unchanged when the API returns an error.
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

- Current: B12.2 Final Frontend Testing, UI Review and Project Cleanup is
  complete. `npm run lint` and `npm run build` pass with 12 static routes.
- Frontend is ready for manual deployment; deployment has not been performed
  or configured. Keep DH as a Security-Lab-only demonstration (no DH
  dashboard/key-management flow).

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
  received notes were demo data in B09.2 and became real in B09.3.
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

## B10.2 phase record

- Changed: `src/context/SecurityContext.jsx`,
  `src/components/dashboard/SecurityMonitor.jsx`,
  `src/app/dashboard/layout.jsx`, `src/context/NotesContext.jsx`,
  `src/app/dashboard/settings/page.jsx`, `src/context/AppProviders.jsx`,
  `AGENTS.md`.
- Features: replaced demo events with `GET /api/security/activities`; loading,
  empty, error and retry states; newest-first list; All/Hashing/RSA/DH filters
  with `bcrypt` mapped to Hashing; readable operation labels with a safe
  fallback for future operations; measured duration in ms and real success or
  failed status; manual refresh. Sidebar shows the real recent count, latest
  operation, algorithm, UTC time and status with a proper empty state and the
  existing full-history link. Clear History asks for confirmation, sends
  session credentials and `X-CSRF-Token` through `DELETE`, shows loading,
  prevents double submit, refreshes after success and keeps the list on error.
  Activities load after login, clear on logout/account change, ignore stale
  responses and reuse session expiry. Sharing and RSA key generation refresh
  activities after success or recorded API failure. `SecurityProvider` now sits
  above `NotesProvider` so sharing can trigger a refresh.
- Not changed: received notes and decryption remain pending for B09.3. No
  backend, DH, WebSocket, Security Lab or storage changes.
- Tests: API (disposable accounts) 29/29 passed — activities after login,
  newest first, bcrypt/verify/hash records, complete fields, RSA generation,
  note sharing record, clear without CSRF `403`, clear with CSRF `200`,
  isolation between accounts, logout `401` and new activity after re-login.
  `npm run lint` and `npm run build` pass (12 static routes).
- Blockers: none. UI states were verified by code review and build; no browser
  automation was available.
- Next: B09.3 Received Notes and Decryption. B09.3 must call
  `refreshActivities()` after every decrypt attempt once integrated.

## B11.1 phase record (backend lab API contracts)

- All lab endpoints require a session, a trusted origin and `X-CSRF-Token`;
  they are rate-limited to 30 requests per user per minute (`429` with
  `Retry-After: 60`). Responses use `Cache-Control: no-store`. Lab RSA keys are
  temporary and never touch account keys.
- `POST /api/lab/hashing/hash` body `{ password }` (non-empty, max 72 UTF-8
  bytes) → `200 { hash, duration }` (bcrypt hash); invalid input `400`.
- `POST /api/lab/hashing/verify` body `{ password, hash }` →
  `200 { matched, duration }`; records success or failure.
- `POST /api/lab/rsa/generate-keys` body `{}` →
  `200 { publicKey, privateKey, duration }` (temporary 2048-bit PEM keys).
- `POST /api/lab/rsa/encrypt` body `{ message, publicKey }` (message max 190
  UTF-8 bytes) → `200 { ciphertext, duration }` (Base64 ciphertext).
- `POST /api/lab/rsa/decrypt` body `{ ciphertext, privateKey }` →
  `200 { decryptedMessage, duration }`; wrong key `400`.
- `POST /api/lab/dh/demonstrate` body `{}` → `200 { algorithm, group,
  keySizeBits, encoding, prime, generator, alice: { publicKey, privateKey,
  sharedSecret }, bob: { publicKey, privateKey, sharedSecret }, secretsMatch,
  durations: { aliceKeyGenerationMs, bobKeyGenerationMs,
  aliceSecretComputationMs, bobSecretComputationMs } }` with modp14, 2048 bits
  and Base64-encoded group, key and secret values.
- Lab activity records use `lab-hash-password` (`bcrypt`),
  `lab-verify-password` (`bcrypt`), `lab-generate-keypair` (`RSA` or `DH`),
  `lab-encrypt` (`RSA`), `lab-decrypt` (`RSA`) and
  `lab-compute-shared-secret` (`DH`), with real durations and success/failed
  status.

## B11.2 phase record

- Changed: `src/components/dashboard/HashingLab.jsx`,
  `src/components/dashboard/RsaLab.jsx`,
  `src/components/dashboard/DiffieHellmanLab.jsx`,
  `src/app/dashboard/security-lab/page.jsx`,
  `src/app/dashboard/page.jsx`, `src/app/dashboard/settings/page.jsx`,
  `src/context/SecurityContext.jsx`,
  `src/components/dashboard/SecurityMonitor.jsx`, `AGENTS.md`.
- Features:
  - Security Lab now uses three focused components under the existing tabs;
    placeholders and simulated results are removed. Each panel calls the real
    lab API with session cookies and `X-CSRF-Token`, shows real durations,
    handles loading/errors/reset, sends a clear `429` rate-limit message,
    expires the session on `401`, prevents duplicate and cross-operation
    submits, and ignores stale responses after reset or unmount. Panels unmount
    on tab change so their local state is cleared.
  - Hashing: sample-only warning, non-empty and 72 UTF-8 byte validation,
    actual bcrypt hash, separate verification password with matched/not
    matched result, duration, beginner explanations that hashing is one-way and
    not reversible encryption.
  - RSA: temporary demo keys clearly separated from account keys, public key
    display, private key hidden by default with reveal, 190 UTF-8 byte counter
    and validation, Base64 ciphertext, decrypt result and durations; new keys
    and message changes clear outdated ciphertext/decrypted results.
  - Diffie-Hellman: real modp14/2048-bit run, fixed group information with
    Base64 encoding labels, scrollable long values, Alice/Bob public keys,
    hidden-by-default private values with reveal, exchange steps and exact
    formulas (`A = g^a mod p`, `B = g^b mod p`, `B^a mod p`, `A^b mod p`), both
    secrets and `secretsMatch`, four durations, and explanations that DH does
    not encrypt by itself and unauthenticated DH is MITM-vulnerable.
  - SecurityContext maps the six `lab-*` operation labels. The monitor shows
    the algorithm separately, so RSA and DH key generation are distinguished.
    Every lab attempt calls `refreshActivities()`, including failed operations.
  - Dashboard overview replaces fake readiness progress bars with plain
    descriptions linking to the Security Lab; Settings replaces disabled DH
    controls with a Security-Lab-only explanation and link, updates bcrypt
    copy, and keeps real profile and RSA key management.
- Tests:
  - API (disposable accounts): 35/35 checks passed against the running backend
    — signup/login, CSRF required, bcrypt hash and durations, matching and
    non-matching verify, over-72-byte rejection, temporary RSA keys, account
    RSA key still absent after lab keys, Base64 encrypt/decrypt round trip,
    over-190-byte rejection, wrong-private-key decrypt failure, DH modp14/2048,
    Base64 prime/generator/encoding, matching secrets, expected durations, all
    six `lab-*` activity operations, failed activity fields.
  - API (disposable accounts, extended): 17/17 checks passed — empty password
    `400`, 72-byte Unicode password accepted and 74-byte rejected, exact
    190-byte ASCII/Unicode RSA messages accepted and 191/192-byte rejected,
    notes create/list, recipient account key generation, note sharing, sent
    notes and activities still work, lab request after logout returns `401`,
    31st lab request returns `429` with `Retry-After: 60`.
  - Browser (headless Edge via DevTools Protocol): real login; bcrypt hash and
    duration; matching and non-matching verify; loading behavior; RSA
    temporary keys, hidden-by-default private key and reveal/hide, byte count,
    Base64 encrypt/decrypt, message-change clearing, reset and tab-change
    clearing; account RSA key still `404`; DH modp14/2048, encoding labels,
    matching secrets, hidden-by-default private values with reveal, formulas
    and caveats, durations and reset; no localStorage/sessionStorage data;
    network checks that activities refresh after lab attempts; dashboard
    monitor shows all lab labels, DH distinction, durations and failed status;
    desktop (1365px) and mobile (390px) layouts have no horizontal overflow.
    A targeted Edge rerun confirmed the clear UI `429` message and button
    recovery.
  - `npm run lint` and `npm run build` pass (12 static routes).
- Blockers: none for API/browser verification. B09.3 received notes remain
  demo-only until implemented.
- Not changed: backend (`secure-note-server/index.js`), B09.3 received notes or
  decryption, account RSA key endpoints, Security Monitor core behavior,
  dependencies.
- Next: B09.3 Received Notes and Decryption (must refresh activities after
  every decrypt attempt), then B12 final testing and deployment.

## B09.3 phase record

- Changed: `src/context/NotesContext.jsx`,
  `src/components/dashboard/SharedNotesPage.jsx`,
  `src/components/dashboard/DecryptNoteModal.jsx`,
  `src/app/dashboard/received/page.jsx`, `src/app/dashboard/page.jsx`,
  `AGENTS.md`.
- Features: removed all simulated received notes. `NotesContext` now loads
  `GET /api/shared-notes/received` with real loading/error state, manual
  refresh, account-change clearing and stale-response protection; the dashboard
  count uses real received notes. Sent notes and personal CRUD are unchanged.
  Received Notes shows sender name/email, date, algorithm, encrypted status and
  ciphertext preview, with search by sender/algorithm, refresh, loading, empty,
  error and retry states. The temporary decrypt modal accepts a `.pem` file via
  `file.text()`, checks size and PEM headers/footers, never shows the key,
  calls `POST /api/shared-notes/:id/decrypt` with session cookies and in-memory
  CSRF, prevents duplicate submits, clears the key/file after every attempt and
  shows decrypted title/content only as plain text while open. Wrong keys,
  invalid files, unauthorized users and API errors show safe messages. Lost
  private keys are called out as unrecoverable and end-to-end encryption is not
  claimed. Every submitted decrypt attempt calls
  `SecurityContext.refreshActivities()` after the API result so a refresh error
  cannot hide decryption success. The modal clears sensitive state and ignores
  stale responses on close, note change, page exit, logout, session expiry and
  account change.
- Tests — API (disposable accounts A/B/C): 33/33 assertions passed — signup and
  login; B generates RSA keys; A creates and shares a note; B sees the real
  received note with metadata/ciphertext and no plaintext fields; A/C cannot
  see or decrypt B's note (`404`); wrong key, invalid PEM, missing key `400`;
  decrypt without CSRF `403`; correct key returns the original title/content
  and `sharedNoteId`; activities include real successful `decrypt-note` records;
  invalid pre-validation keys create no fake failed record; received notes
  persist after refresh; original edit/delete does not change the snapshot;
  sent history remains; logged-out requests return `401`.
- Tests — browser (headless Edge via DevTools Protocol, disposable accounts):
  real received-note card and ciphertext with no plaintext title; Decrypt Note
  button opened the modal; invalid PEM showed an error and blocked submit;
  correct `.pem` decrypted and displayed the original title/content; private
  key was absent from page text and browser storage; successful/failed decrypt
  requests reached `/api/shared-notes/:id/decrypt`; closing the modal removed
  decrypted text; no horizontal overflow at 390px; zero console/page errors.
  A targeted rerun also confirmed dashboard Received count `1`, a wrong private
  key showing the API mismatch error, received notes after refresh, and security
  activity refresh responses increasing from 3 to 5 after decrypt attempts.
  A login-UI automation run used stale test credentials and did not redirect;
  the browser flow was then verified with a real browser session established
  through the API, so the earlier UI-login failure was a test-fixture issue,
  not an app regression.
- Tests: `npm run lint` and `npm run build` pass (12 static routes).
- Blockers: no app blockers. Failed decrypt attempts rejected before the RSA
  operation are not recorded by the unchanged backend; the client still
  refreshes the real activity list after every submitted attempt.
- Not changed: backend (`secure-note-server/index.js`), account RSA key
  management, Security Monitor core behavior, Hashing/RSA/DH Security Labs and
  dependencies. DH remains Security-Lab-only.
- Next: B12 Final Testing and Deployment.

## B12.2 phase record

- Changed: `README.md`, `AGENTS.md`,
  `src/app/(site)/login/page.jsx`, `src/app/(site)/signup/page.jsx`,
  `src/app/dashboard/layout.jsx`, `src/app/dashboard/notes/page.jsx`,
  `src/app/dashboard/settings/page.jsx`,
  `src/components/sections/Features.jsx`,
  `src/components/sections/HowItWorks.jsx`,
  `src/components/sections/SecurityAlgorithms.jsx`, `src/lib/content.jsx`;
  removed `src/services/README.md` (unused placeholder).
- Review and fixes: audited all pages, components, contexts, configs, README,
  .gitignore and AGENTS.md. Removed the stale "integrity" algorithm claim and
  replaced it with password protection, shared snapshot encryption and lab-only
  key agreement. Corrected wording so stored account password hashes stay
  hidden while Hashing Lab sample hashes are clearly explained. Updated
  Settings and README so they say RSA encrypts shared note snapshots, not
  personal notes. Replaced misleading "private workspace", "keep your notes
  private" and "Secure workspace" wording with accurate educational wording.
  Added deployment notes in README. Per the user's request, `.env.example` and
  `.env.local` were later removed; local setup uses `.env` with
  `NEXT_PUBLIC_API_URL=http://localhost:5000`. No stale Better Auth, JWT, ECDH,
  AES, SHA-256 or
  demo-data references remain in `src/`; no console logs or browser storage
  usage were found. No runtime functional bugs were confirmed in the existing
  flows.
- Security review: session cookie + in-memory CSRF flow verified; route guard,
  expiry redirect, account-change loading/clearing, stale-response guards,
  real activity data and no browser storage usage verified. B's private key
  downloaded and uploaded only for decryption, never rendered or stored;
  decrypted content is plain React text and disappears on modal close. Wrong
  key is rejected. RSA and HTTP 190-byte limits, temporary lab keys and account
  key isolation verified. No end-to-end encryption claims found; DH remains
  lab-only and its caveats are shown.
- Browser tests (headless Edge via DevTools Protocol, disposable accounts A/B
  plus C for a wrong key): 91/91 checks passed — landing links/images/copy;
  signup validation and real signup/login/logout for A and B; session
  persistence; protected-route redirect; note create/view/edit/search/delete;
  B account RSA key generation, one-time `.pem` download and reload state;
  A share with self-share rejection; Sent Notes ciphertext with no plaintext;
  dashboard stats 0/0/0 → 1/1/0 → 0/0/1; Received Notes without plaintext;
  wrong-key rejection and correct-key decryption; key/decrypted text cleanup
  and empty storage; activity monitor records/filters/clear; Hashing, RSA and
  Diffie-Hellman labs including matching DH secrets, 190-byte limit, reset and
  tab-change cleanup; account key unchanged after lab keys; logout and expired
  session redirects; no runtime/console errors and no unexpected HTTP errors;
  desktop (1365px), tablet (820px) and mobile (390px) no horizontal overflow
  across nine pages; mobile sidebar open/close. A separate targeted browser run
  passed 7/7 checks for slow-network loading, blocked-network error message,
  Retry recovery and empty storage. Total browser checks: 98 passed, 0 failed.
- Quality: `npm run lint` passes; `npm run build` passes with 12 static routes.
- Known limitations: frontend requires the Express/MongoDB backend; account
  RSA private keys are unrecoverable if lost; shared snapshots are limited to
  190 UTF-8 bytes; personal notes are plaintext; DH is lab-only and
  unauthenticated; failed decrypt attempts rejected before the RSA operation
  are not recorded by the unchanged backend; browser test scripts and
  disposable accounts are temporary artifacts, not committed test suites.
- Blockers: none for frontend completion. Deployment is pending and must be
  handled manually: set `NEXT_PUBLIC_API_URL`, serve the production build, and
  configure backend `CLIENT_URL` (HTTPS/secure cookies) separately.
- Not changed: backend code, dependencies, design system, feature set,
  algorithms, or Security Lab behavior.
- Next: manual deployment and any post-deployment smoke checks.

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
