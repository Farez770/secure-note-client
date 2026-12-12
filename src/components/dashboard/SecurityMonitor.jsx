// SecurityMonitor: demo activity history with a filter, clear action and empty states.
"use client";

import { useState } from "react";
import { Button, Card, Chip } from "@heroui/react";
import { ShieldCheck, Trash2 } from "lucide-react";

import { useSecurity } from "@/context/SecurityContext";

const filterOptions = ["All", "Hashing", "RSA", "Diffie-Hellman"];

// Fixed UTC format keeps server and browser output the same.
function formatTime(timestamp) {
  const date = new Date(timestamp);
  const day = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const time = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });

  return `${day}, ${time}`;
}

export default function SecurityMonitor() {
  const { events, clearEvents } = useSecurity();
  const [filter, setFilter] = useState("All");

  const visibleEvents =
    filter === "All"
      ? events
      : events.filter((event) => event.algorithm === filter);

  return (
    <Card id="security-activity" className="mt-6 scroll-mt-24 rounded-xl">
      <Card.Header>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Card.Title>Security activity</Card.Title>
            <Card.Description>
              Demo events from hashing, RSA and Diffie-Hellman. No secrets are
              stored.
            </Card.Description>
          </div>
          <Chip size="sm" color="accent" variant="soft">
            Demo events
          </Chip>
        </div>
      </Card.Header>

      <Card.Content>
        {/* Filter by algorithm and clear the demo history. */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <label
            htmlFor="security-filter"
            className="text-sm font-medium text-foreground"
          >
            Filter
          </label>
          <select
            id="security-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="h-9 rounded-lg border border-border bg-white px-2.5 text-sm text-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          >
            {filterOptions.map((option) => (
              <option key={option} value={option}>
                {option === "All" ? "All algorithms" : option}
              </option>
            ))}
          </select>

          <Button
            size="sm"
            variant="secondary"
            isDisabled={events.length === 0}
            onClick={clearEvents}
            className="ml-auto"
          >
            <Trash2 size={15} aria-hidden="true" />
            Clear history
          </Button>
        </div>

        {visibleEvents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center">
            <ShieldCheck
              size={26}
              className="mx-auto text-muted"
              aria-hidden="true"
            />
            <p className="mt-3 font-semibold text-foreground">
              No security activity
            </p>
            <p className="mt-1 text-sm text-muted">
              {events.length === 0
                ? "Cleared for now. New demo events will appear here."
                : `No ${filter} events recorded yet.`}
            </p>
          </div>
        ) : (
          <ol className="divide-y divide-border" aria-live="polite">
            {visibleEvents.map((event) => (
              <li key={event.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip size="sm" variant="soft">
                      {event.algorithm}
                    </Chip>
                    <span className="text-sm font-medium text-foreground">
                      {event.operation}
                    </span>
                  </div>
                  <Chip
                    size="sm"
                    variant="soft"
                    color={event.status === "Success" ? "success" : "danger"}
                  >
                    {event.status}
                  </Chip>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {formatTime(event.timestamp)} · {event.duration} · Demo event
                </p>
              </li>
            ))}
          </ol>
        )}

        <p className="mt-4 text-xs text-muted">
          Showing {visibleEvents.length} of {events.length} demo events.
        </p>
      </Card.Content>
    </Card>
  );
}
