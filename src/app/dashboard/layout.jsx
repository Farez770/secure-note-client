// Dashboard layout: responsive sidebar, header and collapsible security monitor.
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, Button, Chip, Disclosure } from "@heroui/react";
import {
  Activity,
  FileText,
  FlaskConical,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Send,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";

import Logo from "@/components/layout/Logo";
import { useSecurity } from "@/context/SecurityContext";
import { cn } from "@/utils/cn";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Notes", href: "/dashboard/notes", icon: FileText },
  { label: "Sent Notes", href: "/dashboard/sent", icon: Send },
  { label: "Received Notes", href: "/dashboard/received", icon: Inbox },
  { label: "Security Lab", href: "/dashboard/security-lab", icon: FlaskConical },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const { events } = useSecurity();
  const latestEvent = events[0];

  const monitorItems = [
    { label: "Events", value: events.length },
    { label: "Latest", value: latestEvent ? latestEvent.operation : "None" },
    {
      label: "Algorithm",
      value: latestEvent ? latestEvent.algorithm : "—",
    },
    { label: "Status", value: latestEvent ? latestEvent.status : "—" },
  ];

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Dark overlay behind the sidebar on small screens. */}
      {isMenuOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          onClick={closeMenu}
          className="fixed inset-0 z-40 cursor-default bg-black/40 lg:hidden"
        />
      ) : null}

      {/* Sidebar: slides in on mobile, stays fixed on desktop. */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-white transition-transform duration-200 lg:translate-x-0",
          isMenuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
          <Logo onClick={closeMenu} />
          <Button
            isIconOnly
            variant="ghost"
            aria-label="Close menu"
            className="lg:hidden"
            onPress={closeMenu}
          >
            <X size={20} aria-hidden="true" />
          </Button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-4">
          <nav aria-label="Dashboard navigation" className="space-y-1">
            {navigation.map(({ label, href, icon: Icon }) => {
              const isActive =
                href === "/dashboard"
                  ? pathname === href
                  : pathname.startsWith(href);

              return (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMenu}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-base font-medium transition-colors",
                    isActive
                      ? "bg-brand-soft text-brand-strong"
                      : "text-muted hover:bg-surface hover:text-foreground",
                  )}
                >
                  <Icon size={18} aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Collapsible demo security summary. */}
          <Disclosure className="rounded-xl border border-border bg-surface p-1.5">
            <Disclosure.Heading>
              <Disclosure.Trigger className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-semibold text-foreground">
                <span className="flex items-center gap-2">
                  <Activity size={16} className="text-brand" aria-hidden="true" />
                  Security Monitor
                </span>
                <Disclosure.Indicator className="size-4 text-muted" />
              </Disclosure.Trigger>
            </Disclosure.Heading>
            <Disclosure.Content>
              <Disclosure.Body className="space-y-2 px-2.5 pb-1.5 pt-2">
                <Chip size="sm" color="accent" variant="soft">
                  Demo events
                </Chip>
                <dl className="space-y-1.5 text-sm">
                  {monitorItems.map((item) => (
                    <div key={item.label} className="flex justify-between gap-2">
                      <dt className="text-muted">{item.label}</dt>
                      <dd className="truncate text-right font-medium text-foreground">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <Link
                  href="/dashboard#security-activity"
                  onClick={closeMenu}
                  className="inline-flex text-sm font-medium text-brand transition-colors hover:text-brand-strong hover:underline"
                >
                  View full history
                </Link>
              </Disclosure.Body>
            </Disclosure.Content>
          </Disclosure>
        </div>

        <div className="shrink-0 border-t border-border p-4">
          <Link
            href="/login"
            onClick={closeMenu}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-base font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
          >
            <LogOut size={18} aria-hidden="true" />
            Logout
          </Link>
        </div>
      </aside>

      <div className="lg:pl-72">
        {/* Top header with the demo user menu. */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2">
            <Button
              isIconOnly
              variant="ghost"
              aria-label="Open menu"
              className="lg:hidden"
              onPress={() => setIsMenuOpen(true)}
            >
              <Menu size={20} aria-hidden="true" />
            </Button>
            <span className="flex items-center gap-2 text-sm font-medium text-muted">
              <ShieldCheck size={16} aria-hidden="true" />
              Secure workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-foreground">
                Ada Lovelace
              </p>
              <p className="text-xs text-muted">Demo account</p>
            </div>
            <Avatar size="sm" color="accent" variant="soft">
              <Avatar.Fallback>AL</Avatar.Fallback>
            </Avatar>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
