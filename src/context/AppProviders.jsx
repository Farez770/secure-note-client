// AppProviders: wraps the app with shared client providers.
"use client";

import { AuthProvider } from "@/context/AuthContext";
import { NotesProvider } from "@/context/NotesContext";
import { SecurityProvider } from "@/context/SecurityContext";

/**
 * Composition point for global client providers. Auth, notes, sharing and
 * security activity all use the real API. Security sits above notes so
 * sharing can refresh the activity history.
 */
export default function AppProviders({ children }) {
  return (
    <AuthProvider>
      <SecurityProvider>
        <NotesProvider>{children}</NotesProvider>
      </SecurityProvider>
    </AuthProvider>
  );
}
