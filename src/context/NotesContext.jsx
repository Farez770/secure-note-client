// NotesContext: real personal notes from the API plus simulated demo shares.
"use client";

import { createContext, useContext, useEffect, useState } from "react";

import {
  apiRequest,
  getErrorMessage,
  useAuth,
} from "@/context/AuthContext";

const NotesContext = createContext(null);

// Simulated share snapshots stay as labeled demo data on the Sent/Received pages.
const initialShares = [
  {
    id: "share-1",
    noteId: "demo-6",
    title: "Welcome pack for the team",
    content:
      "A short welcome note with links to the security guide and the first-week checklist.",
    senderEmail: "ada.lovelace@securenote.demo",
    recipientEmail: "team@securenote.demo",
    sharedAt: "2026-12-02T11:05:00.000Z",
    status: "Pending encryption",
    direction: "sent",
  },
  {
    id: "share-2",
    noteId: "demo-7",
    title: "Meeting notes for review",
    content:
      "Shared notes from the project kickoff, including owners and the next review date.",
    senderEmail: "ada.lovelace@securenote.demo",
    recipientEmail: "marcus@securenote.demo",
    sharedAt: "2026-12-04T09:25:00.000Z",
    status: "Pending encryption",
    direction: "sent",
  },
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

  // Personal notes are real API data. Shares stay as demo data for now.
  const [notes, setNotes] = useState([]);
  const [shares, setShares] = useState(initialShares);
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);
  const [notesError, setNotesError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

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

  function reloadNotes() {
    setRefreshKey((currentKey) => currentKey + 1);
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
      setShares((currentShares) =>
        currentShares.filter((share) => share.noteId !== id),
      );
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

  // Adds a simulated sent share. No email is sent and nothing is encrypted yet.
  function shareNote(noteId, recipientEmail) {
    const note = notes.find((item) => item.id === noteId);

    setShares((currentShares) => [
      {
        id: `share-${Date.now()}`,
        noteId,
        title: note ? note.title : "Demo note",
        content: note ? note.content : "",
        senderEmail: user?.email || "ada.lovelace@securenote.demo",
        recipientEmail,
        sharedAt: new Date().toISOString(),
        status: "Pending encryption",
        direction: "sent",
      },
      ...currentShares,
    ]);
  }

  return (
    <NotesContext.Provider
      value={{
        notes,
        shares,
        isLoadingNotes,
        notesError,
        reloadNotes,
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
