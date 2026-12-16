// Features: grid of the main educational security features.
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import { features } from "@/lib/content";

export default function Features() {
  return (
    <Section id="features" className="border-b border-border">
      <SectionHeading
        eyebrow="Why SecureNote"
        title="Real cryptography you can inspect"
        description="Each feature demonstrates a real backend operation and states its limits clearly, from password hashing to encrypted sharing."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, description }) => (
          <article
            key={title}
            className="rounded-xl border border-border bg-white p-6 transition-colors hover:border-brand-border"
          >
            <span className="flex size-10 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
              <Icon size={18} aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-lg font-semibold text-foreground">
              {title}
            </h3>
            <p className="mt-2 text-base leading-7 text-muted">{description}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}
