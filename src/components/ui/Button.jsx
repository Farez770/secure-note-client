// Button: reusable button that can render a link or a normal button.
import Link from "next/link";

import { cn } from "@/utils/cn";

const variants = {
  primary: "bg-brand text-white hover:bg-brand-strong",
  secondary: "border border-border bg-white text-foreground hover:bg-surface",
  ghost: "text-muted hover:bg-surface hover:text-foreground",
  light: "bg-white text-foreground hover:bg-surface",
  inverse: "border border-white/20 bg-transparent text-white hover:bg-white/10",
};

const sizes = {
  sm: "h-9 gap-1.5 px-3.5 text-[15px]",
  md: "h-10 gap-2 px-4 text-base",
  lg: "h-11 gap-2 px-5 text-base",
};

export default function Button({
  href,
  variant = "primary",
  size = "md",
  type = "button",
  className,
  children,
  ...props
}) {
  const classes = cn(
    "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
    variants[variant],
    sizes[size],
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
