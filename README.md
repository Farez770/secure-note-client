# SecureNote

SecureNote is a secure note management and sharing application that demonstrates
practical RSA, Diffie–Hellman and SHA-256 operations.

## Phase 1 — Frontend foundation

The landing experience is built with Next.js App Router, Tailwind CSS and
Lucide icons. It includes a responsive navbar, hero, features, how-it-works,
security algorithms, CTA and footer, plus the shared design system and project
folder structure.

Authentication, dashboard, backend integration and cryptographic operations
are not implemented yet.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev    # Start the development server
npm run lint   # Run ESLint
npm run build  # Create a production build
npm start      # Serve the production build
```

## Project structure

```text
src/
  app/          Routes, layout and global styles
  components/   Layout, sections and reusable UI components
  context/      Global client provider composition
  hooks/        Reusable client hooks
  lib/          Site configuration and landing content
  services/     Client-side API layer (later phases)
  utils/        Small shared utilities
```
