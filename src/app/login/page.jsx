// Login page: temporary placeholder until authentication is added.
import { ArrowLeft, LockKeyhole } from "lucide-react";

import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";

export const metadata = {
  title: "Log in",
  description: "Log in to your SecureNote account.",
};

export default function LoginPage() {
  return (
    <Container className="flex min-h-[60vh] items-center justify-center py-20 sm:py-24">
      <div className="w-full max-w-md rounded-2xl border-2 border-brand-border bg-white p-8 text-center shadow-sm ring-4 ring-brand-soft/60 sm:p-10">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl border border-brand-border bg-brand-soft text-brand">
          <LockKeyhole size={22} aria-hidden="true" />
        </span>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          Log in to SecureNote
        </h1>
        <p className="mt-3 text-base leading-7 text-muted">
          Secure authentication is coming in the next release. Until then, you
          can explore how SecureNote protects your notes.
        </p>
        <Button href="/" variant="secondary" className="mt-8 w-full sm:w-auto">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to home
        </Button>
      </div>
    </Container>
  );
}
