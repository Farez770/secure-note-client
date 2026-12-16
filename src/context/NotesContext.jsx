// NotesContext: real personal, sent and received notes from the API.
"use client";

import { createContext, useContext, useEffect, useState } from "react";

import {
  apiRequest,
  getErrorMessage,
  useAuth,
} from "@/context/AuthContext";
import { useSecurity } from "@/context/SecurityContext";

const NotesContext = createContext(null);

export function NotesProvider({ children }) {
  const { user, getCsrfToken, expireSession } = useAuth();
  const { refreshActivities } = useSecurity();

  // Personal, sent and received notes are real API data.
  const [notes, setNotes] = useState([]);
  const [sentNotes, setSentNotes] = useState([]);
  const [receivedNotes, setReceivedNotes] = useState([]);
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);
  const [notesError, setNotesError] = useState("");
  const [isLoadingSentNotes, setIsLoadingSentNotes] = useState(false);
  const [sentNotesError, setSentNotesError] = useState("");
  const [isLoadingReceivedNotes, setIsLoadingReceivedNotes] = useState(false);
  const [receivedNotesError, setReceivedNotesError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [sentRefreshKey, setSentRefreshKey] = useState(0);
  const [receivedRefreshKey, setReceivedRefreshKey] = useState(0);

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

  // Load the signed-in user's received notes and clear them on account change.
  useEffect(() => {
    let isActive = true;

    async function loadReceivedNotes() {
      setReceivedNotes([]);
      setReceivedNotesError("");

      if (!user) {
        setIsLoadingReceivedNotes(false);
        return;
      }

      setIsLoadingReceivedNotes(true);

      try {
        const { response, data } = await apiRequest(
          "/api/shared-notes/received",
        );

        if (!isActive) {
          return;
        }

        if (response.status === 401) {
          expireSession();
          setReceivedNotesError("Your session expired. Please log in again.");
          return;
        }

        if (!response.ok) {
          setReceivedNotesError(
            getErrorMessage(data, "Unable to load received notes."),
          );
          return;
        }

        setReceivedNotes(
          Array.isArray(data.sharedNotes) ? data.sharedNotes : [],
        );
      } catch {
        if (isActive) {
          setReceivedNotesError(
            "Cannot reach the server. Please check that the API is running.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoadingReceivedNotes(false);
        }
      }
    }

    loadReceivedNotes();

    return () => {
      isActive = false;
    };
  }, [user, receivedRefreshKey, expireSession]);

  function reloadNotes() {
    setRefreshKey((currentKey) => currentKey + 1);
  }

  function reloadSentNotes() {
    setSentRefreshKey((currentKey) => currentKey + 1);
  }

  function reloadReceivedNotes() {
    setReceivedRefreshKey((currentKey) => currentKey + 1);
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

  // Decrypt a received note with the recipient's private key file.
  // Decrypted data is returned only to the modal and never stored here.
  async function decryptReceivedNote(sharedNoteId, privateKey) {
    const csrfToken = getCsrfToken();

    if (!csrfToken) {
      return {
        ok: false,
        error: "Your session is missing a CSRF token. Please reload the page.",
      };
    }

    let result;

    try {
      const { response, data } = await apiRequest(
        `/api/shared-notes/${sharedNoteId}/decrypt`,
        {
          method: "POST",
          headers: { "X-CSRF-Token": csrfToken },
          body: JSON.stringify({ privateKey }),
        },
      );

      if (response.status === 401) {
        expireSession();
        result = {
          ok: false,
          error: "Your session expired. Please log in again.",
        };
      } else if (!response.ok) {
        result = {
          ok: false,
          error: getErrorMessage(data, "Unable to decrypt this note."),
        };
      } else if (!data.note) {
        result = { ok: false, error: "The API did not return a decrypted note." };
      } else {
        result = { ok: true, note: data.note };
      }
    } catch {
      result = {
        ok: false,
        error: "Cannot reach the server. Please check that the API is running.",
      };
    }

    // Every submitted attempt must refresh the real activity history.
    // This is deliberately after the result so a refresh error cannot hide it.
    refreshActivities();
    return result;
  }

  return (
    <NotesContext.Provider
      value={{
        notes,
        sentNotes,
        receivedNotes,
        isLoadingNotes,
        notesError,
        isLoadingSentNotes,
        sentNotesError,
        isLoadingReceivedNotes,
        receivedNotesError,
        reloadNotes,
        reloadSentNotes,
        reloadReceivedNotes,
        createNote,
        updateNote,
        deleteNote,
        getNote,
        shareNote,
        decryptReceivedNote,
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
