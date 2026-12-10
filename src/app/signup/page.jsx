// Signup page: temporary placeholder until account creation is added.
import { ArrowLeft, UserRoundPlus } from "lucide-react";

import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";

export const metadata = {
  title: "Create account",
  description: "Create your SecureNote account.",
};

export default function SignUpPage() {
  return (
    <Container className="flex min-h-[60vh] items-center justify-center py-20 sm:py-24">
      <div className="w-full max-w-md rounded-xl border border-border bg-white p-8 text-center shadow-sm ring-4 ring-brand-soft/60 sm:p-10">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl border border-brand-border bg-brand-soft text-brand">
          <UserRoundPlus size={22} aria-hidden="true" />
        </span>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          Create your account
        </h1>
        <p className="mt-3 text-base leading-7 text-muted">
          Account creation and key generation are coming in the next release.
          Until then, you can explore how SecureNote works.
        </p>
        <Button href="/" variant="secondary" className="mt-8 w-full sm:w-auto">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to home
        </Button>
      </div>
    </Container>
  );
}
