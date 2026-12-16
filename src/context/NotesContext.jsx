// NotesContext: real personal notes/sent notes plus labeled demo received notes.
"use client";

import { createContext, useContext, useEffect, useState } from "react";

import {
  apiRequest,
  getErrorMessage,
  useAuth,
} from "@/context/AuthContext";
import { useSecurity } from "@/context/SecurityContext";

const NotesContext = createContext(null);

// Received notes stay as labeled demo data until B09.3.
const initialReceivedShares = [
  {
    id: "share-3",
    noteId: "demo-8",
    title: "Security checklist from Priya",
    content:
      "Received checklist covering demo key handling, backup reminders and a final integrity check.",
    senderEmail: "priya@securenote.demo",
    recipientEmail: "ada.lovelace@securenote.demo",
    sharedAt: "2026-12-06T12:15:00.000Z",
    status: "Pending encryption",
    direction: "received",
  },
  {
    id: "share-4",
    noteId: "demo-9",
    title: "Shared design notes",
    content:
      "Design notes for the dashboard cards and modal layouts, sent over for a quick review.",
    senderEmail: "marcus@securenote.demo",
    recipientEmail: "ada.lovelace@securenote.demo",
    sharedAt: "2026-12-08T10:40:00.000Z",
    status: "Pending encryption",
    direction: "received",
  },
];

export function NotesProvider({ children }) {
  const { user, getCsrfToken, expireSession } = useAuth();
  const { refreshActivities } = useSecurity();

  // Personal notes and sent notes are real API data.
  const [notes, setNotes] = useState([]);
  const [sentNotes, setSentNotes] = useState([]);
  // Received notes stay as demo data until B09.3 replaces this.
  const [shares, setShares] = useState(initialReceivedShares);
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);
  const [notesError, setNotesError] = useState("");
  const [isLoadingSentNotes, setIsLoadingSentNotes] = useState(false);
  const [sentNotesError, setSentNotesError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [sentRefreshKey, setSentRefreshKey] = useState(0);

  // Load the signed-in user's notes and clear them when the account changes.
  useEffect(() => {
    let isActive = true;

    async function loadNotes() {
      // Start clean so the previous account's notes never stay visible.
      setNotes([]);
      setNotesError("");

      if (!user) {
        setIsLoadingNotes(false);
        return;
      }

      setIsLoadingNotes(true);

      try {
        const { response, data } = await apiRequest("/api/notes");

        if (!isActive) {
          return;
        }

        if (response.status === 401) {
          expireSession();
          setNotesError("Your session expired. Please log in again.");
          return;
        }

        if (!response.ok) {
          setNotesError(getErrorMessage(data, "Unable to load notes."));
          return;
        }

        setNotes(Array.isArray(data.notes) ? data.notes : []);
      } catch {
        if (isActive) {
          setNotesError(
            "Cannot reach the server. Please check that the API is running.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoadingNotes(false);
        }
      }
    }

    loadNotes();

    return () => {
      isActive = false;
    };
  }, [user, refreshKey, expireSession]);

  // Load the signed-in user's sent notes and clear them when the account changes.
  useEffect(() => {
    let isActive = true;

    async function loadSentNotes() {
      setSentNotes([]);
      setSentNotesError("");

      if (!user) {
        setIsLoadingSentNotes(false);
        return;
      }

      setIsLoadingSentNotes(true);

      try {
        const { response, data } = await apiRequest("/api/shared-notes/sent");

        if (!isActive) {
          return;
        }

        if (response.status === 401) {
          expireSession();
          setSentNotesError("Your session expired. Please log in again.");
          return;
        }

        if (!response.ok) {
          setSentNotesError(
            getErrorMessage(data, "Unable to load sent notes."),
          );
          return;
        }

        setSentNotes(
          Array.isArray(data.sharedNotes) ? data.sharedNotes : [],
        );
      } catch {
        if (isActive) {
          setSentNotesError(
            "Cannot reach the server. Please check that the API is running.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoadingSentNotes(false);
        }
      }
    }

    loadSentNotes();

    return () => {
      isActive = false;
    };
  }, [user, sentRefreshKey, expireSession]);

  function reloadNotes() {
    setRefreshKey((currentKey) => currentKey + 1);
  }

  function reloadSentNotes() {
    setSentRefreshKey((currentKey) => currentKey + 1);
  }

  async function createNote({ title, content }) {
    const csrfToken = getCsrfToken();

    if (!csrfToken) {
      return {
        ok: false,
        error: "Your session is missing a CSRF token. Please reload the page.",
      };
    }

    try {
      const { response, data } = await apiRequest("/api/notes", {
        method: "POST",
        headers: { "X-CSRF-Token": csrfToken },
        body: JSON.stringify({ title, content }),
      });

      if (response.status === 401) {
        expireSession();
        return { ok: false, error: "Your session expired. Please log in again." };
      }

      if (!response.ok) {
        return {
          ok: false,
          error: getErrorMessage(data, "Unable to create the note."),
        };
      }

      if (!data.note) {
        return { ok: false, error: "The API did not return the new note." };
      }

      setNotes((currentNotes) => [data.note, ...currentNotes]);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Cannot reach the server. Please check that the API is running.",
      };
    }
  }

  async function updateNote(id, { title, content }) {
    const csrfToken = getCsrfToken();

    if (!csrfToken) {
      return {
        ok: false,
        error: "Your session is missing a CSRF token. Please reload the page.",
      };
    }

    try {
      const { response, data } = await apiRequest(`/api/notes/${id}`, {
        method: "PATCH",
        headers: { "X-CSRF-Token": csrfToken },
        body: JSON.stringify({ title, content }),
      });

      if (response.status === 401) {
        expireSession();
        return { ok: false, error: "Your session expired. Please log in again." };
      }

      if (!response.ok) {
        return {
          ok: false,
          error: getErrorMessage(data, "Unable to update the note."),
        };
      }

      if (!data.note) {
        return { ok: false, error: "The API did not return the updated note." };
      }

      setNotes((currentNotes) =>
        currentNotes.map((note) => (note.id === id ? data.note : note)),
      );
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Cannot reach the server. Please check that the API is running.",
      };
    }
  }

  async function deleteNote(id) {
    const csrfToken = getCsrfToken();

    if (!csrfToken) {
      return {
        ok: false,
        error: "Your session is missing a CSRF token. Please reload the page.",
      };
    }

    try {
      const { response, data } = await apiRequest(`/api/notes/${id}`, {
        method: "DELETE",
        headers: { "X-CSRF-Token": csrfToken },
      });

      if (response.status === 401) {
        expireSession();
        return { ok: false, error: "Your session expired. Please log in again." };
      }

      if (!response.ok) {
        return {
          ok: false,
          error: getErrorMessage(data, "Unable to delete the note."),
        };
      }

      setNotes((currentNotes) =>
        currentNotes.filter((note) => note.id !== id),
      );
      // Sent notes are encrypted snapshots on the server, so deleting the
      // original note must not remove the sharing history.
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Cannot reach the server. Please check that the API is running.",
      };
    }
  }

  // Fetch one fresh note for the view modal.
  async function getNote(id) {
    try {
      const { response, data } = await apiRequest(`/api/notes/${id}`);

      if (response.status === 401) {
        expireSession();
        return { ok: false, error: "Your session expired. Please log in again." };
      }

      if (!response.ok) {
        return {
          ok: false,
          error: getErrorMessage(data, "Unable to load the note."),
        };
      }

      if (!data.note) {
        return { ok: false, error: "The API did not return the note." };
      }

      return { ok: true, note: data.note };
    } catch {
      return {
        ok: false,
        error: "Cannot reach the server. Please check that the API is running.",
      };
    }
  }

  // Share a note through the API. The backend encrypts the snapshot.
  async function shareNote(noteId, recipientEmail) {
    const csrfToken = getCsrfToken();

    if (!csrfToken) {
      return {
        ok: false,
        error: "Your session is missing a CSRF token. Please reload the page.",
      };
    }

    try {
      const { response, data } = await apiRequest(`/api/notes/${noteId}/share`, {
        method: "POST",
        headers: { "X-CSRF-Token": csrfToken },
        body: JSON.stringify({ recipientEmail }),
      });

      if (response.status === 401) {
        expireSession();
        return { ok: false, error: "Your session expired. Please log in again." };
      }

      if (!response.ok) {
        // A failed encryption attempt may still be recorded by the API.
        refreshActivities();
        return {
          ok: false,
          error: getErrorMessage(data, "Unable to share the note."),
        };
      }

      // Reload the real sent list so the new record has full details.
      reloadSentNotes();
      // Successful sharing records an RSA encryption activity.
      refreshActivities();
      return { ok: true, sharedNote: data.sharedNote || null };
    } catch {
      return {
        ok: false,
        error: "Cannot reach the server. Please check that the API is running.",
      };
    }
  }

  return (
    <NotesContext.Provider
      value={{
        notes,
        shares,
        sentNotes,
        isLoadingNotes,
        notesError,
        isLoadingSentNotes,
        sentNotesError,
        reloadNotes,
        reloadSentNotes,
        createNote,
        updateNote,
        deleteNote,
        getNote,
        shareNote,
      }}
    >
      {children}
    </NotesContext.Provider>
  );
}

export function useNotes() {
  const context = useContext(NotesContext);

  if (!context) {
    throw new Error("useNotes must be used inside NotesProvider");
  }

  return context;
}
