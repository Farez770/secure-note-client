// AppProviders: wraps the app with shared client providers.
"use client";

import { NotesProvider } from "@/context/NotesContext";
import { SecurityProvider } from "@/context/SecurityContext";

/**
 * Composition point for global client providers. Notes and demo security
 * events stay in memory until a backend is added in a later phase.
 */
export default function AppProviders({ children }) {
  return (
    <NotesProvider>
      <SecurityProvider>{children}</SecurityProvider>
    </NotesProvider>
  );
}
