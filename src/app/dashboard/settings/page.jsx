// Settings page: real account profile plus demo key and password information.
"use client";

import {
  Alert,
  Avatar,
  Card,
  Chip,
} from "@heroui/react";
import {
  ArrowLeftRight,
  Fingerprint,
  KeyRound,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import Button from "@/components/ui/Button";
import { getInitials, useAuth } from "@/context/AuthContext";

// Shared card for the RSA and Diffie-Hellman key sections.
function KeySection({ icon: Icon, title, description, preview, note }) {
  return (
    <Card className="rounded-xl">
      <Card.Header>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
              <Icon size={18} aria-hidden="true" />
            </span>
            <div>
              <Card.Title>{title}</Card.Title>
              <Card.Description>{description}</Card.Description>
            </div>
          </div>
          <Chip size="sm" color="warning" variant="soft">
            Not initialized
          </Chip>
        </div>
      </Card.Header>

      <Card.Content className="space-y-4">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3">
          <span className="text-sm text-muted">Key status</span>
          <Chip size="sm" variant="soft">
            Not generated
          </Chip>
        </div>

        <div>
          <p className="text-sm font-medium text-foreground">{preview}</p>
          <div className="mt-2 rounded-xl border border-dashed border-border bg-surface p-4">
            <p className="font-mono text-sm text-muted">
              No public key generated yet.
            </p>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">
            Private keys are never displayed, copied or shared in the UI.
          </p>
        </div>

        <p className="text-sm leading-6 text-muted">{note}</p>
      </Card.Content>

      <Card.Footer className="flex flex-wrap items-center gap-3 border-t border-border pt-3">
        <Button disabled>Generate Keys</Button>
        <span className="text-xs text-muted">
          Not available in this demo. Key generation comes in a later phase.
        </span>
      </Card.Footer>
    </Card>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Settings
        </h1>
        <Chip size="sm" color="accent" variant="soft">
          Account
        </Chip>
      </div>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted">
        Review your account profile and the planned encryption settings. Key
        generation is not connected yet.
      </p>

      <Alert status="warning" className="mt-4 rounded-xl">
        <Alert.Indicator>
          <ShieldCheck size={16} aria-hidden="true" />
        </Alert.Indicator>
        <Alert.Content>
          <Alert.Title>Demo settings</Alert.Title>
          <Alert.Description>
            Key generation is not implemented and password security is
            informational only. Unavailable actions are disabled.
          </Alert.Description>
        </Alert.Content>
      </Alert>

      <div className="mt-6 space-y-4">
        {/* Profile details from the signed-in account. */}
        <Card className="rounded-xl">
          <Card.Header>
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                <UserRound size={18} aria-hidden="true" />
              </span>
              <div>
                <Card.Title>Profile</Card.Title>
                <Card.Description>
                  Your account information.
                </Card.Description>
              </div>
            </div>
          </Card.Header>

          <Card.Content>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar size="lg" color="accent" variant="soft">
                <Avatar.Fallback>{getInitials(user.name)}</Avatar.Fallback>
              </Avatar>

              <dl className="grid flex-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted">Name</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {user.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Email</dt>
                  <dd className="mt-1 break-all font-medium text-foreground">
                    {user.email}
                  </dd>
                </div>
              </dl>
            </div>
          </Card.Content>
        </Card>

        <KeySection
          icon={KeyRound}
          title="RSA keys"
          description="Used to encrypt notes for a recipient."
          preview="Public key preview"
          note="RSA will create a key pair for encrypting notes. Only the public key will be shown here later; the private key stays protected."
        />

        <KeySection
          icon={ArrowLeftRight}
          title="Diffie-Hellman keys"
          description="Used to agree on a temporary session key."
          preview="Public key preview"
          note="Diffie-Hellman will help two people agree on a shared session key. The shared secret itself must never be displayed."
        />

        {/* Password and hashing information only, with no real secrets. */}
        <Card className="rounded-xl">
          <Card.Header>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                  <Fingerprint size={18} aria-hidden="true" />
                </span>
                <div>
                  <Card.Title>Hashing & passwords</Card.Title>
                  <Card.Description>
                    Planned password security information.
                  </Card.Description>
                </div>
              </div>
              <Chip size="sm" color="warning" variant="soft">
                Demo only
              </Chip>
            </div>
          </Card.Header>

          <Card.Content className="space-y-3">
            <dl className="divide-y divide-border rounded-xl border border-border bg-surface text-sm">
              <div className="flex justify-between gap-3 px-4 py-3">
                <dt className="text-muted">Password storage</dt>
                <dd className="font-medium text-foreground">
                  Not stored in this demo
                </dd>
              </div>
              <div className="flex justify-between gap-3 px-4 py-3">
                <dt className="text-muted">Hash algorithm</dt>
                <dd className="font-medium text-foreground">
                  SHA-256 planned
                </dd>
              </div>
              <div className="flex justify-between gap-3 px-4 py-3">
                <dt className="text-muted">Shared secrets</dt>
                <dd className="font-medium text-foreground">Never displayed</dd>
              </div>
            </dl>

            <p className="text-sm leading-6 text-muted">
              Passwords and password hashes are never shown in the interface.
              In a later phase, hashing will protect passwords without
              storing them in plain text.
            </p>
          </Card.Content>
        </Card>
      </div>
    </section>
  );
}
