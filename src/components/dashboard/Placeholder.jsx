// Placeholder: simple shared layout for dashboard pages that are not built yet.
import { Chip } from "@heroui/react";

export default function Placeholder({ title, description }) {
  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <Chip size="sm" color="accent" variant="soft">
          Demo data
        </Chip>
      </div>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted">
        {description}
      </p>

      <div className="mt-6 rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
        <p className="text-base text-muted">
          This page is a placeholder. Features will be added in a later phase.
        </p>
      </div>
    </section>
  );
}
