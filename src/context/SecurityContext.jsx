// SecurityContext: real account security activities from the API.
"use client";

import { createContext, useContext, useEffect, useState } from "react";

import { apiRequest, getErrorMessage, useAuth } from "@/context/AuthContext";

const SecurityContext = createContext(null);

// Readable labels for the operation names the backend records.
const operationLabels = {
  "hash-password": "Password Hashing",
  "verify-password": "Password Verification",
  "generate-keypair": "RSA Key Generation",
  "encrypt-note": "Note Encryption",
  "decrypt-note": "Note Decryption",
  "lab-hash-password": "Lab Password Hashing",
  "lab-verify-password": "Lab Password Verification",
  "lab-generate-keypair": "Lab Key Generation",
  "lab-encrypt": "Lab Message Encryption",
  "lab-decrypt": "Lab Message Decryption",
  "lab-compute-shared-secret": "Lab Shared Secret Computation",
};

// Unknown future operations still get a readable label.
export function getOperationLabel(operation) {
  if (operationLabels[operation]) {
    return operationLabels[operation];
  }

  if (typeof operation === "string" && operation) {
    return operation.replace(/-/g, " ");
  }

  return "Unknown operation";
}

export function SecurityProvider({ children }) {
  const { user, getCsrfToken, expireSession } = useAuth();

  const [activities, setActivities] = useState([]);
  const [isLoadingActivities, setIsLoadingActivities] = useState(false);
  const [activitiesError, setActivitiesError] = useState("");
  const [isClearing, setIsClearing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Load the signed-in user's activities and clear them when the account changes.
  useEffect(() => {
    let isActive = true;

    async function loadActivities() {
      // Start clean so a previous account's activities never stay visible.
      setActivities([]);
      setActivitiesError("");

      if (!user) {
        setIsLoadingActivities(false);
        return;
      }

      setIsLoadingActivities(true);

      try {
        const { response, data } = await apiRequest(
          "/api/security/activities",
        );

        // A response from an old account must never replace the new account.
        if (!isActive) {
          return;
        }

        if (response.status === 401) {
          expireSession();
          setActivitiesError("Your session expired. Please log in again.");
          return;
        }

        if (!response.ok) {
          setActivitiesError(
            getErrorMessage(data, "Unable to load security activity."),
          );
          return;
        }

        const loadedActivities = Array.isArray(data.activities)
          ? data.activities
          : [];

        // Show the newest activity first, even if the API order changes.
        setActivities(
          [...loadedActivities].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
          ),
        );
      } catch {
        if (isActive) {
          setActivitiesError(
            "Cannot reach the server. Please check that the API is running.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoadingActivities(false);
        }
      }
    }

    loadActivities();

    return () => {
      isActive = false;
    };
  }, [user, refreshKey, expireSession]);

  // Ask the effect above to load the latest activities again.
  function refreshActivities() {
    setRefreshKey((currentKey) => currentKey + 1);
  }

  // Clear the current user's activity history through the API.
  async function clearActivities() {
    if (isClearing) {
      return { ok: false, error: "" };
    }

    const csrfToken = getCsrfToken();

    if (!csrfToken) {
      return {
        ok: false,
        error: "Your session is missing a CSRF token. Please reload the page.",
      };
    }

    setIsClearing(true);

    try {
      const { response, data } = await apiRequest("/api/security/activities", {
        method: "DELETE",
        headers: { "X-CSRF-Token": csrfToken },
      });

      if (response.status === 401) {
        expireSession();
        return { ok: false, error: "Your session expired. Please log in again." };
      }

      if (!response.ok) {
        const message = getErrorMessage(
          data,
          "Unable to clear security activity.",
        );
        return { ok: false, error: message };
      }

      // Reload from the API so the list matches the server.
      refreshActivities();
      return { ok: true, deletedCount: data.deletedCount || 0 };
    } catch {
      return {
        ok: false,
        error: "Cannot reach the server. Please check that the API is running.",
      };
    } finally {
      setIsClearing(false);
    }
  }

  const value = {
    activities,
    isLoadingActivities,
    activitiesError,
    isClearing,
    refreshActivities,
    clearActivities,
  };

  return (
    <SecurityContext.Provider value={value}>
      {children}
    </SecurityContext.Provider>
  );
}

export function useSecurity() {
  const context = useContext(SecurityContext);

  if (!context) {
    throw new Error("useSecurity must be used inside SecurityProvider.");
  }

  return context;
}
