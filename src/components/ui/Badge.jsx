// Badge: small label used for eyebrows and status text.
import { cn } from "@/utils/cn";

export default function Badge({ icon: Icon, className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-soft px-3.5 py-1.5 text-sm font-medium text-brand-strong",
        className,
      )}
    >
      {Icon ? <Icon size={13} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}
