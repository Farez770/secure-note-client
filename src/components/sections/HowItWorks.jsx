// HowItWorks: four simple steps from account setup to secure sharing.
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import { steps } from "@/lib/content";

export default function HowItWorks() {
  return (
    <Section id="how-it-works" className="border-b border-border bg-surface">
      <SectionHeading
        eyebrow="How it works"
        title="From first draft to encrypted share"
        description="Four straightforward steps show how accounts, plaintext notes, RSA-encrypted snapshots and decryption fit together."
      />

      <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ number, icon: Icon, title, description }) => (
          <li
            key={number}
            className="flex flex-col rounded-xl border border-border bg-white p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-sm font-medium text-brand">
                {number}
              </span>
              <span className="flex size-9 items-center justify-center rounded-lg bg-surface text-muted">
                <Icon size={17} aria-hidden="true" />
              </span>
            </div>
            <h3 className="mt-5 text-lg font-semibold text-foreground">
              {title}
            </h3>
            <p className="mt-2 text-base leading-7 text-muted">{description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
