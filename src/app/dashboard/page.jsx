// Dashboard overview: welcome, statistics, quick actions, recent notes and security status.
"use client";

import { useState } from "react";
import Link from "next/link";
import { Alert, Card, Chip, ProgressBar } from "@heroui/react";
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  FileText,
  Fingerprint,
  FlaskConical,
  Inbox,
  KeyRound,
  Loader2,
  Plus,
  Send,
  TriangleAlert,
} from "lucide-react";

import NoteFormModal from "@/components/dashboard/NoteFormModal";
import SecurityMonitor from "@/components/dashboard/SecurityMonitor";
import Button from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { useNotes } from "@/context/NotesContext";

// Demo readiness values for the three core cryptography topics.
const securityChecks = [
  {
    name: "RSA",
    icon: KeyRound,
    detail: "Key pair ready for note encryption",
    value: 100,
    status: "Ready",
  },
  {
    name: "Diffie-Hellman",
    icon: ArrowLeftRight,
    detail: "Session key agreement configured",
    value: 80,
    status: "Configured",
  },
  {
    name: "Hashing",
    icon: Fingerprint,
    detail: "SHA-256 password hashing configured",
    value: 100,
    status: "Ready",
  },
];

// Short, consistent date for the recent notes list.
function formatDate(dateValue) {
  return new Date(dateValue).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function DashboardPage() {
  const { user } = useAuth();
  const {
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
  } = useNotes();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [formError, setFormError] = useState("");

  const myNotes = notes;
  const sentCount = sentNotes.length;
  const receivedCount = shares.filter(
    (share) => share.direction === "received",
  ).length;

  const stats = [
    {
      label: "Total Notes",
      value: notes.length,
      icon: FileText,
      note: "From your account",
    },
    {
      label: "Sent Notes",
      value: sentCount,
      icon: Send,
      note: "Encrypted snapshots",
    },
    {
      label: "Received Notes",
      value: receivedCount,
      icon: Inbox,
      note: "Demo data",
    },
  ];

  const recentNotes = [...myNotes]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 3);

  async function handleCreateNote(values) {
    setFormError("");

    const result = await createNote(values);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    setIsCreateOpen(false);
    setFeedback("Note created and added to My Notes.");
  }

  return (
    <section>
      {/* Welcome section with the signed-in user and quick actions. */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              Welcome back, {user.name}
            </h1>
            <Chip size="sm" color="accent" variant="soft">
              Signed in
            </Chip>
          </div>
          <p className="mt-2 max-w-2xl text-base leading-7 text-muted">
            Here is a quick look at your notes and security readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="w-full text-sm font-medium text-muted sm:w-auto">
            Quick actions
          </span>
          <Button size="sm" onClick={() => setIsCreateOpen(true)}>
            <Plus size={16} aria-hidden="true" />
            Create Note
          </Button>
          <Button href="/dashboard/notes" size="sm" variant="secondary">
            <FileText size={16} aria-hidden="true" />
            My Notes
          </Button>
          <Button
            href="/dashboard/security-lab"
            size="sm"
            variant="secondary"
          >
            <FlaskConical size={16} aria-hidden="true" />
            Security Lab
          </Button>
        </div>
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

      {sentNotesError ? (
        <Alert status="danger" className="mt-4 rounded-xl">
          <Alert.Indicator>
            <TriangleAlert size={16} aria-hidden="true" />
          </Alert.Indicator>
          <Alert.Content>
            <Alert.Title>{sentNotesError}</Alert.Title>
          </Alert.Content>
          <Button size="sm" variant="ghost" onClick={reloadSentNotes}>
            Retry
          </Button>
        </Alert>
      ) : null}

      {/* Statistics summary. */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, note }) => (
          <Card key={label} className="rounded-xl">
            <Card.Header>
              <span className="flex size-10 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                <Icon size={18} aria-hidden="true" />
              </span>
              <Card.Title className="mt-3 text-3xl">
                {label === "Sent Notes" && isLoadingSentNotes ? "..." : value}
              </Card.Title>
              <Card.Description>{label}</Card.Description>
            </Card.Header>
            <Card.Content>
              <p className="text-xs text-muted">{note}</p>
            </Card.Content>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* Recent notes list with title, preview and updated date. */}
        <Card className="rounded-xl">
          <Card.Header>
            <div className="flex items-start justify-between gap-3">
              <div>
                <Card.Title>Recent notes</Card.Title>
                <Card.Description>
                  Your most recently updated notes.
                </Card.Description>
              </div>
              <Chip size="sm" color="accent" variant="soft">
                Your notes
              </Chip>
            </div>
          </Card.Header>

          <Card.Content>
            {isLoadingNotes ? (
              <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-white p-8 text-sm text-muted">
                <Loader2
                  size={18}
                  className="animate-spin text-brand"
                  aria-hidden="true"
                />
                Loading your notes...
              </div>
            ) : notesError ? (
              <p className="rounded-xl border border-border bg-white p-8 text-center text-sm text-muted">
                Notes could not be loaded. Use Retry above.
              </p>
            ) : recentNotes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-white p-8 text-center">
                <FileText
                  size={24}
                  className="mx-auto text-muted"
                  aria-hidden="true"
                />
                <p className="mt-3 font-semibold text-foreground">
                  No notes yet
                </p>
                <p className="mt-1 text-sm text-muted">
                  Create your first note to see it here.
                </p>
                <Button
                  size="sm"
                  className="mt-4"
                  onClick={() => setIsCreateOpen(true)}
                >
                  <Plus size={16} aria-hidden="true" />
                  Create Note
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recentNotes.map((note) => (
                  <li
                    key={note.id}
                    className="py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <Link
                          href="/dashboard/notes"
                          className="font-semibold text-foreground transition-colors hover:text-brand"
                        >
                          {note.title}
                        </Link>
                        <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted">
                          {note.content}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-muted">
                        {formatDate(note.updatedAt)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card.Content>

          <Card.Footer>
            <Link
              href="/dashboard/notes"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand transition-colors hover:text-brand-strong hover:underline"
            >
              View all notes
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </Card.Footer>
        </Card>

        {/* Security readiness for RSA, Diffie-Hellman and hashing. */}
        <Card className="rounded-xl">
          <Card.Header>
            <div className="flex items-start justify-between gap-3">
              <div>
                <Card.Title>Security overview</Card.Title>
                <Card.Description>
                  Readiness of the core cryptography topics.
                </Card.Description>
              </div>
              <Chip size="sm" color="accent" variant="soft">
                Demo data
              </Chip>
            </div>
          </Card.Header>

          <Card.Content className="space-y-5">
            {securityChecks.map(
              ({ name, icon: Icon, detail, value, status }) => (
                <div key={name}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <Icon
                        size={15}
                        className="text-brand"
                        aria-hidden="true"
                      />
                      {name}
                    </span>
                    <Chip
                      size="sm"
                      color={value === 100 ? "success" : "accent"}
                      variant="soft"
                    >
                      {status}
                    </Chip>
                  </div>
                  <ProgressBar
                    value={value}
                    size="sm"
                    className="mt-2"
                    aria-label={`${name} readiness`}
                  >
                    <ProgressBar.Track>
                      <ProgressBar.Fill />
                    </ProgressBar.Track>
                  </ProgressBar>
                  <p className="mt-1 text-xs text-muted">{detail}</p>
                </div>
              ),
            )}
          </Card.Content>

          <Card.Footer>
            <Link
              href="/dashboard/security-lab"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand transition-colors hover:text-brand-strong hover:underline"
            >
              Open Security Lab
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </Card.Footer>
        </Card>
      </div>

      {/* Full demo activity history for hashing, RSA and Diffie-Hellman. */}
      <SecurityMonitor />

      {isCreateOpen ? (
        <NoteFormModal
          mode="create"
          error={formError}
          onClose={() => {
            setIsCreateOpen(false);
            setFormError("");
          }}
          onSave={handleCreateNote}
        />
      ) : null}
    </section>
  );
}
