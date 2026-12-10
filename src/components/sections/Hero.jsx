// Hero: main intro with two call-to-action buttons and a note preview.
import {
  ArrowRight,
  BadgeCheck,
  Check,
  LockKeyhole,
  ShieldCheck,
  UsersRound,
} from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";

const assurances = [
  "Keys generated on your device",
  "Encrypted before it is stored",
  "Integrity checked with SHA-256",
];

export default function Hero() {
  return (
    <section className="border-b border-border">
      <Container className="grid items-center gap-8 py-10 sm:py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-16">
        <div>
          <Badge icon={ShieldCheck}>End-to-end encrypted notes</Badge>

          <h1 className="mt-5 text-5xl font-semibold tracking-tight text-foreground text-balance sm:text-6xl lg:text-[4rem] lg:leading-[1.04]">
            Private notes,{" "}
            <span className="text-brand">protected by design.</span>
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-8 text-muted sm:text-xl">
            SecureNote combines RSA, Diffie–Hellman and SHA-256 so your notes
            stay private from the moment you write them — and every time you
            share them.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/signup" size="lg">
              Create your account
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
            <Button href="/#how-it-works" size="lg" variant="secondary">
              See how it works
            </Button>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5 text-base text-muted">
            {assurances.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <Check
                  size={15}
                  className="text-brand"
                  aria-hidden="true"
                  strokeWidth={2.5}
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div aria-hidden="true" className="w-full">
          <div className="rounded-xl border border-border bg-surface p-2 shadow-sm">
            <div className="rounded-lg border border-border bg-white">
              <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
                <span className="inline-flex items-center gap-2 text-base font-medium text-foreground">
                  <LockKeyhole
                    size={15}
                    className="text-brand"
                    aria-hidden="true"
                  />
                  Quarterly planning
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-2 py-1 text-[11px] font-medium text-brand">
                  <span className="size-1.5 rounded-full bg-brand" />
                  Encrypted
                </span>
              </div>

              <div className="space-y-2.5 px-4 py-6 font-mono text-xs leading-5 text-muted sm:text-sm">
                <p className="truncate">
                  U2FsdGVkX1+vupppZksvRf5pq5g5XjFRIipRkwB0K1Y=
                </p>
                <p className="truncate">
                  7K9mQ2xLpV8nR4tY6wJ1cF3hD5sA0zB2eG4uN8iM6o=
                </p>
                <p className="truncate">
                  hT3bW5rP9sV1yL7nQ2xJ4cF6mD8kA0zR5eG3uN1iB7o=
                </p>
                <p className="truncate">
                  pM4nQ8vX2sL6tR1yJ5wB9cF3hD7kA0zE4uG8iN2oP6q=
                </p>
                <p className="truncate text-muted">
                  + ciphertext · 1,248 bytes
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm">
                <span className="inline-flex items-center gap-1.5 font-medium text-brand">
                  <BadgeCheck size={14} aria-hidden="true" />
                  SHA-256 verified
                </span>
                <span className="font-mono text-[11px] text-muted">
                  RSA-2048
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-white px-4 py-3 text-sm">
            <span className="inline-flex items-center gap-2 text-muted">
              <UsersRound size={14} aria-hidden="true" />
              Shared with 2 recipients
            </span>
            <span className="font-mono text-[11px] text-muted">
              DH session key
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
}
