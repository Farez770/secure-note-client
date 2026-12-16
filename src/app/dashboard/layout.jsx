// Dashboard layout: protected workspace, sidebar, header and security monitor.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar, Button, Chip, Disclosure } from "@heroui/react";
import {
  Activity,
  FileText,
  FlaskConical,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Send,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";

import Logo from "@/components/layout/Logo";
import { getInitials, useAuth } from "@/context/AuthContext";
import {
  getOperationLabel,
  useSecurity,
} from "@/context/SecurityContext";
import { cn } from "@/utils/cn";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Notes", href: "/dashboard/notes", icon: FileText },
  { label: "Sent Notes", href: "/dashboard/sent", icon: Send },
  { label: "Received Notes", href: "/dashboard/received", icon: Inbox },
  { label: "Security Lab", href: "/dashboard/security-lab", icon: FlaskConical },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

// Short labels for the sidebar security summary.
function getAlgorithmLabel(algorithm) {
  return algorithm === "bcrypt" ? "Hashing" : algorithm || "—";
}

function getStatusLabel(status) {
  if (!status) {
    return "—";
  }

  return status.charAt(0).toUpperCase() + status.slice(1);
}

// Compact UTC time for the sidebar.
function formatMonitorTime(timestamp) {
  if (!timestamp) {
    return "—";
  }

  return new Date(timestamp).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, authWarning, logout } = useAuth();
  const {
    activities,
    isLoadingActivities,
    activitiesError,
    refreshActivities,
  } = useSecurity();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // Send visitors to the login page when there is no active session.
  // Skip this during logout so we can send the user to the home page instead.
  useEffect(() => {
    if (!isLoading && !user && !isLoggingOut) {
      router.replace("/login");
    }
  }, [isLoading, user, isLoggingOut, router]);

  const latestActivity = activities[0];

  const monitorItems = [
    { label: "Recent (max 100)", value: activities.length },
    {
      label: "Latest",
      value: latestActivity
        ? getOperationLabel(latestActivity.operation)
        : "None",
    },
    {
      label: "Algorithm",
      value: latestActivity
        ? getAlgorithmLabel(latestActivity.algorithm)
        : "—",
    },
    {
      label: "When",
      value: latestActivity
        ? formatMonitorTime(latestActivity.createdAt)
        : "—",
    },
    {
      label: "Status",
      value: latestActivity ? getStatusLabel(latestActivity.status) : "—",
    },
  ];

  const closeMenu = () => setIsMenuOpen(false);

  // The CSRF token is required, so a failed logout stays on this page.
  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError("");

    const result = await logout();

    if (result.ok) {
      router.replace("/");
    } else {
      setIsLoggingOut(false);
      setLogoutError(result.error);
    }
  }

  // Wait for /me before showing private pages.
  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="flex items-center gap-2 text-sm font-medium text-muted">
          <Loader2 size={18} className="animate-spin text-brand" aria-hidden="true" />
          {isLoading ? "Checking your session..." : "Redirecting to login..."}
        </div>
      </div>
    );
  }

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

          {/* Collapsible live security summary. */}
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
                  {isLoadingActivities ? "Loading..." : "Account activity"}
                </Chip>

                {isLoadingActivities ? (
                  <p className="flex items-center gap-2 text-xs text-muted">
                    <Loader2
                      size={13}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    Loading security activity...
                  </p>
                ) : activitiesError ? (
                  <p role="alert" className="text-xs leading-5 text-red-600">
                    Activity unavailable. Open the full history to retry.
                  </p>
                ) : activities.length === 0 ? (
                  <p className="text-xs leading-5 text-muted">
                    No security activity yet.
                  </p>
                ) : (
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
                )}

                <Link
                  href="/dashboard#security-activity"
                  onClick={() => {
                    // Opening the full history loads the latest activities.
                    refreshActivities();
                    closeMenu();
                  }}
                  className="inline-flex text-sm font-medium text-brand transition-colors hover:text-brand-strong hover:underline"
                >
                  View full history
                </Link>
              </Disclosure.Body>
            </Disclosure.Content>
          </Disclosure>
        </div>

        <div className="shrink-0 border-t border-border p-4">
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-base font-medium text-muted transition-colors hover:bg-surface hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoggingOut ? (
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
            ) : (
              <LogOut size={18} aria-hidden="true" />
            )}
            {isLoggingOut ? "Logging out..." : "Logout"}
          </button>

          {logoutError ? (
            <p role="alert" className="mt-2 text-xs leading-5 text-red-600">
              {logoutError}
            </p>
          ) : null}
        </div>
      </aside>

      <div className="lg:pl-72">
        {/* Top header with the signed-in user. */}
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
              Educational workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="max-w-48 truncate text-sm font-semibold text-foreground">
                {user.name}
              </p>
              <p className="max-w-48 truncate text-xs text-muted">
                {user.email}
              </p>
            </div>
            <Avatar size="sm" color="accent" variant="soft">
              <Avatar.Fallback>{getInitials(user.name)}</Avatar.Fallback>
            </Avatar>
          </div>
        </header>

        {/* Shown only when the backend is missing a required response field. */}
        {authWarning ? (
          <div
            role="alert"
            className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm leading-6 text-amber-800 sm:px-6"
          >
            {authWarning}
          </div>
        ) : null}

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
