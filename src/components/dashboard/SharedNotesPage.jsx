// SharedNotesPage: shared Sent/Received page with search, cards and view modal.
"use client";

import { useState } from "react";
import {
  Alert,
  Card,
  Chip,
  Modal,
  SearchField,
} from "@heroui/react";
import {
  Eye,
  Inbox,
  SearchX,
  Send,
  ShieldAlert,
} from "lucide-react";

import Button from "@/components/ui/Button";
import { useNotes } from "@/context/NotesContext";

// Short, consistent date for shared notes.
function formatDate(dateValue) {
  return new Date(dateValue).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function SharedNotesPage({ direction }) {
  const { notes, shares } = useNotes();
  const [search, setSearch] = useState("");
  const [viewShare, setViewShare] = useState(null);

  const isSent = direction === "sent";
  const searchTerm = search.trim().toLowerCase();

  // Attach the current note details to each simulated share.
  const pageShares = shares
    .filter((share) => share.direction === direction)
    .map((share) => ({
      ...share,
      note: notes.find((note) => note.id === share.noteId),
    }))
    .filter((share) => share.note)
    .sort((a, b) => new Date(b.sharedAt) - new Date(a.sharedAt));

  const visibleShares = pageShares.filter((share) => {
    const contactEmail = isSent
      ? share.recipientEmail
      : share.senderEmail;

    return (
      share.note.title.toLowerCase().includes(searchTerm) ||
      share.note.content.toLowerCase().includes(searchTerm) ||
      contactEmail.toLowerCase().includes(searchTerm)
    );
  });

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {isSent ? "Sent Notes" : "Received Notes"}
        </h1>
        <Chip size="sm" color="accent" variant="soft">
          Demo data
        </Chip>
      </div>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted">
        {isSent
          ? "Notes you shared with others in this demo workspace."
          : "Notes other people shared with you in this demo workspace."}
      </p>

      <Alert status="warning" className="mt-4 rounded-xl">
        <Alert.Indicator>
          <ShieldAlert size={16} aria-hidden="true" />
        </Alert.Indicator>
        <Alert.Content>
          <Alert.Title>Simulated sharing · Pending encryption</Alert.Title>
          <Alert.Description>
            No emails are sent and notes are not encrypted yet. Encryption will
            be added in a later phase.
          </Alert.Description>
        </Alert.Content>
      </Alert>

      {pageShares.length > 0 ? (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchField
            value={search}
            onChange={setSearch}
            aria-label={`Search ${isSent ? "sent" : "received"} notes`}
            className="w-full sm:max-w-sm"
          >
            <SearchField.Group className="w-full">
              <SearchField.SearchIcon />
              <SearchField.Input
                placeholder={`Search ${isSent ? "sent" : "received"} notes...`}
              />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          <p className="text-sm text-muted">
            {visibleShares.length} of {pageShares.length} notes
          </p>
        </div>
      ) : null}

      {pageShares.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-brand-border bg-brand-soft text-brand">
            {isSent ? (
              <Send size={22} aria-hidden="true" />
            ) : (
              <Inbox size={22} aria-hidden="true" />
            )}
          </span>
          <h2 className="mt-4 text-lg font-semibold text-foreground">
            {isSent ? "No sent notes yet" : "Nothing received yet"}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted">
            {isSent
              ? "Use the Share action on a note in My Notes to simulate sharing it."
              : "Notes other people share with you will appear here."}
          </p>
          {isSent ? (
            <Button className="mt-5" href="/dashboard/notes">
              <Send size={16} aria-hidden="true" />
              Go to My Notes
            </Button>
          ) : null}
        </div>
      ) : visibleShares.length === 0 ? (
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
          {visibleShares.map((share) => (
            <Card key={share.id} className="rounded-xl">
              <Card.Header>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Card.Title className="text-lg">
                      {share.note.title}
                    </Card.Title>
                    <Card.Description>
                      {isSent ? "To" : "From"}{" "}
                      {isSent ? share.recipientEmail : share.senderEmail}
                    </Card.Description>
                  </div>
                  <Chip size="sm" color="warning" variant="soft">
                    {share.status}
                  </Chip>
                </div>
              </Card.Header>

              <Card.Content>
                <p className="line-clamp-4 whitespace-pre-line text-sm leading-6 text-muted">
                  {share.note.content}
                </p>
              </Card.Content>

              <Card.Footer className="flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <span className="text-xs text-muted">
                  Shared {formatDate(share.sharedAt)}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setViewShare(share)}
                >
                  <Eye size={15} aria-hidden="true" />
                  View
                </Button>
              </Card.Footer>
            </Card>
          ))}
        </div>
      )}

      {viewShare ? (
        <Modal.Root
          isOpen
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setViewShare(null);
            }
          }}
        >
          <Modal.Backdrop>
            <Modal.Container size="md">
              <Modal.Dialog>
                <Modal.CloseTrigger />
                <Modal.Header>
                  <Modal.Heading className="text-lg font-semibold">
                    {viewShare.note.title}
                  </Modal.Heading>
                  <p className="text-sm text-muted">
                    Shared {formatDate(viewShare.sharedAt)}
                  </p>
                </Modal.Header>

                <Modal.Body className="space-y-4">
                  <dl className="grid gap-2 rounded-xl border border-border bg-surface p-4 text-sm">
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">
                        {isSent ? "Recipient" : "Sender"}
                      </dt>
                      <dd className="font-medium text-foreground">
                        {isSent
                          ? viewShare.recipientEmail
                          : viewShare.senderEmail}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">Status</dt>
                      <dd>
                        <Chip size="sm" color="warning" variant="soft">
                          {viewShare.status}
                        </Chip>
                      </dd>
                    </div>
                  </dl>

                  <p className="whitespace-pre-wrap text-sm leading-7 text-foreground">
                    {viewShare.note.content}
                  </p>

                  <Alert status="warning" className="rounded-xl">
                    <Alert.Indicator>
                      <ShieldAlert size={16} aria-hidden="true" />
                    </Alert.Indicator>
                    <Alert.Content>
                      <Alert.Title>Simulated sharing</Alert.Title>
                      <Alert.Description>
                        This note was not actually sent or encrypted.
                      </Alert.Description>
                    </Alert.Content>
                  </Alert>
                </Modal.Body>

                <Modal.Footer>
                  <Button onClick={() => setViewShare(null)}>Close</Button>
                </Modal.Footer>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal.Root>
      ) : null}
    </section>
  );
}
