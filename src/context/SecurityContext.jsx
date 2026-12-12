// SecurityContext: stores demo security activity events for the monitor UI.
"use client";

import { createContext, useContext, useState } from "react";

const SecurityContext = createContext(null);

// Sample events for the three core algorithms only (demo data, no real crypto).
const initialEvents = [
  {
    id: "evt-1",
    algorithm: "Hashing",
    operation: "Password hash",
    timestamp: "2026-12-12T09:42:00.000Z",
    duration: "24 ms",
    status: "Success",
  },
  {
    id: "evt-2",
    algorithm: "RSA",
    operation: "Note encryption",
    timestamp: "2026-12-12T09:38:00.000Z",
    duration: "120 ms",
    status: "Success",
  },
  {
    id: "evt-3",
    algorithm: "Diffie-Hellman",
    operation: "Shared secret",
    timestamp: "2026-12-12T09:31:00.000Z",
    duration: "88 ms",
    status: "Success",
  },
  {
    id: "evt-4",
    algorithm: "RSA",
    operation: "Note decryption",
    timestamp: "2026-12-12T09:20:00.000Z",
    duration: "132 ms",
    status: "Failed",
  },
  {
    id: "evt-5",
    algorithm: "Hashing",
    operation: "Integrity check",
    timestamp: "2026-12-12T09:10:00.000Z",
    duration: "16 ms",
    status: "Success",
  },
];

export function SecurityProvider({ children }) {
  const [events, setEvents] = useState(initialEvents);

  // Clears the visible demo history.
  function clearEvents() {
    setEvents([]);
  }

  const value = { events, clearEvents };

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
