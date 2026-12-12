// Security Lab page: UI-only demos for hashing, RSA and Diffie-Hellman.
import { Button, Card, Chip, Tabs } from "@heroui/react";
import {
  ArrowLeftRight,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

import Input from "@/components/ui/Input";

export const metadata = { title: "Security Lab" };

// Small label used to mark sample inputs.
function DemoBadge() {
  return (
    <Chip size="sm" color="accent" variant="soft">
      Demo values
    </Chip>
  );
}

// Small label used to mark actions that are not connected yet.
function NotBuiltBadge() {
  return (
    <Chip size="sm" color="warning" variant="soft">
      Not implemented
    </Chip>
  );
}

// Shared style for result placeholders.
const resultBox =
  "rounded-lg border border-border bg-surface p-4 font-mono text-sm text-muted";

// Short explanation card shared by the panels.
function Explanation({ title, children }) {
  return (
    <div className="rounded-lg border border-brand-border bg-brand-soft p-4 text-sm leading-6 text-brand-strong">
      <p className="font-semibold">{title}</p>
      <p className="mt-1">{children}</p>
    </div>
  );
}

export default function SecurityLabPage() {
  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Security Lab
        </h1>
        <Chip size="sm" color="accent" variant="soft">
          UI demo
        </Chip>
      </div>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted">
        See how SecureNote will use hashing, RSA and Diffie-Hellman. These
        panels are UI only, so no real cryptographic results are generated.
      </p>

      <Tabs className="mt-6" defaultSelectedKey="hashing">
        <Tabs.ListContainer>
          <Tabs.List aria-label="Security Lab algorithms">
            <Tabs.Tab id="hashing">
              Hashing
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="rsa">
              RSA
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="dh">
              Diffie-Hellman
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>

        {/* 1. Hashing */}
        <Tabs.Panel id="hashing" className="pt-4">
          <Card className="rounded-xl">
            <Card.Header>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                    <Fingerprint size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <Card.Title>Password hashing</Card.Title>
                    <Card.Description>
                      Turn a password into a one-way hash for safe storage.
                    </Card.Description>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <DemoBadge />
                  <NotBuiltBadge />
                </div>
              </div>
            </Card.Header>

            <Card.Content className="space-y-4">
              <Input
                id="hash-password"
                label="Sample password"
                type="password"
                placeholder="Enter a sample password"
                defaultValue="demo-password"
                disabled
              />

              <div className="flex flex-wrap gap-2">
                <Button isDisabled>
                  <Fingerprint size={16} aria-hidden="true" />
                  Generate hash
                </Button>
                <Button variant="secondary" isDisabled>
                  <ShieldCheck size={16} aria-hidden="true" />
                  Verify password
                </Button>
              </div>

              <div>
                <p className="text-sm font-medium text-foreground">Result</p>
                <div className={`${resultBox} mt-1`}>
                  Hash output will appear here.
                </div>
              </div>

              <Explanation title="How it works">
                Hashing is one-way: the same password always gives the same
                hash, but the hash cannot be turned back into the password.
                SecureNote will use hashing for password security only.
              </Explanation>
            </Card.Content>
          </Card>
        </Tabs.Panel>

        {/* 2. RSA */}
        <Tabs.Panel id="rsa" className="pt-4">
          <Card className="rounded-xl">
            <Card.Header>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                    <KeyRound size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <Card.Title>RSA note encryption</Card.Title>
                    <Card.Description>
                      Encrypt a note with the public key and decrypt it with
                      the private key.
                    </Card.Description>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <DemoBadge />
                  <NotBuiltBadge />
                </div>
              </div>
            </Card.Header>

            <Card.Content className="space-y-4">
              <div>
                <Button isDisabled>
                  <KeyRound size={16} aria-hidden="true" />
                  Generate key pair
                </Button>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Public key
                  </p>
                  <div className={`${resultBox} mt-1 break-all`}>—</div>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Private key
                  </p>
                  <div className={`${resultBox} mt-1`}>
                    Hidden — never displayed.
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="rsa-message"
                  className="block text-sm font-medium text-foreground"
                >
                  Message
                </label>
                <textarea
                  id="rsa-message"
                  rows={3}
                  disabled
                  placeholder="Type a demo message"
                  defaultValue="Hello from the SecureNote demo."
                  className="mt-1 w-full rounded-lg border border-border bg-white p-3 text-base text-foreground placeholder:text-muted/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:bg-surface disabled:opacity-70"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button isDisabled>
                  <LockKeyhole size={16} aria-hidden="true" />
                  Encrypt
                </Button>
                <Button variant="secondary" isDisabled>
                  <KeyRound size={16} aria-hidden="true" />
                  Decrypt
                </Button>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Ciphertext
                  </p>
                  <div className={`${resultBox} mt-1 break-all`}>—</div>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Decrypted message
                  </p>
                  <div className={`${resultBox} mt-1`}>—</div>
                </div>
              </div>

              <Explanation title="How it works">
                RSA uses a public key to encrypt and a private key to decrypt.
                Keep the private key on your device and never share it.
              </Explanation>
            </Card.Content>
          </Card>
        </Tabs.Panel>

        {/* 3. Diffie-Hellman */}
        <Tabs.Panel id="dh" className="pt-4">
          <Card className="rounded-xl">
            <Card.Header>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                    <ArrowLeftRight size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <Card.Title>Diffie-Hellman key exchange</Card.Title>
                    <Card.Description>
                      Agree on a shared secret without sending it over the
                      network.
                    </Card.Description>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <DemoBadge />
                  <NotBuiltBadge />
                </div>
              </div>
            </Card.Header>

            <Card.Content className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Input
                  id="dh-prime"
                  label="Prime (p)"
                  type="number"
                  defaultValue="23"
                />
                <Input
                  id="dh-generator"
                  label="Generator (g)"
                  type="number"
                  defaultValue="5"
                />
                <Input
                  id="dh-alice"
                  label="Alice private (a)"
                  type="number"
                  defaultValue="6"
                />
                <Input
                  id="dh-bob"
                  label="Bob private (b)"
                  type="number"
                  defaultValue="15"
                />
              </div>

              <div>
                <Button isDisabled>
                  <ArrowLeftRight size={16} aria-hidden="true" />
                  Exchange public keys
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Alice public key (A)
                  </p>
                  <div className={`${resultBox} mt-1`}>—</div>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Bob public key (B)
                  </p>
                  <div className={`${resultBox} mt-1`}>—</div>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Shared secret
                  </p>
                  <div className={`${resultBox} mt-1`}>—</div>
                </div>
              </div>

              <div className="rounded-lg border border-border bg-surface p-4">
                <p className="text-sm font-semibold text-foreground">
                  Step-by-step calculation
                </p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-muted">
                  <li>
                    Alice computes her public value:{" "}
                    <code className="font-mono text-foreground">
                      A = g^a mod p
                    </code>
                  </li>
                  <li>
                    Bob computes his public value:{" "}
                    <code className="font-mono text-foreground">
                      B = g^b mod p
                    </code>
                  </li>
                  <li>Alice and Bob exchange A and B publicly.</li>
                  <li>
                    Both derive the same shared secret:{" "}
                    <code className="font-mono text-foreground">
                      B^a mod p = A^b mod p
                    </code>
                  </li>
                </ol>
              </div>

              <Explanation title="How it works">
                Diffie-Hellman lets two people build the same secret key
                without ever sending the key itself. Only the public values
                are shared.
              </Explanation>
            </Card.Content>
          </Card>
        </Tabs.Panel>
      </Tabs>
    </section>
  );
}
