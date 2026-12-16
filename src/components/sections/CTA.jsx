// CTA: final prompt for visitors to create an account or log in.
import { ArrowRight, ShieldCheck } from "lucide-react";

import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";

export default function CTA() {
  return (
    <Section>
      <div className="rounded-2xl bg-foreground px-6 py-10 text-center sm:px-12 lg:px-16 lg:py-12">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm font-medium text-brand-light">
          <ShieldCheck size={14} aria-hidden="true" />
          Educational security demo
        </span>

        <h2 className="mx-auto mt-5 max-w-2xl text-4xl font-semibold tracking-tight text-balance text-white sm:text-5xl">
          Ready to explore note security?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-8 text-background/70">
          Create an account to try real bcrypt, RSA-encrypted sharing and the
          Security Lab demos. This is an educational app, not end-to-end
          encryption.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href="/signup" size="lg" variant="light">
            Create free account
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
          <Button href="/login" size="lg" variant="inverse">
            Log in
          </Button>
        </div>
      </div>
    </Section>
  );
}
