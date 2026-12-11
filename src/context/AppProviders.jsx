// AppProviders: wraps the app with shared client providers.
"use client";

import { NotesProvider } from "@/context/NotesContext";

/**
 * Composition point for global client providers. Notes stay in memory only
 * until a backend and authentication are added in a later phase.
 */
export default function AppProviders({ children }) {
  return <NotesProvider>{children}</NotesProvider>;
}
