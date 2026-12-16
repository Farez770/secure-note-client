// My Notes page: real account notes with create, view, edit, delete and search.
"use client";

import { useState } from "react";
import { Alert, Card, Chip, Modal, SearchField } from "@heroui/react";
import {
  CheckCircle2,
  Eye,
  FileText,
  Loader2,
  Pencil,
  Plus,
  SearchX,
  Share2,
  Trash2,
  TriangleAlert,
} from "lucide-react";

import NoteFormModal from "@/components/dashboard/NoteFormModal";
import ShareNoteModal from "@/components/dashboard/ShareNoteModal";
import Button from "@/components/ui/Button";
import { useNotes } from "@/context/NotesContext";

// Short, consistent date for cards and the view modal.
function formatDate(dateValue) {
  return new Date(dateValue).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function NotesPage() {
  const {
    notes,
    isLoadingNotes,
    notesError,
    reloadNotes,
    createNote,
    updateNote,
    deleteNote,
    getNote,
    shareNote,
  } = useNotes();

  const [search, setSearch] = useState("");
  const [formMode, setFormMode] = useState(null);
  const [editingNote, setEditingNote] = useState(null);
  const [viewNote, setViewNote] = useState(null);
  const [shareTarget, setShareTarget] = useState(null);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [formError, setFormError] = useState("");

  const searchTerm = search.trim().toLowerCase();
  const myNotes = notes;
  const visibleNotes = myNotes
    .filter(
      (note) =>
        note.title.toLowerCase().includes(searchTerm) ||
        note.content.toLowerCase().includes(searchTerm),
    )
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  function openCreate() {
    setEditingNote(null);
    setFormError("");
    setFormMode("create");
  }

  function openEdit(note) {
    setEditingNote(note);
    setFormError("");
    setFormMode("edit");
  }

  function closeForm() {
    setEditingNote(null);
    setFormError("");
    setFormMode(null);
  }

  async function handleSave(values) {
    setFormError("");

    const result =
      formMode === "edit" && editingNote
        ? await updateNote(editingNote.id, values)
        : await createNote(values);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    setFeedback(formMode === "edit" ? "Note updated." : "Note created.");
    closeForm();
  }

  async function handleDelete() {
    if (!noteToDelete) {
      return;
    }

    setErrorMessage("");

    const result = await deleteNote(noteToDelete.id);

    if (!result.ok) {
      setNoteToDelete(null);
      setErrorMessage(result.error);
      return;
    }

    setNoteToDelete(null);
    setFeedback("Note deleted.");
  }

  async function handleView(note) {
    setErrorMessage("");
    setViewNote(note);

    const result = await getNote(note.id);

    if (result.ok) {
      // Only replace the modal content if the same note is still open.
      setViewNote((currentNote) =>
        currentNote && currentNote.id === note.id ? result.note : currentNote,
      );
    } else if (result.error) {
      setErrorMessage(result.error);
    }
  }

  async function handleShare(noteId, recipientEmail) {
    setErrorMessage("");

    const result = await shareNote(noteId, recipientEmail);

    if (!result.ok) {
      return result;
    }

    setFeedback(`Note shared securely with ${recipientEmail}.`);
    return result;
  }

  return (
    <section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              My Notes
            </h1>
            <Chip size="sm" color="accent" variant="soft">
              Saved to your account
            </Chip>
          </div>
          <p className="mt-2 max-w-2xl text-base leading-7 text-muted">
            Create and manage your notes. Changes are saved to your account.
          </p>
        </div>

        <Button onClick={openCreate}>
          <Plus size={16} aria-hidden="true" />
          Create Note
        </Button>
      </div>

      {feedback ? (
        <Alert status="success" className="mt-4 rounded-xl">
          <Alert.Indicator>
            <CheckCircle2 size={16} aria-hidden="true" />
          </Alert.Indicator>
          <Alert.Content>
            <Alert.Title>{feedback}</Alert.Title>
          </Alert.Content>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setFeedback("")}
          >
            Dismiss
          </Button>
        </Alert>
      ) : null}

      {errorMessage ? (
        <Alert status="danger" className="mt-4 rounded-xl">
          <Alert.Indicator>
            <TriangleAlert size={16} aria-hidden="true" />
          </Alert.Indicator>
          <Alert.Content>
            <Alert.Title>{errorMessage}</Alert.Title>
          </Alert.Content>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setErrorMessage("")}
          >
            Dismiss
          </Button>
        </Alert>
      ) : null}

      {notesError ? (
        <Alert status="danger" className="mt-4 rounded-xl">
          <Alert.Indicator>
            <TriangleAlert size={16} aria-hidden="true" />
          </Alert.Indicator>
          <Alert.Content>
            <Alert.Title>{notesError}</Alert.Title>
          </Alert.Content>
          <Button size="sm" variant="ghost" onClick={reloadNotes}>
            Retry
          </Button>
        </Alert>
      ) : null}

      {!isLoadingNotes && !notesError && myNotes.length > 0 ? (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchField
            value={search}
            onChange={setSearch}
            aria-label="Search notes"
            className="w-full sm:max-w-sm"
          >
            <SearchField.Group className="w-full">
              <SearchField.SearchIcon />
              <SearchField.Input placeholder="Search notes..." />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          <p className="text-sm text-muted">
            {visibleNotes.length} of {myNotes.length} notes
          </p>
        </div>
      ) : null}

      {isLoadingNotes ? (
        <div className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-border bg-surface p-10 text-sm font-medium text-muted">
          <Loader2 size={18} className="animate-spin text-brand" aria-hidden="true" />
          Loading your notes...
        </div>
      ) : notesError ? null : myNotes.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-brand-border bg-brand-soft text-brand">
            <FileText size={22} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-foreground">
            No notes yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted">
            Create your first note to start building your personal workspace.
          </p>
          <Button className="mt-5" onClick={openCreate}>
            <Plus size={16} aria-hidden="true" />
            Create Note
          </Button>
        </div>
      ) : visibleNotes.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-border bg-white text-muted">
            <SearchX size={22} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-foreground">
            No notes found
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted">
            No notes match “{search.trim()}”. Try a different search term.
          </p>
          <Button
            className="mt-5"
            variant="secondary"
            onClick={() => setSearch("")}
          >
            Clear search
          </Button>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleNotes.map((note) => (
            <Card key={note.id} className="rounded-xl">
              <Card.Header>
                <Card.Title className="text-lg">{note.title}</Card.Title>
                <Card.Description>
                  Updated {formatDate(note.updatedAt)}
                </Card.Description>
              </Card.Header>

              <Card.Content>
                <p className="line-clamp-4 whitespace-pre-line text-sm leading-6 text-muted">
                  {note.content}
                </p>
              </Card.Content>

              <Card.Footer className="flex-wrap gap-1 border-t border-border pt-3">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleView(note)}
                >
                  <Eye size={15} aria-hidden="true" />
                  View
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShareTarget(note)}
                >
                  <Share2 size={15} aria-hidden="true" />
                  Share
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => openEdit(note)}
                >
                  <Pencil size={15} aria-hidden="true" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => setNoteToDelete(note)}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  Delete
                </Button>
              </Card.Footer>
            </Card>
          ))}
        </div>
      )}

      {formMode ? (
        <NoteFormModal
          mode={formMode}
          note={editingNote}
          error={formError}
          onClose={closeForm}
          onSave={handleSave}
        />
      ) : null}

      {shareTarget ? (
        <ShareNoteModal
          note={shareTarget}
          onClose={() => setShareTarget(null)}
          onShare={handleShare}
        />
      ) : null}

      {viewNote ? (
        <Modal.Root
          isOpen
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setViewNote(null);
            }
          }}
        >
          <Modal.Backdrop>
            <Modal.Container size="md">
              <Modal.Dialog>
                <Modal.CloseTrigger />
                <Modal.Header>
                  <Modal.Heading className="text-lg font-semibold">
                    {viewNote.title}
                  </Modal.Heading>
                  <p className="text-sm text-muted">
                    Created {formatDate(viewNote.createdAt)} · Updated{" "}
                    {formatDate(viewNote.updatedAt)}
                  </p>
                </Modal.Header>

                <Modal.Body>
                  <p className="whitespace-pre-wrap text-sm leading-7 text-foreground">
                    {viewNote.content}
                  </p>
                </Modal.Body>

                <Modal.Footer>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      const note = viewNote;
                      setViewNote(null);
                      openEdit(note);
                    }}
                  >
                    <Pencil size={15} aria-hidden="true" />
                    Edit note
                  </Button>
                  <Button onClick={() => setViewNote(null)}>Close</Button>
                </Modal.Footer>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal.Root>
      ) : null}

      {noteToDelete ? (
        <Modal.Root
          isOpen
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setNoteToDelete(null);
            }
          }}
        >
          <Modal.Backdrop>
            <Modal.Container size="sm">
              <Modal.Dialog>
                <Modal.CloseTrigger />
                <Modal.Header>
                  <Modal.Heading>Delete note?</Modal.Heading>
                </Modal.Header>

                <Modal.Body>
                  <p>
                    “{noteToDelete.title}” will be deleted from your account.
                    This action cannot be undone.
                  </p>
                </Modal.Body>

                <Modal.Footer>
                  <Button
                    variant="secondary"
                    onClick={() => setNoteToDelete(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="bg-red-600 text-white hover:bg-red-700"
                    onClick={handleDelete}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    Delete note
                  </Button>
                </Modal.Footer>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal.Root>
      ) : null}
    </section>
  );
}
