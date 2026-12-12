// NotesContext: keeps temporary demo notes and simulated shares in shared React state.
"use client";

import { createContext, useContext, useState } from "react";

const NotesContext = createContext(null);

// Demo account email until authentication is connected.
const demoEmail = "ada.lovelace@securenote.demo";

// Simulated shares used by the Sent and Received pages.
const initialShares = [
  {
    id: "share-1",
    noteId: "note-6",
    senderEmail: demoEmail,
    recipientEmail: "team@securenote.demo",
    sharedAt: "2026-12-02T11:05:00.000Z",
    status: "Pending encryption",
    direction: "sent",
  },
  {
    id: "share-2",
    noteId: "note-7",
    senderEmail: demoEmail,
    recipientEmail: "marcus@securenote.demo",
    sharedAt: "2026-12-04T09:25:00.000Z",
    status: "Pending encryption",
    direction: "sent",
  },
  {
    id: "share-3",
    noteId: "note-8",
    senderEmail: "priya@securenote.demo",
    recipientEmail: demoEmail,
    sharedAt: "2026-12-06T12:15:00.000Z",
    status: "Pending encryption",
    direction: "received",
  },
  {
    id: "share-4",
    noteId: "note-9",
    senderEmail: "marcus@securenote.demo",
    recipientEmail: demoEmail,
    sharedAt: "2026-12-08T10:40:00.000Z",
    status: "Pending encryption",
    direction: "received",
  },
];

// Demo notes use "mine" for My Notes, plus a few sent and received samples.
const initialNotes = [
  {
    id: "note-1",
    title: "Q3 encryption checklist",
    content:
      "Rotate the RSA keys, verify the SHA-256 digests and review the sharing list before Friday.\n\nRemember to record the demo key fingerprints in the security log.",
    createdAt: "2026-12-01T09:15:00.000Z",
    updatedAt: "2026-12-11T08:30:00.000Z",
    folder: "mine",
  },
  {
    id: "note-2",
    title: "Shared session key notes",
    content:
      "Steps for the Diffie-Hellman key exchange we discussed during the design review.\n\n1. Agree on a prime number and generator.\n2. Exchange public values.\n3. Derive the shared secret.",
    createdAt: "2026-12-03T14:10:00.000Z",
    updatedAt: "2026-12-10T16:45:00.000Z",
    folder: "mine",
  },
  {
    id: "note-3",
    title: "Team security sync",
    content:
      "Action items from the weekly security meeting, including key backup reminders and a review of the note sharing permissions.",
    createdAt: "2026-12-05T10:00:00.000Z",
    updatedAt: "2026-12-09T11:20:00.000Z",
    folder: "mine",
  },
  {
    id: "note-4",
    title: "Password rotation plan",
    content:
      "Draft a simple rotation schedule for demo accounts. Test the new passwords against the strength checklist before updating the shared sheet.",
    createdAt: "2026-12-06T13:30:00.000Z",
    updatedAt: "2026-12-08T09:05:00.000Z",
    folder: "mine",
  },
  {
    id: "note-5",
    title: "Encryption demo outline",
    content:
      "Outline for the next demo: show a plain note, encrypt it with the demo key, then compare the SHA-256 digest before and after editing.",
    createdAt: "2026-12-07T08:45:00.000Z",
    updatedAt: "2026-12-07T15:40:00.000Z",
    folder: "mine",
  },
  {
    id: "note-6",
    title: "Welcome pack for the team",
    content:
      "A short welcome note with links to the security guide and the first-week checklist.",
    createdAt: "2026-12-02T11:00:00.000Z",
    updatedAt: "2026-12-02T11:00:00.000Z",
    folder: "sent",
  },
  {
    id: "note-7",
    title: "Meeting notes for review",
    content:
      "Shared notes from the project kickoff, including owners and the next review date.",
    createdAt: "2026-12-04T09:20:00.000Z",
    updatedAt: "2026-12-04T09:20:00.000Z",
    folder: "sent",
  },
  {
    id: "note-8",
    title: "Security checklist from Priya",
    content:
      "Received checklist covering demo key handling, backup reminders and a final integrity check.",
    createdAt: "2026-12-06T12:10:00.000Z",
    updatedAt: "2026-12-06T12:10:00.000Z",
    folder: "received",
  },
  {
    id: "note-9",
    title: "Shared design notes",
    content:
      "Design notes for the dashboard cards and modal layouts, sent over for a quick review.",
    createdAt: "2026-12-08T10:35:00.000Z",
    updatedAt: "2026-12-08T10:35:00.000Z",
    folder: "received",
  },
];

export function NotesProvider({ children }) {
  const [notes, setNotes] = useState(initialNotes);
  const [shares, setShares] = useState(initialShares);

  function createNote({ title, content }) {
    const now = new Date().toISOString();

    setNotes((currentNotes) => [
      {
        id: `note-${Date.now()}`,
        title,
        content,
        createdAt: now,
        updatedAt: now,
        folder: "mine",
      },
      ...currentNotes,
    ]);
  }

  function updateNote(id, { title, content }) {
    setNotes((currentNotes) =>
      currentNotes.map((note) =>
        note.id === id
          ? {
              ...note,
              title,
              content,
              updatedAt: new Date().toISOString(),
            }
          : note,
      ),
    );
  }

  function deleteNote(id) {
    setNotes((currentNotes) =>
      currentNotes.filter((note) => note.id !== id),
    );
    // Also remove simulated shares so no links point to a deleted note.
    setShares((currentShares) =>
      currentShares.filter((share) => share.noteId !== id),
    );
  }

  // Adds a simulated sent share. No email is sent and nothing is encrypted yet.
  function shareNote(noteId, recipientEmail) {
    setShares((currentShares) => [
      {
        id: `share-${Date.now()}`,
        noteId,
        senderEmail: demoEmail,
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
      value={{ notes, shares, createNote, updateNote, deleteNote, shareNote }}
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
