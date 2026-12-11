// Dashboard overview: demo welcome, statistics, quick actions, recent notes and security status.
import Link from "next/link";
import { Card, Chip, ProgressBar } from "@heroui/react";
import {
  ArrowLeftRight,
  ArrowRight,
  FileText,
  Fingerprint,
  FlaskConical,
  Inbox,
  KeyRound,
  Plus,
  Send,
} from "lucide-react";

import Button from "@/components/ui/Button";

export const metadata = {
  title: "Dashboard",
  description: "Your SecureNote dashboard overview.",
};

// Demo account details shown until authentication is connected.
const demoUser = { name: "Ada Lovelace" };

const stats = [
  { label: "Total Notes", value: "12", icon: FileText },
  { label: "Sent Notes", value: "4", icon: Send },
  { label: "Received Notes", value: "3", icon: Inbox },
];

// Sample notes used to preview the recent notes list.
const recentNotes = [
  {
    title: "Q3 encryption checklist",
    preview:
      "Rotate the RSA keys, verify the SHA-256 digests and review the sharing list before Friday.",
    updated: "2 hours ago",
  },
  {
    title: "Shared session key notes",
    preview:
      "Steps for the ECDH handshake we discussed during the design review.",
    updated: "Yesterday",
  },
  {
    title: "Team security sync",
    preview:
      "Action items from the weekly security meeting, including key backup reminders.",
    updated: "3 days ago",
  },
];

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
    name: "ECDH",
    icon: ArrowLeftRight,
    detail: "Session key agreement configured",
    value: 80,
    status: "Configured",
  },
  {
    name: "Hashing",
    icon: Fingerprint,
    detail: "SHA-256 integrity checks enabled",
    value: 100,
    status: "Ready",
  },
];

export default function DashboardPage() {
  return (
    <section>
      {/* Welcome section with the demo user and quick actions. */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              Welcome back, {demoUser.name}
            </h1>
            <Chip size="sm" color="accent" variant="soft">
              Demo data
            </Chip>
          </div>
          <p className="mt-2 max-w-2xl text-base leading-7 text-muted">
            Here is a quick look at your encrypted notes and security readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="w-full text-sm font-medium text-muted sm:w-auto">
            Quick actions
          </span>
          <Button href="/dashboard/notes" size="sm">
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

      {/* Statistics summary. */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="rounded-xl">
            <Card.Header>
              <span className="flex size-10 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                <Icon size={18} aria-hidden="true" />
              </span>
              <Card.Title className="mt-3 text-3xl">{value}</Card.Title>
              <Card.Description>{label}</Card.Description>
            </Card.Header>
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
                Demo data
              </Chip>
            </div>
          </Card.Header>

          <Card.Content>
            {recentNotes.length === 0 ? (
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
                <Button href="/dashboard/notes" size="sm" className="mt-4">
                  <Plus size={16} aria-hidden="true" />
                  Create Note
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recentNotes.map((note) => (
                  <li
                    key={note.title}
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
                          {note.preview}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-muted">
                        {note.updated}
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

        {/* Security readiness for RSA, ECDH and hashing. */}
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
    </section>
  );
}
