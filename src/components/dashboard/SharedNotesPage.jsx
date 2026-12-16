// SharedNotesPage: real sent and received encrypted notes from the API.
"use client";

import { useCallback, useState } from "react";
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
  KeyRound,
  Loader2,
  RefreshCw,
  SearchX,
  Send,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react";

import Button from "@/components/ui/Button";
import DecryptNoteModal from "@/components/dashboard/DecryptNoteModal";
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
  const {
    sentNotes,
    receivedNotes,
    isLoadingSentNotes,
    sentNotesError,
    isLoadingReceivedNotes,
    receivedNotesError,
    reloadSentNotes,
    reloadReceivedNotes,
  } = useNotes();
  const [search, setSearch] = useState("");
  const [viewShare, setViewShare] = useState(null);
  const [decryptTarget, setDecryptTarget] = useState(null);

  const isSent = direction === "sent";
  const searchTerm = search.trim().toLowerCase();

  const closeDecryptModal = useCallback(() => {
    setDecryptTarget(null);
  }, []);

  // Both lists come from the API and are newest first.
  const pageShares = isSent
    ? [...sentNotes].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      )
    : [...receivedNotes].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      );

  const visibleShares = pageShares.filter((share) => {
    const contactName = isSent ? share.recipientName : share.senderName;
    const contactEmail = isSent ? share.recipientEmail : share.senderEmail;

    return (
      (contactName || "").toLowerCase().includes(searchTerm) ||
      (contactEmail || "").toLowerCase().includes(searchTerm) ||
      (share.algorithm || "").toLowerCase().includes(searchTerm)
    );
  });

  const isLoading = isSent ? isLoadingSentNotes : isLoadingReceivedNotes;
  const loadError = isSent ? sentNotesError : receivedNotesError;
  const reload = isSent ? reloadSentNotes : reloadReceivedNotes;

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {isSent ? "Sent Notes" : "Received Notes"}
        </h1>
        <Chip size="sm" color="accent" variant="soft">
          Encrypted
        </Chip>
      </div>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted">
        {isSent
          ? "Notes you shared with others. Each shared note is an encrypted snapshot."
          : "Encrypted notes other people shared with you. Decrypt one with your account private key."}
      </p>

      <Alert status="accent" className="mt-4 rounded-xl">
        <Alert.Indicator>
          <ShieldAlert size={16} aria-hidden="true" />
        </Alert.Indicator>
        <Alert.Content>
          <Alert.Title>Encrypted snapshots</Alert.Title>
          <Alert.Description>
            {isSent
              ? "These records show encrypted ciphertext shared with a recipient. The original note can change later, but this snapshot does not."
              : "Received notes are shown as ciphertext until you decrypt them. Lost account private keys cannot be recovered."}
          </Alert.Description>
        </Alert.Content>
      </Alert>

      {loadError ? (
        <Alert status="danger" className="mt-4 rounded-xl">
          <Alert.Indicator>
            <TriangleAlert size={16} aria-hidden="true" />
          </Alert.Indicator>
          <Alert.Content>
            <Alert.Title>{loadError}</Alert.Title>
          </Alert.Content>
          <Button size="sm" variant="ghost" onClick={reload}>
            Retry
          </Button>
        </Alert>
      ) : null}

      {!isLoading && !loadError ? (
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
                placeholder={
                  isSent
                    ? "Search recipient or algorithm..."
                    : "Search sender or algorithm..."
                }
              />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          <div className="flex items-center gap-3">
            <p className="text-sm text-muted">
              {visibleShares.length} of {pageShares.length} notes
            </p>
            <Button
              size="sm"
              variant="secondary"
              onClick={reload}
              disabled={isLoading}
            >
              <RefreshCw size={15} aria-hidden="true" />
              Refresh
            </Button>
          </div>
        </div>
      ) : null}

      {isLoading ? (
        <div className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-border bg-surface p-10 text-sm font-medium text-muted">
          <Loader2 size={18} className="animate-spin text-brand" aria-hidden="true" />
          Loading {isSent ? "sent" : "received"} notes...
        </div>
      ) : loadError ? null : pageShares.length === 0 ? (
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
              ? "Share a note from My Notes. It will be encrypted for the recipient."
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
                      {isSent ? "Encrypted note snapshot" : "Encrypted note"}
                    </Card.Title>
                    <Card.Description>
                      {isSent
                        ? `To ${share.recipientName || "Unknown"} (${share.recipientEmail || "Unknown"})`
                        : `From ${share.senderName || "Unknown"} (${share.senderEmail || "Unknown"})`}
                    </Card.Description>
                  </div>
                  <Chip size="sm" color="success" variant="soft">
                    Encrypted
                  </Chip>
                </div>
              </Card.Header>

              <Card.Content>
                <div className="space-y-3">
                  <pre className="max-h-24 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-white p-3 font-mono text-xs leading-5 text-muted">
                    {share.encryptedContent}
                  </pre>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">Algorithm</dt>
                      <dd className="font-medium text-foreground">
                        {share.algorithm}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">Status</dt>
                      <dd className="font-medium text-foreground">
                        Encrypted
                      </dd>
                    </div>
                  </dl>
                </div>
              </Card.Content>

              <Card.Footer className="flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <span className="text-xs text-muted">
                  Shared {formatDate(share.createdAt)}
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setViewShare(share)}
                  >
                    <Eye size={15} aria-hidden="true" />
                    View
                  </Button>
                  {!isSent ? (
                    <Button
                      size="sm"
                      onClick={() => setDecryptTarget(share)}
                    >
                      <KeyRound size={15} aria-hidden="true" />
                      Decrypt Note
                    </Button>
                  ) : null}
                </div>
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
                    {isSent ? "Encrypted note snapshot" : "Encrypted note"}
                  </Modal.Heading>
                  <p className="text-sm text-muted">
                    Shared {formatDate(viewShare.createdAt)}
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
                          ? `${viewShare.recipientName || "Unknown"} (${viewShare.recipientEmail || "Unknown"})`
                          : `${viewShare.senderName || "Unknown"} (${viewShare.senderEmail || "Unknown"})`}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">Algorithm</dt>
                      <dd className="font-medium text-foreground">
                        {viewShare.algorithm}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">Status</dt>
                      <dd>
                        <Chip size="sm" color="success" variant="soft">
                          Encrypted
                        </Chip>
                      </dd>
                    </div>
                  </dl>

                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Encrypted ciphertext
                    </p>
                    <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap break-all rounded-xl border border-border bg-white p-4 font-mono text-xs leading-5 text-foreground">
                      {viewShare.encryptedContent}
                    </pre>
                    {isSent ? (
                      <p className="mt-2 text-xs leading-5 text-muted">
                        This ciphertext is for the recipient. The Sent Notes
                        page does not decrypt it.
                      </p>
                    ) : null}
                  </div>

                  {!isSent ? (
                    <Alert status="accent" className="rounded-xl">
                      <Alert.Indicator>
                        <ShieldAlert size={16} aria-hidden="true" />
                      </Alert.Indicator>
                      <Alert.Content>
                        <Alert.Title>Decrypt with your private key</Alert.Title>
                        <Alert.Description>
                          Use the Decrypt Note button and the .pem file
                          downloaded when your account keys were generated.
                        </Alert.Description>
                      </Alert.Content>
                    </Alert>
                  ) : null}
                </Modal.Body>

                <Modal.Footer className="flex-wrap items-center justify-between gap-2">
                  <Button variant="secondary" onClick={() => setViewShare(null)}>
                    Close
                  </Button>
                  {!isSent ? (
                    <Button
                      onClick={() => {
                        setDecryptTarget(viewShare);
                        setViewShare(null);
                      }}
                    >
                      <KeyRound size={16} aria-hidden="true" />
                      Decrypt Note
                    </Button>
                  ) : null}
                </Modal.Footer>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal.Root>
      ) : null}

      {decryptTarget ? (
        <DecryptNoteModal
          sharedNote={decryptTarget}
          onClose={closeDecryptModal}
        />
      ) : null}
    </section>
  );
}
