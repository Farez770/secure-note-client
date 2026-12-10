// AppProviders: place for global providers added in future phases.
"use client";

/**
 * Composition point for global client providers added in later phases,
 * such as the auth session and crypto key contexts.
 */
export default function AppProviders({ children }) {
  return children;
}
