// Dashboard overview: demo summary cards and quick links.
import Link from "next/link";
import { Card, Chip } from "@heroui/react";
import { FileText, Inbox, Send, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Dashboard",
  description: "Your SecureNote dashboard overview.",
};

const stats = [
  { label: "My notes", value: "12", icon: FileText },
  { label: "Sent notes", value: "4", icon: Send },
  { label: "Received notes", value: "3", icon: Inbox },
];

const quickLinks = [
  { label: "Write a note", href: "/dashboard/notes" },
  { label: "Open Security Lab", href: "/dashboard/security-lab" },
  { label: "Account settings", href: "/dashboard/settings" },
];

export default function DashboardPage() {
  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Dashboard
        </h1>
        <Chip size="sm" color="accent" variant="soft">
          Demo data
        </Chip>
      </div>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted">
        A quick look at your encrypted notes and security status.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="rounded-xl">
            <Card.Header>
              <span className="flex size-10 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                <Icon size={18} aria-hidden="true" />
              </span>
              <Card.Title className="mt-3 text-3xl">{value}</Card.Title>
              <Card.Description>{label}</Card.Description>
            </Card.Header>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="rounded-xl">
          <Card.Header>
            <Card.Title>Recent activity</Card.Title>
            <Card.Description>
              Sample events to show how the dashboard will look.
            </Card.Description>
          </Card.Header>
          <Card.Content>
            <ul className="space-y-3 text-base">
              <li className="flex items-center justify-between gap-3 border-b border-border pb-3">
                <span>Note shared with a teammate</span>
                <span className="text-sm text-muted">Demo · 10 min ago</span>
              </li>
              <li className="flex items-center justify-between gap-3 border-b border-border pb-3">
                <span>Integrity check completed</span>
                <span className="text-sm text-muted">Demo · 1 hour ago</span>
              </li>
              <li className="flex items-center justify-between gap-3">
                <span>New note created</span>
                <span className="text-sm text-muted">Demo · Yesterday</span>
              </li>
            </ul>
          </Card.Content>
        </Card>

        <Card className="rounded-xl">
          <Card.Header>
            <span className="flex size-10 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
              <ShieldCheck size={18} aria-hidden="true" />
            </span>
            <Card.Title className="mt-3">Security status</Card.Title>
            <Card.Description>
              All checks use demo values for now.
            </Card.Description>
          </Card.Header>
          <Card.Content>
            <ul className="space-y-2 text-base">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-medium text-brand transition-colors hover:text-brand-strong hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Card.Content>
        </Card>
      </div>
    </section>
  );
}
