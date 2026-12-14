// AuthContext: keeps the real user and CSRF token in memory.
"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

const AuthContext = createContext(null);

// The API address comes from .env.local. The fallback helps local development.
const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Small helper that always sends the session cookie.
export async function apiRequest(path, options = {}) {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });

  // Some errors have no JSON body, so return an empty object instead.
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

// Turn API error bodies into one short message for the forms.
export function getErrorMessage(data, fallback) {
  if (data && Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.join(" ");
  }

  if (data && typeof data.message === "string") {
    return data.message;
  }

  return fallback;
}

// Build simple avatar initials such as "Ada Lovelace" -> "AL".
export function getInitials(name) {
  if (!name) {
    return "?";
  }

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authWarning, setAuthWarning] = useState("");

  // The CSRF token stays in memory only, never in localStorage.
  const csrfTokenRef = useRef("");

  // Restore the session when the page is refreshed.
  useEffect(() => {
    let isActive = true;

    async function restoreSession() {
      try {
        const { response, data } = await apiRequest("/api/auth/me");

        if (!isActive) {
          return;
        }

        if (response.ok && data.user) {
          setUser(data.user);

          if (typeof data.csrfToken === "string" && data.csrfToken) {
            csrfTokenRef.current = data.csrfToken;
          } else {
            setAuthWarning(
              "The API did not return a CSRF token from GET /api/auth/me. Backend change required: /me must return csrfToken so logout can send X-CSRF-Token.",
            );
          }
        }
      } catch {
        // A network error just leaves the user signed out.
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      isActive = false;
    };
  }, []);

  // Create a new account. The user logs in afterwards.
  async function signup({ name, email, password }) {
    try {
      const { response, data } = await apiRequest("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) {
        return {
          ok: false,
          error: getErrorMessage(data, "Unable to create your account."),
        };
      }

      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Cannot reach the server. Please check that the API is running.",
      };
    }
  }

  // Log in and remember the CSRF token for later state changes.
  async function login(email, password) {
    try {
      const { response, data } = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        return {
          ok: false,
          error: getErrorMessage(data, "Unable to log in."),
        };
      }

      if (!data.user) {
        return { ok: false, error: "The API response did not include a user." };
      }

      setUser(data.user);

      if (typeof data.csrfToken === "string" && data.csrfToken) {
        csrfTokenRef.current = data.csrfToken;
      } else {
        setAuthWarning(
          "The login response did not include a CSRF token. Logout cannot send X-CSRF-Token until the backend returns it.",
        );
      }

      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Cannot reach the server. Please check that the API is running.",
      };
    }
  }

  // Logout needs the in-memory CSRF token in the X-CSRF-Token header.
  async function logout() {
    if (!csrfTokenRef.current) {
      const message =
        "Logout needs a CSRF token. Backend change required: GET /api/auth/me must return csrfToken.";
      setAuthWarning(message);
      return { ok: false, error: message };
    }

    try {
      const { response, data } = await apiRequest("/api/auth/logout", {
        method: "POST",
        headers: { "X-CSRF-Token": csrfTokenRef.current },
      });

      if (!response.ok) {
        return {
          ok: false,
          error: getErrorMessage(data, "Unable to log out."),
        };
      }

      setUser(null);
      csrfTokenRef.current = "";
      setAuthWarning("");
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Cannot reach the server. Please check that the API is running.",
      };
    }
  }

  // Called when the API says the session is no longer valid.
  function expireSession() {
    setUser(null);
    csrfTokenRef.current = "";
    setAuthWarning("Your session expired. Please log in again.");
  }

  // Return the CSRF token when a request needs it. It stays in memory only.
  function getCsrfToken() {
    return csrfTokenRef.current;
  }

  const value = {
    user,
    isLoading,
    authWarning,
    getCsrfToken,
    signup,
    login,
    logout,
    expireSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Short hook used by forms, the dashboard guard and the profile cards.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
