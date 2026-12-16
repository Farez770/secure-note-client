# SecureNote

SecureNote is an educational note-management and private-sharing demo. It uses
real session authentication, real note APIs, real RSA-encrypted sharing, and a
Security Lab that runs actual bcrypt, RSA and classical Diffie-Hellman
operations through the backend.

> This project is **not end-to-end encrypted**. Personal notes are stored as
> plaintext in the database. RSA protects only the encrypted snapshot created
> when a note is shared with another account.

## Main features

- Landing page with separate login and signup pages.
- Manual session authentication with CSRF-protected state-changing requests.
- Dashboard with real personal notes, sent notes and received notes.
- Create, view, edit, search and delete personal notes.
- Share a note snapshot with another account using that account's RSA public
  key.
- Received notes stay encrypted until the recipient uploads their own RSA
  private key in a temporary modal.
- Security Activity Monitor backed by real backend activity records.
- Security Lab with real bcrypt hashing/verification, temporary RSA
  key/encrypt/decrypt operations, and a classical Diffie-Hellman shared-secret
  demonstration.
- Account RSA key generation and one-time private-key download in Settings.

## Technology stack

- Next.js 16 App Router
- React 19
- JavaScript and JSX
- HeroUI v3
- Tailwind CSS v4
- Lucide icons
- Express/MongoDB backend in the sibling `secure-note-server` folder

## Local installation

Install and start the backend first:

```bash
cd ../secure-note-server
npm install
npm run dev
```

The backend listens on port `5000` by default. Create a backend `.env` with
safe local values:

```text
PORT=5000
MONGODB_URI=<your-mongodb-connection-string>
DB_NAME=<your-database-name>
CLIENT_URL=http://localhost:3000
SESSION_SECRET=<a-long-random-local-secret>
```

Never commit real MongoDB credentials or session secrets.

Install and start the frontend:

```bash
cd ../secure-note-client
npm install
# Create a .env file with NEXT_PUBLIC_API_URL=http://localhost:5000
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Frontend environment variables

| Variable | Example | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000` | Base URL of the Express API |

The browser sends session cookies with `credentials: "include"`. State-changing
requests also send the in-memory CSRF token returned by login or session
restore. No token, password, private key or decrypted note is stored in
localStorage or sessionStorage.

### Scripts

```bash
npm run dev    # Start the development server
npm run lint   # Run ESLint
npm run build   # Create a production build
npm start      # Serve the production build
```

## Project structure

```text
src/
  app/(site)/      Public landing, login and signup pages
  app/dashboard/   Protected overview, notes, sent, received, lab and settings
  components/      Auth, dashboard, layout, section and shared UI components
  context/         Auth, Notes, Security and provider composition
  hooks/           Small client hooks
  lib/             Site content and validation helpers
  utils/           Class-name helper
```

## Security algorithms and their purposes

- **bcrypt**: hashes account passwords and powers the Hashing Lab. Stored
  account password hashes are never shown in the client; the lab only shows
  hashes generated from your own sample input.
- **RSA**: encrypts a shared-note JSON snapshot with the recipient's RSA public
  key. A snapshot must fit within **190 UTF-8 bytes**. The account private key
  is returned only once and cannot be recovered if lost.
- **Classical Diffie-Hellman**: used only inside the Security Lab to demonstrate
  how two parties establish the same shared secret. It does not encrypt
  messages by itself, and the unauthenticated exchange is vulnerable to
  man-in-the-middle attacks.

## Known security limitations

- This is an educational application, not a production secure notes service.
- Personal notes are plaintext on the server; only shared snapshots are RSA
  encrypted.
- The application is not end-to-end encrypted.
- Lost account RSA private keys cannot be recovered or regenerated.
- RSA snapshots are limited to 190 UTF-8 bytes.
- Diffie-Hellman is a lab-only demonstration and is not used for note
  encryption or account key management.
- Security activities record operations and durations, not secrets or
  decrypted content.

## Deployment notes

Deployment is not automated in this repository. To deploy the frontend
manually, set `NEXT_PUBLIC_API_URL` to the deployed backend URL, run
`npm run build` and serve the build with `npm start` (or a Next.js-compatible
host). On the backend, set `CLIENT_URL` to the deployed frontend origin so
session cookies and CORS work. Never commit `.env` or `.env.local` files.
