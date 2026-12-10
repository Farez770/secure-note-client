// Logo: clickable brand mark used in the navbar and footer.
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { siteConfig } from "@/lib/site";
import { cn } from "@/utils/cn";

export default function Logo({ className, onClick }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className={cn("inline-flex items-center gap-2.5", className)}
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-foreground text-brand-light">
        <ShieldCheck size={18} strokeWidth={2.25} aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-semibold tracking-tight text-foreground">
          {siteConfig.name}
        </span>
        <span className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
          Encrypted notes
        </span>
      </span>
    </Link>
  );
}
