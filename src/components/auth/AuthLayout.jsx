// AuthLayout: shared responsive frame for the login and signup pages.
import { Fingerprint, KeyRound, LockKeyhole, ShieldCheck } from "lucide-react";

import Container from "@/components/ui/Container";

const points = [
  {
    icon: LockKeyhole,
    text: "bcrypt protects account passwords.",
  },
  {
    icon: KeyRound,
    text: "Shared note snapshots use RSA encryption.",
  },
  {
    icon: Fingerprint,
    text: "Diffie–Hellman is a Security Lab demo only.",
  },
];

export default function AuthLayout({ title, description, children }) {
  return (
    <Container className="py-8 sm:py-12 lg:py-14">
      <div className="mx-auto grid w-full max-w-xl overflow-hidden rounded-2xl border-2 border-brand-border bg-white shadow-sm ring-4 ring-brand-soft/50 lg:max-w-5xl lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="hidden flex-col justify-between bg-foreground p-10 text-background lg:flex">
          <div>
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-white/10 text-brand-light">
              <ShieldCheck size={22} aria-hidden="true" />
            </span>
            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-white">
              Learn how note security works.
            </h2>
            <p className="mt-3 text-base leading-7 text-background/70">
              This educational app uses real bcrypt, RSA and Diffie–Hellman
              operations. Personal notes remain plaintext on the server.
            </p>
          </div>

          <ul className="mt-8 space-y-4">
            {points.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="flex gap-3 text-sm leading-6 text-background/80"
              >
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-white/10 text-brand-light">
                  <Icon size={15} aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>

          <p className="mt-10 font-mono text-xs uppercase tracking-[0.18em] text-background/50">
            bcrypt · RSA · DH lab
          </p>
        </aside>

        <section className="p-5 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-md">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-brand">
              <LockKeyhole size={15} aria-hidden="true" />
              SecureNote account
            </span>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 text-base leading-7 text-muted">{description}</p>

            <div className="mt-5">{children}</div>
          </div>
        </section>
      </div>
    </Container>
  );
}
