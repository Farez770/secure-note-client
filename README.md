# SecureNote

SecureNote is a secure note management and sharing application that demonstrates
practical RSA, Diffie–Hellman and SHA-256 operations.

## Frontend demo

The app is built with Next.js App Router, HeroUI, Tailwind CSS and Lucide icons.
It includes the landing page, placeholder authentication, a dashboard with demo
note management, simulated sharing, a Security Monitor and a UI-only Security
Lab for hashing, RSA and Diffie-Hellman.

All data is in-memory demo data. Backend integration and real cryptographic
operations are not implemented yet, and no secrets are stored or displayed.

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
