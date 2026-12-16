// Settings page: real account profile and RSA key management.
"use client";

import { useEffect, useState } from "react";
<<<<<<< HEAD
import { Alert, Avatar, Card, Chip, Modal } from "@heroui/react";
=======
import Link from "next/link";
import {
  Alert,
  Avatar,
  Card,
  Chip,
  Modal,
} from "@heroui/react";
>>>>>>> 1ef11d81faa280dc8cc99350f4551e552df8b2fd
import {
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  Fingerprint,
  KeyRound,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import Button from "@/components/ui/Button";
import {
  apiRequest,
  getErrorMessage,
  getInitials,
  useAuth,
} from "@/context/AuthContext";
import { useSecurity } from "@/context/SecurityContext";

export default function SettingsPage() {
  const { user, getCsrfToken: readCsrfToken, expireSession } = useAuth();
  const { refreshActivities } = useSecurity();

  const [keyInfo, setKeyInfo] = useState(null);
  const [isKeyLoading, setIsKeyLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [privateKeyState, setPrivateKeyState] = useState({
    ownerId: "",
    value: "",
  });
  const [keyError, setKeyError] = useState("");
  const [keyNotice, setKeyNotice] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Load the user's public key when the page opens or the account changes.
  useEffect(() => {
    let isActive = true;

    async function loadPublicKey() {
      setIsKeyLoading(true);
      setKeyError("");

      try {
        const { response, data } = await apiRequest("/api/rsa/public-key");

        if (!isActive) {
          return;
        }

        if (response.ok) {
          setKeyInfo({
            hasKey: data.hasKey,
            publicKey: data.publicKey,
            keyCreatedAt: data.keyCreatedAt,
          });
        } else if (response.status === 404) {
          // 404 simply means this account has no RSA key yet.
          setKeyInfo({ hasKey: false, publicKey: "", keyCreatedAt: null });
        } else if (response.status === 401) {
          expireSession();
        } else {
          setKeyError(getErrorMessage(data, "Could not load your RSA key."));
        }
      } catch {
        if (isActive) {
          setKeyError(
            "Cannot reach the server. Please check that the API is running.",
          );
        }
      } finally {
        if (isActive) {
          setIsKeyLoading(false);
        }
      }
    }

    loadPublicKey();

    return () => {
      isActive = false;
    };
  }, [user, reloadKey, expireSession]);

  // Save the private key text as a .pem file without showing it on the page.
  function downloadPrivateKey(keyText) {
    const blob = new Blob([keyText], { type: "application/x-pem-file" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "securenote-rsa-private-key.pem";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setKeyNotice(
      "Private key downloaded. Keep the .pem file safe and never share it.",
    );
  }

  async function copyPublicKey() {
    try {
      await navigator.clipboard.writeText(keyInfo.publicKey);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      setKeyError(
        "Could not copy the public key. Please select and copy it manually.",
      );
    }
  }

  async function handleGenerateKeys() {
    setIsConfirmOpen(false);

    // The API requires the token that was restored with the session.
    const csrfToken = readCsrfToken();

    if (!csrfToken) {
      setKeyError(
        "Your security token is missing. Please refresh the page and try again.",
      );
      return;
    }

    setIsGenerating(true);
    setKeyError("");
    setKeyNotice("");

    try {
      const { response, data } = await apiRequest("/api/rsa/generate-keys", {
        method: "POST",
        headers: { "X-CSRF-Token": csrfToken },
      });

      if (response.status === 401) {
        expireSession();
        return;
      }

      if (response.status === 409) {
        // Another tab or request already created a key, so reload the existing one.
        setKeyNotice(
          getErrorMessage(
            data,
            "An RSA key pair already exists for this account.",
          ),
        );
        setReloadKey((value) => value + 1);
        return;
      }

      if (!response.ok) {
        setKeyError(getErrorMessage(data, "Could not generate RSA keys."));
        // A failed key generation may also be recorded by the API.
        refreshActivities();
        return;
      }

      setKeyInfo({
        hasKey: true,
        publicKey: data.publicKey,
        keyCreatedAt: data.keyCreatedAt,
      });
      setPrivateKeyState({ ownerId: user.id, value: data.privateKey });
      downloadPrivateKey(data.privateKey);
      // Key generation records a new RSA activity.
      refreshActivities();
    } catch {
      setKeyError(
        "Cannot reach the server. Please check that the API is running.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  const hasKey = Boolean(keyInfo && keyInfo.hasKey);

  // A private key from another account is never used or shown.
  // Closing the page or logging out also removes it from memory.
  const privateKey =
    privateKeyState.ownerId === user.id ? privateKeyState.value : "";

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Settings
        </h1>
        <Chip size="sm" color="accent" variant="soft">
          Account
        </Chip>
      </div>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted">
        Review your account profile and manage the RSA keys used to encrypt
        notes.
      </p>

      <Alert status="accent" className="mt-4 rounded-xl">
        <Alert.Indicator>
          <ShieldCheck size={16} aria-hidden="true" />
        </Alert.Indicator>
        <Alert.Content>
          <Alert.Title>Account security</Alert.Title>
          <Alert.Description>
            Manage your account RSA key here. bcrypt password hashing and
            Diffie-Hellman demonstrations are available in the Security Lab.
          </Alert.Description>
        </Alert.Content>
      </Alert>

      <div className="mt-6 space-y-4">
        {/* Profile details from the signed-in account. */}
        <Card className="rounded-xl">
          <Card.Header>
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                <UserRound size={18} aria-hidden="true" />
              </span>
              <div>
                <Card.Title>Profile</Card.Title>
                <Card.Description>Your account information.</Card.Description>
              </div>
            </div>
          </Card.Header>

          <Card.Content>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar size="lg" color="accent" variant="soft">
                <Avatar.Fallback>{getInitials(user.name)}</Avatar.Fallback>
              </Avatar>

              <dl className="grid flex-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted">Name</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {user.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Email</dt>
                  <dd className="mt-1 break-all font-medium text-foreground">
                    {user.email}
                  </dd>
                </div>
              </dl>
            </div>
          </Card.Content>
        </Card>

        {/* RSA key management with the real API. */}
        <Card className="rounded-xl">
          <Card.Header>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                  <KeyRound size={18} aria-hidden="true" />
                </span>
                <div>
                  <Card.Title>RSA keys</Card.Title>
                  <Card.Description>
                    Used to encrypt notes for a recipient.
                  </Card.Description>
                </div>
              </div>
              <Chip
                size="sm"
                color={hasKey ? "success" : "warning"}
                variant="soft"
              >
                {isKeyLoading
                  ? "Checking..."
                  : hasKey
                    ? "Generated"
                    : "Not generated"}
              </Chip>
            </div>
          </Card.Header>

          <Card.Content className="space-y-4">
            {keyError ? (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                <p>{keyError}</p>
                {!keyInfo && !isKeyLoading ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    className="mt-2"
                    onClick={() => setReloadKey((value) => value + 1)}
                  >
                    Try again
                  </Button>
                ) : null}
              </div>
            ) : null}

            {keyNotice ? (
              <p
                role="status"
                className="rounded-lg border border-brand-border bg-brand-soft px-3 py-2 text-sm text-brand-strong"
              >
                {keyNotice}
              </p>
            ) : null}

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3">
              <span className="text-sm text-muted">Key status</span>
              <Chip
                size="sm"
                color={hasKey ? "success" : "warning"}
                variant="soft"
              >
                {isKeyLoading
                  ? "Checking..."
                  : hasKey
                    ? "Active"
                    : "Not generated"}
              </Chip>
            </div>

            {isKeyLoading ? (
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-border bg-surface p-4 text-sm text-muted">
                <Loader2
                  size={16}
                  className="animate-spin"
                  aria-hidden="true"
                />
                Loading public key...
              </div>
            ) : hasKey ? (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">
                    Public key
                  </p>
                  <Button size="sm" variant="secondary" onClick={copyPublicKey}>
                    {isCopied ? (
                      <Check size={15} aria-hidden="true" />
                    ) : (
                      <Copy size={15} aria-hidden="true" />
                    )}
                    {isCopied ? "Copied" : "Copy"}
                  </Button>
                </div>

                {/* Only the public key is shown on the page. */}
                <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap break-all rounded-xl border border-border bg-surface p-4 font-mono text-xs leading-5 text-foreground">
                  {keyInfo.publicKey}
                </pre>
                <p className="mt-2 text-xs leading-5 text-muted">
                  Created:{" "}
                  {keyInfo.keyCreatedAt
                    ? new Date(keyInfo.keyCreatedAt).toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    : "Unknown"}
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-surface p-4">
                <p className="font-mono text-sm text-muted">
                  No public key generated yet.
                </p>
              </div>
            )}

            {/* The private key stays in memory so the download can be retried. */}
            {privateKey ? (
              <div className="rounded-xl border border-brand-border bg-brand-soft p-4">
                <p className="text-sm font-semibold text-brand-strong">
                  Private key is in memory
                </p>
                <p className="mt-1 text-xs leading-5 text-brand-strong">
                  Download it again if needed. It is removed when you leave this
                  page, log out or switch accounts.
                </p>
                <Button
                  size="sm"
                  className="mt-3"
                  onClick={() => downloadPrivateKey(privateKey)}
                >
                  <Download size={15} aria-hidden="true" />
                  Download private key again
                </Button>
              </div>
            ) : null}

            <p className="text-sm leading-6 text-muted">
              The private key is returned only once. It is never stored in the
              browser or shown as page text, so keep the downloaded .pem file
              safe.
            </p>
          </Card.Content>

          <Card.Footer className="flex flex-wrap items-center gap-3 border-t border-border pt-3">
            <Button
              onClick={() => setIsConfirmOpen(true)}
              disabled={isKeyLoading || !keyInfo || hasKey || isGenerating}
            >
              {isGenerating ? (
                <>
                  <Loader2
                    size={16}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                  Generating...
                </>
              ) : (
                <>
                  <KeyRound size={16} aria-hidden="true" />
                  Generate RSA Keys
                </>
              )}
            </Button>
            <span className="text-xs text-muted">
              {hasKey
                ? "Keys already exist for this account."
                : "You will see a warning before keys are generated."}
            </span>
          </Card.Footer>
        </Card>

        {/* Diffie-Hellman is a Security Lab demonstration only. */}
        <Card className="rounded-xl">
          <Card.Header>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                  <ArrowLeftRight size={18} aria-hidden="true" />
                </span>
                <div>
                  <Card.Title>Diffie-Hellman</Card.Title>
                  <Card.Description>
                    Available only in the Security Lab.
                  </Card.Description>
                </div>
              </div>
              <Chip size="sm" color="accent" variant="soft">
                Lab demo
              </Chip>
            </div>
          </Card.Header>

          <Card.Content className="space-y-3">
            <p className="text-sm leading-6 text-muted">
              SecureNote does not create or store Diffie-Hellman keys for your
              account. The Security Lab runs a real modp14/2048-bit key
              exchange with temporary values so you can see how two people
              compute the same shared secret.
            </p>
            <p className="text-sm leading-6 text-muted">
              Diffie-Hellman agrees on a shared secret, but it does not encrypt
              messages by itself, and unauthenticated Diffie-Hellman is
              vulnerable to man-in-the-middle attacks.
            </p>
          </Card.Content>

          <Card.Footer className="border-t border-border pt-3">
            <Link
              href="/dashboard/security-lab"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand transition-colors hover:text-brand-strong hover:underline"
            >
              Run the Diffie-Hellman demo in Security Lab
            </Link>
          </Card.Footer>
        </Card>

        {/* Password and hashing information only, with no real secrets. */}
        <Card className="rounded-xl">
          <Card.Header>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                  <Fingerprint size={18} aria-hidden="true" />
                </span>
                <div>
                  <Card.Title>Hashing &amp; passwords</Card.Title>
                  <Card.Description>
                    How account passwords are protected.
                  </Card.Description>
                </div>
              </div>
              <Chip size="sm" color="accent" variant="soft">
                bcrypt
              </Chip>
            </div>
          </Card.Header>

          <Card.Content className="space-y-3">
            <dl className="divide-y divide-border rounded-xl border border-border bg-surface text-sm">
              <div className="flex justify-between gap-3 px-4 py-3">
                <dt className="text-muted">Password storage</dt>
                <dd className="font-medium text-foreground">
                  bcrypt hash only
                </dd>
              </div>
              <div className="flex justify-between gap-3 px-4 py-3">
                <dt className="text-muted">Hash algorithm</dt>
<<<<<<< HEAD
                <dd className="font-medium text-foreground">SHA-256 planned</dd>
=======
                <dd className="font-medium text-foreground">
                  bcrypt with a random salt
                </dd>
>>>>>>> 1ef11d81faa280dc8cc99350f4551e552df8b2fd
              </div>
              <div className="flex justify-between gap-3 px-4 py-3">
                <dt className="text-muted">Shared secrets</dt>
                <dd className="font-medium text-foreground">
                  Never shown in Settings
                </dd>
              </div>
            </dl>

            <p className="text-sm leading-6 text-muted">
<<<<<<< HEAD
              Passwords and password hashes are never shown in the interface. In
              a later phase, hashing will protect passwords without storing them
              in plain text.
=======
              Passwords are stored as bcrypt hashes, never as plain text, and
              password hashes are never shown in this interface. bcrypt is a
              one-way hash, not reversible encryption.
>>>>>>> 1ef11d81faa280dc8cc99350f4551e552df8b2fd
            </p>
            <Link
              href="/dashboard/security-lab"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand transition-colors hover:text-brand-strong hover:underline"
            >
              Try bcrypt hashing in Security Lab
            </Link>
          </Card.Content>
        </Card>
      </div>

      {/* Warning before creating the one-time RSA key pair. */}
      {isConfirmOpen ? (
        <Modal.Root
          isOpen
          onOpenChange={(isOpen) => {
            if (!isOpen) {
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
                    Generate RSA keys?
                  </Modal.Heading>
                  <p className="text-sm text-muted">
                    This creates one key pair for your account.
                  </p>
                </Modal.Header>

                <Modal.Body className="space-y-4">
                  <Alert status="warning" className="rounded-xl">
                    <Alert.Indicator>
                      <ShieldAlert size={16} aria-hidden="true" />
                    </Alert.Indicator>
                    <Alert.Content>
                      <Alert.Title>Save the private key</Alert.Title>
                      <Alert.Description>
                        The private key is returned only once and downloads as a
                        .pem file. It stays in memory on this page so you can
                        download it again. Never share it.
                      </Alert.Description>
                    </Alert.Content>
                  </Alert>

                  <p className="text-sm leading-6 text-muted">
                    Keys cannot be regenerated in this phase. If you lose the
                    private key, you cannot decrypt notes encrypted with it.
                  </p>
                </Modal.Body>

                <Modal.Footer>
                  <Button
                    variant="secondary"
                    onClick={() => setIsConfirmOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleGenerateKeys} disabled={isGenerating}>
                    {isGenerating ? (
                      <>
                        <Loader2
                          size={16}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                        Generating...
                      </>
                    ) : (
                      <>
                        <KeyRound size={16} aria-hidden="true" />
                        Generate RSA Keys
                      </>
                    )}
                  </Button>
                </Modal.Footer>
              </Modal.Dialog>
            </Modal.Container>
          </Modal.Backdrop>
        </Modal.Root>
      ) : null}
    </section>
  );
}
