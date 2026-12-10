// Input: reusable labelled input with hint, error message and optional trailing control.
import { AlertCircle } from "lucide-react";

import { cn } from "@/utils/cn";

export default function Input({
  id,
  label,
  error,
  hint,
  endAdornment,
  className,
  ...props
}) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy =
    [error ? errorId : null, hint ? hintId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-foreground"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-11 w-full rounded-lg border border-border bg-white px-3.5 text-base text-foreground transition-colors placeholder:text-muted/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:bg-surface disabled:opacity-70",
            error &&
              "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20",
            endAdornment && "pr-12",
            className,
          )}
          {...props}
        />

        {endAdornment ? (
          <span className="absolute inset-y-0 right-1 flex items-center">
            {endAdornment}
          </span>
        ) : null}
      </div>

      {hint && !error ? (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1.5 text-sm font-medium text-rose-700"
        >
          <AlertCircle
            size={15}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          {error}
        </p>
      ) : null}
    </div>
  );
}
