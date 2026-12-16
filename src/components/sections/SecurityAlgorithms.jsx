// SecurityAlgorithms: cards explaining bcrypt, RSA and lab-only Diffie-Hellman.
import { Check } from "lucide-react";

import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import { algorithms } from "@/lib/content";

export default function SecurityAlgorithms() {
  return (
    <Section id="security" className="border-b border-border">
      <SectionHeading
        eyebrow="Security algorithms"
        title="Built on proven cryptography"
        description="Three well-understood algorithms cover password protection, shared note snapshot encryption and lab-only key agreement — each with a clear job to do."
      />

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {algorithms.map(
          ({
            name,
            spec,
            icon: Icon,
            role,
            description,
            points,
          }) => (
            <article
              key={name}
              className="flex h-full flex-col rounded-xl border border-border bg-white p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="flex size-10 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="rounded-md border border-border bg-surface px-2 py-1 font-mono text-[11px] text-muted">
                  {spec}
                </span>
              </div>

              <h3 className="mt-5 text-xl font-semibold text-foreground">
                {name}
              </h3>
              <p className="mt-1 text-base font-medium text-brand">{role}</p>
              <p className="mt-3 text-base leading-7 text-muted">{description}</p>

              <ul className="mt-auto space-y-2.5 border-t border-border pt-5">
                {points.map((point) => (
                  <li
                    key={point}
                    className="flex gap-2 text-base leading-7 text-muted"
                  >
                    <Check
                      size={15}
                      className="mt-1 shrink-0 text-brand"
                      aria-hidden="true"
                      strokeWidth={2.5}
                    />
                    {point}
                  </li>
                ))}
              </ul>
            </article>
          ),
        )}
      </div>
    </Section>
  );
}
