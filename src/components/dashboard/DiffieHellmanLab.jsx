// DiffieHellmanLab: real modp14 key exchange demonstration through the API.
"use client";

import { useEffect, useRef, useState } from "react";
import { Alert, Card, Chip } from "@heroui/react";
import {
  ArrowLeftRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from "lucide-react";

import Button from "@/components/ui/Button";
import { apiRequest, getErrorMessage, useAuth } from "@/context/AuthContext";
import { useSecurity } from "@/context/SecurityContext";

function formatDuration(duration) {
  if (typeof duration !== "number") {
    return "—";
  }

  return `${Math.round(duration * 100) / 100} ms`;
}

const resultBox =
  "rounded-lg border border-border bg-surface p-4 font-mono text-sm text-muted";

// Long values stay readable inside a scrollable box.
const valueBox = `${resultBox} mt-1 max-h-56 overflow-auto whitespace-pre-wrap break-all text-foreground`;

export default function DiffieHellmanLab() {
  const { getCsrfToken, expireSession } = useAuth();
  const { refreshActivities } = useSecurity();

  const [result, setResult] = useState(null);
  const [showAlicePrivateKey, setShowAlicePrivateKey] = useState(false);
  const [showBobPrivateKey, setShowBobPrivateKey] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState("");

  // Ignore a response that finishes after the panel is left or reset.
  const requestIdRef = useRef(0);

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
    };
  }, []);

  // Send one lab request with the session cookie and CSRF token.
  async function postLab(path, body) {
    const csrfToken = getCsrfToken();

    if (!csrfToken) {
      return {
        ok: false,
        error: "Your session is missing a CSRF token. Please reload the page.",
      };
    }

    try {
      const { response, data } = await apiRequest(path, {
        method: "POST",
        headers: { "X-CSRF-Token": csrfToken },
        body: JSON.stringify(body),
      });

      // Failed crypto attempts are recorded too, so refresh every time.
      refreshActivities();

      if (response.status === 401) {
        expireSession();
        return { ok: false, error: "Your session expired. Please log in again." };
      }

      if (response.status === 429) {
        return {
          ok: false,
          error:
            "Too many Security Lab requests. Please wait about a minute and try again.",
        };
      }

      if (!response.ok) {
        return {
          ok: false,
          error: getErrorMessage(data, "The lab request failed."),
        };
      }

      return { ok: true, data };
    } catch {
      return {
        ok: false,
        error: "Cannot reach the server. Please check that the API is running.",
      };
    }
  }

  async function handleRun() {
    if (isRunning) {
      return;
    }

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setIsRunning(true);
    setError("");

    const result = await postLab("/api/lab/dh/demonstrate", {});

    // Ignore the response if the panel was left or reset.
    if (requestId !== requestIdRef.current) {
      return;
    }

    if (!result.ok) {
      setError(result.error);
      setIsRunning(false);
      return;
    }

    // Every new demonstration creates new temporary private values.
    setResult(result.data);
    setShowAlicePrivateKey(false);
    setShowBobPrivateKey(false);
    setIsRunning(false);
  }

  function handleReset() {
    requestIdRef.current += 1;
    setResult(null);
    setShowAlicePrivateKey(false);
    setShowBobPrivateKey(false);
    setError("");
    setIsRunning(false);
  }

  return (
    <Card className="rounded-xl">
      <Card.Header>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
              <ArrowLeftRight size={18} aria-hidden="true" />
            </span>
            <div>
              <Card.Title>Diffie-Hellman key exchange</Card.Title>
              <Card.Description>
                Run a real modp14 exchange and compare both shared secrets.
              </Card.Description>
            </div>
          </div>
          <Chip size="sm" color="accent" variant="soft">
            Real DH
          </Chip>
        </div>
      </Card.Header>

      <Card.Content className="space-y-4">
        <Alert status="warning" className="rounded-xl">
          <Alert.Indicator>
            <ShieldAlert size={16} aria-hidden="true" />
          </Alert.Indicator>
          <Alert.Content>
            <Alert.Title>Temporary demonstration values</Alert.Title>
            <Alert.Description>
              This exchange creates temporary keys for learning only. No
              account keys or session keys are stored, and no messages are
              encrypted by this step.
            </Alert.Description>
          </Alert.Content>
        </Alert>

        {error ? (
          <Alert status="danger" className="rounded-xl">
            <Alert.Indicator>
              <XCircle size={16} aria-hidden="true" />
            </Alert.Indicator>
            <Alert.Content>
              <Alert.Title>{error}</Alert.Title>
            </Alert.Content>
          </Alert>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={handleRun} disabled={isRunning}>
            {isRunning ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                Running demonstration...
              </>
            ) : (
              <>
                <ArrowLeftRight size={16} aria-hidden="true" />
                Run DH demonstration
              </>
            )}
          </Button>
          <Button
            variant="secondary"
            onClick={handleReset}
            disabled={isRunning || !result}
          >
            <RotateCcw size={16} aria-hidden="true" />
            Reset
          </Button>
        </div>

        {isRunning ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface p-8 text-sm text-muted">
            <Loader2 size={18} className="animate-spin text-brand" aria-hidden="true" />
            Generating temporary keys and computing shared secrets...
          </div>
        ) : null}

        {!isRunning && !result ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center">
            <ArrowLeftRight
              size={26}
              className="mx-auto text-muted"
              aria-hidden="true"
            />
            <p className="mt-3 font-semibold text-foreground">
              No demonstration yet
            </p>
            <p className="mt-1 text-sm text-muted">
              Run the demonstration to see actual group values, public keys and
              shared secrets.
            </p>
          </div>
        ) : null}

        {result ? (
          <div className="space-y-4">
            {/* Fixed group information returned by the API. */}
            <dl className="grid gap-3 rounded-xl border border-border bg-surface p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-muted">Algorithm</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {result.algorithm}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Group</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {result.group}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Key size</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {result.keySizeBits} bits
                </dd>
              </div>
              <div>
                <dt className="text-muted">Encoding</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {result.encoding}
                </dd>
              </div>
            </dl>

            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-foreground">
                  Prime (p, {result.encoding})
                </p>
                <pre className={valueBox}>{result.prime}</pre>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Generator (g, {result.encoding})
                </p>
                <pre className={valueBox}>{result.generator}</pre>
              </div>
            </div>

            {/* Plain-text formulas explain the exchange. */}
            <div className="rounded-lg border border-border bg-surface p-4">
              <p className="text-sm font-semibold text-foreground">
                Public-key exchange process
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-muted">
                <li>
                  Alice keeps secret <code className="font-mono text-foreground">a</code>{" "}
                  and computes{" "}
                  <code className="font-mono text-foreground">
                    A = g^a mod p
                  </code>
                  .
                </li>
                <li>
                  Bob keeps secret <code className="font-mono text-foreground">b</code>{" "}
                  and computes{" "}
                  <code className="font-mono text-foreground">
                    B = g^b mod p
                  </code>
                  .
                </li>
                <li>Alice and Bob exchange A and B publicly.</li>
                <li>
                  Alice&apos;s secret ={" "}
                  <code className="font-mono text-foreground">
                    B^a mod p
                  </code>
                </li>
                <li>
                  Bob&apos;s secret ={" "}
                  <code className="font-mono text-foreground">
                    A^b mod p
                  </code>
                </li>
              </ol>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">Alice</p>
                  <Chip size="sm" color="accent" variant="soft">
                    Key:{" "}
                    {formatDuration(result.durations.aliceKeyGenerationMs)} ·
                    Secret:{" "}
                    {formatDuration(result.durations.aliceSecretComputationMs)}
                  </Chip>
                </div>

                <p className="mt-3 text-sm font-medium text-foreground">
                  Public key A ({result.encoding})
                </p>
                <pre className={valueBox}>{result.alice.publicKey}</pre>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">
                    Private key a
                  </p>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setShowAlicePrivateKey((value) => !value)}
                  >
                    {showAlicePrivateKey ? (
                      <>
                        <EyeOff size={15} aria-hidden="true" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Eye size={15} aria-hidden="true" />
                        Reveal
                      </>
                    )}
                  </Button>
                </div>
                <pre className={valueBox}>
                  {showAlicePrivateKey
                    ? result.alice.privateKey
                    : "Hidden by default — reveal this temporary demo value."}
                </pre>

                <p className="mt-3 text-sm font-medium text-foreground">
                  Alice&apos;s shared secret ({result.encoding})
                </p>
                <pre className={valueBox}>{result.alice.sharedSecret}</pre>
              </div>

              <div className="rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">Bob</p>
                  <Chip size="sm" color="accent" variant="soft">
                    Key: {formatDuration(result.durations.bobKeyGenerationMs)} ·
                    Secret:{" "}
                    {formatDuration(result.durations.bobSecretComputationMs)}
                  </Chip>
                </div>

                <p className="mt-3 text-sm font-medium text-foreground">
                  Public key B ({result.encoding})
                </p>
                <pre className={valueBox}>{result.bob.publicKey}</pre>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">
                    Private key b
                  </p>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setShowBobPrivateKey((value) => !value)}
                  >
                    {showBobPrivateKey ? (
                      <>
                        <EyeOff size={15} aria-hidden="true" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Eye size={15} aria-hidden="true" />
                        Reveal
                      </>
                    )}
                  </Button>
                </div>
                <pre className={valueBox}>
                  {showBobPrivateKey
                    ? result.bob.privateKey
                    : "Hidden by default — reveal this temporary demo value."}
                </pre>

                <p className="mt-3 text-sm font-medium text-foreground">
                  Bob&apos;s shared secret ({result.encoding})
                </p>
                <pre className={valueBox}>{result.bob.sharedSecret}</pre>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Chip
                  size="sm"
                  variant="soft"
                  color={result.secretsMatch ? "success" : "danger"}
                >
                  {result.secretsMatch ? (
                    <>
                      <CheckCircle2 size={13} aria-hidden="true" />
                      Secrets match
                    </>
                  ) : (
                    <>
                      <XCircle size={13} aria-hidden="true" />
                      Secrets do not match
                    </>
                  )}
                </Chip>
                <span className="text-sm text-muted">
                  Alice and Bob computed the same shared secret independently.
                </span>
              </div>

              <p className="mt-3 text-sm font-medium text-foreground">
                Execution durations
              </p>
              <dl className="mt-1 grid gap-2 text-sm sm:grid-cols-2">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Alice key generation</dt>
                  <dd className="font-medium text-foreground">
                    {formatDuration(result.durations.aliceKeyGenerationMs)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Bob key generation</dt>
                  <dd className="font-medium text-foreground">
                    {formatDuration(result.durations.bobKeyGenerationMs)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Alice secret computation</dt>
                  <dd className="font-medium text-foreground">
                    {formatDuration(result.durations.aliceSecretComputationMs)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Bob secret computation</dt>
                  <dd className="font-medium text-foreground">
                    {formatDuration(result.durations.bobSecretComputationMs)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        ) : null}

        <div className="rounded-lg border border-brand-border bg-brand-soft p-4 text-sm leading-6 text-brand-strong">
          <p className="font-semibold">What Diffie-Hellman does</p>
          <p className="mt-1">
            Diffie-Hellman lets two people agree on a shared secret without
            sending the secret itself. It establishes a key, but it does not
            encrypt messages by itself — a separate cipher such as RSA or a
            symmetric cipher must use that secret.
          </p>
          <p className="mt-2">
            Plain Diffie-Hellman does not authenticate the other person, so it
            is vulnerable to a man-in-the-middle attack. Real systems add
            authentication to prove who owns each public key.
          </p>
        </div>
      </Card.Content>
    </Card>
  );
}
