// Footer: brand summary and helpful site links.
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import Container from "@/components/ui/Container";
import Logo from "@/components/layout/Logo";
import { siteConfig } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <Container className="py-12 lg:py-14">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-base leading-7 text-muted">
              Secure note management and private sharing, built on RSA,
              Diffie–Hellman and SHA-256.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand">
              <ShieldCheck size={14} aria-hidden="true" />
              RSA · Diffie–Hellman · SHA-256
            </p>
          </div>

          {siteConfig.footerGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
                {group.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-base text-muted transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {siteConfig.name}. All rights reserved.</p>
          <p>Private by design, simple by default.</p>
        </div>
      </Container>
    </footer>
  );
}
