// Navbar: sticky header with desktop links and a mobile menu.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import Logo from "@/components/layout/Logo";
import { siteConfig } from "@/lib/site";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import { useScrolled } from "@/hooks/useScrolled";
import { cn } from "@/utils/cn";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled();
  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const onChange = (event) => {
      if (event.matches) {
        setOpen(false);
      }
    };

    desktop.addEventListener("change", onChange);

    return () => desktop.removeEventListener("change", onChange);
  }, []);

  const closeMenu = () => setOpen(false);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b backdrop-blur-md transition-colors",
        scrolled || open
          ? "border-border bg-background/95"
          : "border-transparent bg-background/80",
      )}
    >
      <Container>
        <div className="flex h-16 items-center justify-between gap-6">
          <Logo onClick={closeMenu} />

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {siteConfig.navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-base font-medium text-muted transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Link
              href={siteConfig.authLinks.login}
              className="rounded-lg border border-border px-3 py-1.5 text-base font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
            >
              Log in
            </Link>
            <Button href={siteConfig.authLinks.signup} size="sm">
              Sign up
            </Button>
          </div>

          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand md:hidden"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setOpen((current) => !current)}
          >
            {open ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>

      {open ? (
        <div
          id="mobile-navigation"
          className="absolute inset-x-0 top-full border-b border-border bg-background shadow-sm md:hidden"
        >
          <Container className="py-4">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {siteConfig.navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className="rounded-lg px-3 py-2.5 text-base font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
              <Button
                href={siteConfig.authLinks.login}
                variant="secondary"
                onClick={closeMenu}
                className="w-full"
              >
                Log in
              </Button>
              <Button
                href={siteConfig.authLinks.signup}
                onClick={closeMenu}
                className="w-full"
              >
                Sign up
              </Button>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
