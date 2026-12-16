// SecurityMonitor: real account activity history with filters and clear action.
"use client";

import { useState } from "react";
import { Card, Chip, Modal } from "@heroui/react";
import {
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  TriangleAlert,
} from "lucide-react";

import Button from "@/components/ui/Button";
import { getOperationLabel, useSecurity } from "@/context/SecurityContext";

const filterOptions = ["All", "Hashing", "RSA", "DH"];

const filterLabels = {
  All: "All algorithms",
  Hashing: "Hashing",
  RSA: "RSA",
  DH: "Diffie-Hellman",
};

// The backend stores bcrypt hashing under the "bcrypt" algorithm name.
function getAlgorithmLabel(algorithm) {
  if (algorithm === "bcrypt") {
    return "Hashing";
  }

  return algorithm || "Unknown";
}

// Filter activities by the algorithm group shown in the UI.
function matchesFilter(activity, filter) {
  if (filter === "All") {
    return true;
  }

  const algorithm = String(activity.algorithm || "").toLowerCase();

  if (filter === "Hashing") {
    return algorithm === "bcrypt" || algorithm.includes("hash");
  }

  if (filter === "RSA") {
    return algorithm.startsWith("rsa");
  }

  if (filter === "DH") {
    return algorithm.includes("diffie") || algorithm === "dh";
  }

  return true;
}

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

// Turn backend status values such as "success" into a short label.
function getStatusLabel(status) {
  if (!status) {
    return "Unknown";
  }

  return status.charAt(0).toUpperCase() + status.slice(1);
}

// Show the measured duration in milliseconds.
function formatDuration(duration) {
  if (typeof duration !== "number") {
    return "—";
  }

  return `${duration} ms`;
}

export default function SecurityMonitor() {
  const {
    activities,
    isLoadingActivities,
    activitiesError,
    isClearing,
    refreshActivities,
    clearActivities,
  } = useSecurity();

  const [filter, setFilter] = useState("All");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [clearModalError, setClearModalError] = useState("");

  const visibleActivities = activities.filter((activity) =>
    matchesFilter(activity, filter),
  );

  function openClearConfirm() {
    setClearModalError("");
    setIsConfirmOpen(true);
  }

  async function handleClearHistory() {
    if (isClearing) {
      return;
    }

    setClearModalError("");

    const result = await clearActivities();

    if (!result.ok) {
      setClearModalError(result.error);
      return;
    }

    setIsConfirmOpen(false);
  }

  return (
    <Card id="security-activity" className="mt-6 scroll-mt-24 rounded-xl">
      <Card.Header>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Card.Title>Security activity</Card.Title>
            <Card.Description>
              Real hashing, RSA and Diffie-Hellman activity from your account.
              No passwords, keys or note content are stored here.
            </Card.Description>
          </div>
          <Chip size="sm" color="accent" variant="soft">
            Account activity
          </Chip>
        </div>
      </Card.Header>

      <Card.Content>
        {/* Filter by algorithm, refresh and clear the activity history. */}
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
                {filterLabels[option]}
              </option>
            ))}
          </select>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={refreshActivities}
              disabled={isLoadingActivities}
            >
              {isLoadingActivities ? (
                <Loader2 size={15} className="animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw size={15} aria-hidden="true" />
              )}
              {isLoadingActivities ? "Refreshing..." : "Refresh"}
            </Button>

            <Button
              size="sm"
              variant="secondary"
              onClick={openClearConfirm}
              disabled={
                isLoadingActivities || isClearing || activities.length === 0
              }
            >
              <Trash2 size={15} aria-hidden="true" />
              Clear history
            </Button>
          </div>
        </div>

        {isLoadingActivities ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface p-8 text-sm text-muted">
            <Loader2 size={18} className="animate-spin text-brand" aria-hidden="true" />
            Loading security activity...
          </div>
        ) : activitiesError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <div className="flex items-center gap-2 font-medium">
              <TriangleAlert size={16} aria-hidden="true" />
              Could not load security activity
            </div>
            <p className="mt-1">{activitiesError}</p>
            <Button
              size="sm"
              variant="secondary"
              className="mt-3"
              onClick={refreshActivities}
            >
              <RefreshCw size={15} aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : visibleActivities.length === 0 ? (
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
              {activities.length === 0
                ? "Hashing, RSA and Diffie-Hellman actions will appear here after you use them."
                : `No ${filterLabels[filter]} activity recorded yet.`}
            </p>
          </div>
        ) : (
          <ol className="divide-y divide-border" aria-live="polite">
            {visibleActivities.map((activity) => (
              <li key={activity.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip size="sm" variant="soft">
                      {getAlgorithmLabel(activity.algorithm)}
                    </Chip>
                    <span className="text-sm font-medium text-foreground">
                      {getOperationLabel(activity.operation)}
                    </span>
                  </div>
                  <Chip
                    size="sm"
                    variant="soft"
                    color={activity.status === "success" ? "success" : "danger"}
                  >
                    {getStatusLabel(activity.status)}
                  </Chip>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {formatTime(activity.createdAt)} ·{" "}
                  {formatDuration(activity.duration)}
                </p>
              </li>
            ))}
          </ol>
        )}

        {!isLoadingActivities && !activitiesError ? (
          <p className="mt-4 text-xs text-muted">
            Showing {visibleActivities.length} of {activities.length} recent
            activities. The API returns the latest 100 records.
          </p>
        ) : null}
      </Card.Content>

      {/* Confirmation before deleting the account's activity history. */}
      {isConfirmOpen ? (
        <Modal.Root
          isOpen
          onOpenChange={(isOpen) => {
            if (!isOpen && !isClearing) {
              setIsConfirmOpen(false);
            }
          }}
        >
          <Modal.Backdrop>
            <Modal.Container size="sm">
              <Modal.Dialog>
                <Modal.CloseTrigger />
                <Modal.Header>
                  <Modal.Heading className="text-lg font-semibold">
                    Clear activity history?
                  </Modal.Heading>
                  <p className="text-sm text-muted">
                    This removes every security activity stored for your
                    account. This action cannot be undone.
                  </p>
                </Modal.Header>

                <Modal.Body className="space-y-3">
                  {clearModalError ? (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                    >
                      {clearModalError}
                    </div>
                  ) : null}

                  <p className="text-sm leading-6 text-muted">
                    New actions such as hashing and RSA key generation will be
                    recorded again after you clear the history.
                  </p>
                </Modal.Body>

                <Modal.Footer>
                  <Button
                    variant="secondary"
                    disabled={isClearing}
                    onClick={() => setIsConfirmOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleClearHistory}
                    disabled={isClearing}
                  >
                    {isClearing ? (
                      <>
                        <Loader2
                          size={16}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                        Clearing...
                      </>
                    ) : (
                      <>
                        <Trash2 size={16} aria-hidden="true" />
                        Clear history
                      </>
                    )}
                  </Button>
                </Modal.Footer>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal.Root>
      ) : null}
    </Card>
  );
}
