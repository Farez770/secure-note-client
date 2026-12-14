// AppProviders: wraps the app with shared client providers.
"use client";

import { AuthProvider } from "@/context/AuthContext";
import { NotesProvider } from "@/context/NotesContext";
import { SecurityProvider } from "@/context/SecurityContext";

/**
 * Composition point for global client providers. Auth and personal notes use
 * the real API, while shares and security events stay as demo data.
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
