// AppProviders: wraps the app with shared client providers.
"use client";

import { AuthProvider } from "@/context/AuthContext";
import { NotesProvider } from "@/context/NotesContext";
import { SecurityProvider } from "@/context/SecurityContext";

/**
 * Composition point for global client providers. Auth uses the real API,
 * while notes and demo security events stay in memory for now.
 */
export default function AppProviders({ children }) {
  return (
    <AuthProvider>
      <NotesProvider>
        <SecurityProvider>{children}</SecurityProvider>
      </NotesProvider>
    </AuthProvider>
  );
}
