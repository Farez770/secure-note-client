// RsaLab: temporary RSA keys, real encryption and decryption through the API.
"use client";

import { useEffect, useRef, useState } from "react";
import { Alert, Card, Chip } from "@heroui/react";
import {
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LockKeyhole,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from "lucide-react";

import Button from "@/components/ui/Button";
import { apiRequest, getErrorMessage, useAuth } from "@/context/AuthContext";
import { useSecurity } from "@/context/SecurityContext";

const maxMessageBytes = 190;

// Count real UTF-8 bytes, including emoji and other Unicode text.
function getByteLength(value) {
  return new TextEncoder().encode(value).length;
}

function formatDuration(duration) {
  if (typeof duration !== "number") {
    return "—";
  }

  return `${Math.round(duration * 100) / 100} ms`;
}

const resultBox =
  "rounded-lg border border-border bg-surface p-4 font-mono text-sm text-muted";

export default function RsaLab() {
  const { getCsrfToken, expireSession } = useAuth();
  const { refreshActivities } = useSecurity();

  const [publicKey, setPublicKey] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [keysDuration, setKeysDuration] = useState(null);
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [message, setMessage] = useState("");
  const [ciphertext, setCiphertext] = useState("");
  const [encryptDuration, setEncryptDuration] = useState(null);
  const [decryptedMessage, setDecryptedMessage] = useState("");
  const [decryptDuration, setDecryptDuration] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [error, setError] = useState("");

  // Ignore a response that finishes after the panel is left or reset.
  const requestIdRef = useRef(0);

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
    };
  }, []);

  const messageBytes = getByteLength(message);
  const isMessageTooLarge = messageBytes > maxMessageBytes;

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

  async function handleGenerateKeys() {
    if (isGenerating || isEncrypting || isDecrypting) {
      return;
    }

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setIsGenerating(true);
    setError("");

    const result = await postLab("/api/lab/rsa/generate-keys", {});

    // Ignore the response if the panel was left or reset.
    if (requestId !== requestIdRef.current) {
      return;
    }

    if (!result.ok) {
      setError(result.error);
      setIsGenerating(false);
      return;
    }

    // New keys make every old ciphertext and result outdated.
    setPublicKey(result.data.publicKey);
    setPrivateKey(result.data.privateKey);
    setKeysDuration(result.data.duration);
    setShowPrivateKey(false);
    setCiphertext("");
    setEncryptDuration(null);
    setDecryptedMessage("");
    setDecryptDuration(null);
    setIsGenerating(false);
  }

  async function handleEncrypt() {
    if (
      !publicKey ||
      !message ||
      isMessageTooLarge ||
      isEncrypting ||
      isGenerating ||
      isDecrypting
    ) {
      return;
    }

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setIsEncrypting(true);
    setError("");

    const result = await postLab("/api/lab/rsa/encrypt", {
      message,
      publicKey,
    });

    // Ignore the response if the panel was left or reset.
    if (requestId !== requestIdRef.current) {
      return;
    }

    if (!result.ok) {
      setError(result.error);
      setIsEncrypting(false);
      return;
    }

    setCiphertext(result.data.ciphertext);
    setEncryptDuration(result.data.duration);
    // The previous decrypted result belongs to older ciphertext.
    setDecryptedMessage("");
    setDecryptDuration(null);
    setIsEncrypting(false);
  }

  async function handleDecrypt() {
    if (
      !ciphertext ||
      !privateKey ||
      isDecrypting ||
      isGenerating ||
      isEncrypting
    ) {
      return;
    }

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setIsDecrypting(true);
    setError("");

    const result = await postLab("/api/lab/rsa/decrypt", {
      ciphertext,
      privateKey,
    });

    // Ignore the response if the panel was left or reset.
    if (requestId !== requestIdRef.current) {
      return;
    }

    if (!result.ok) {
      setError(result.error);
      setIsDecrypting(false);
      return;
    }

    setDecryptedMessage(result.data.decryptedMessage);
    setDecryptDuration(result.data.duration);
    setIsDecrypting(false);
  }

  function handleMessageChange(value) {
    // Cancels any in-flight response tied to the previous message.
    requestIdRef.current += 1;
    setMessage(value);
    // The message changed, so old encryption and decryption results are stale.
    setCiphertext("");
    setEncryptDuration(null);
    setDecryptedMessage("");
    setDecryptDuration(null);
    setError("");
    setIsEncrypting(false);
    setIsDecrypting(false);
  }

  function handleReset() {
    requestIdRef.current += 1;
    setPublicKey("");
    setPrivateKey("");
    setKeysDuration(null);
    setShowPrivateKey(false);
    setMessage("");
    setCiphertext("");
    setEncryptDuration(null);
    setDecryptedMessage("");
    setDecryptDuration(null);
    setError("");
    setIsGenerating(false);
    setIsEncrypting(false);
    setIsDecrypting(false);
  }

  return (
    <Card className="rounded-xl">
      <Card.Header>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
              <KeyRound size={18} aria-hidden="true" />
            </span>
            <div>
              <Card.Title>RSA note encryption</Card.Title>
              <Card.Description>
                Generate temporary keys, then encrypt and decrypt a sample
                message.
              </Card.Description>
            </div>
          </div>
          <Chip size="sm" color="accent" variant="soft">
            Real RSA
          </Chip>
        </div>
      </Card.Header>

      <Card.Content className="space-y-4">
        <Alert status="warning" className="rounded-xl">
          <Alert.Indicator>
            <ShieldAlert size={16} aria-hidden="true" />
          </Alert.Indicator>
          <Alert.Content>
            <Alert.Title>These are temporary lab keys</Alert.Title>
            <Alert.Description>
              They are not your account RSA keys and are never saved. Your
              registered account keys stay untouched.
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
          <Button
            onClick={handleGenerateKeys}
            disabled={isGenerating || isEncrypting || isDecrypting}
          >
            {isGenerating ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                Generating...
              </>
            ) : (
              <>
                <KeyRound size={16} aria-hidden="true" />
                Generate temporary keys
              </>
            )}
          </Button>
          <Button
            variant="secondary"
            onClick={handleReset}
            disabled={isGenerating || isEncrypting || isDecrypting}
          >
            <RotateCcw size={16} aria-hidden="true" />
            Reset
          </Button>
          {keysDuration !== null ? (
            <Chip size="sm" color="accent" variant="soft">
              Key generation: {formatDuration(keysDuration)}
            </Chip>
          ) : null}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-foreground">
              Temporary public key
            </p>
            <pre
              className={`${resultBox} mt-1 max-h-56 overflow-auto whitespace-pre-wrap break-all text-foreground`}
            >
              {publicKey || "Generate temporary keys to see the public key."}
            </pre>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-foreground">
                Temporary private key
              </p>
              {privateKey ? (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setShowPrivateKey((value) => !value)}
                >
                  {showPrivateKey ? (
                    <>
                      <EyeOff size={15} aria-hidden="true" />
                      Hide key
                    </>
                  ) : (
                    <>
                      <Eye size={15} aria-hidden="true" />
                      Reveal key
                    </>
                  )}
                </Button>
              ) : null}
            </div>
            <pre
              className={`${resultBox} mt-1 max-h-56 overflow-auto whitespace-pre-wrap break-all text-foreground`}
            >
              {!privateKey
                ? "Generate temporary keys to create a private key."
                : showPrivateKey
                  ? privateKey
                  : "Hidden by default — reveal to see this temporary demo key."}
            </pre>
            <p className="mt-1 text-xs leading-5 text-muted">
              Revealing is only for learning. Never share a real private key.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="lab-rsa-message"
            className="block text-sm font-medium text-foreground"
          >
            Sample message
          </label>
          <textarea
            id="lab-rsa-message"
            rows={3}
            value={message}
            onChange={(event) => handleMessageChange(event.target.value)}
            disabled={isEncrypting || isGenerating || isDecrypting}
            placeholder="Type a sample message"
            className="mt-1 w-full rounded-lg border border-border bg-white p-3 text-base text-foreground placeholder:text-muted/60 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:bg-surface disabled:opacity-70"
          />
          <p
            className={`mt-1 text-xs ${
              isMessageTooLarge ? "text-rose-700" : "text-muted"
            }`}
          >
            {messageBytes} / {maxMessageBytes} UTF-8 bytes
            {isMessageTooLarge
              ? " — shorten the message before encrypting."
              : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={handleEncrypt}
            disabled={
              !publicKey ||
              !message ||
              isMessageTooLarge ||
              isEncrypting ||
              isGenerating ||
              isDecrypting
            }
          >
            {isEncrypting ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                Encrypting...
              </>
            ) : (
              <>
                <LockKeyhole size={16} aria-hidden="true" />
                Encrypt
              </>
            )}
          </Button>
          <Button
            variant="secondary"
            onClick={handleDecrypt}
            disabled={
              !ciphertext ||
              !privateKey ||
              isDecrypting ||
              isGenerating ||
              isEncrypting
            }
          >
            {isDecrypting ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                Decrypting...
              </>
            ) : (
              <>
                <KeyRound size={16} aria-hidden="true" />
                Decrypt
              </>
            )}
          </Button>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-foreground">
                Base64 ciphertext
              </p>
              {encryptDuration !== null ? (
                <Chip size="sm" color="accent" variant="soft">
                  {formatDuration(encryptDuration)}
                </Chip>
              ) : null}
            </div>
            <pre
              className={`${resultBox} mt-1 max-h-56 overflow-auto whitespace-pre-wrap break-all text-foreground`}
            >
              {ciphertext || "Encrypt a message to see the real ciphertext."}
            </pre>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-foreground">
                Decrypted message
              </p>
              {decryptDuration !== null ? (
                <Chip size="sm" color="accent" variant="soft">
                  {formatDuration(decryptDuration)}
                </Chip>
              ) : null}
            </div>
            <div
              className={`${resultBox} mt-1 max-h-56 overflow-auto whitespace-pre-wrap break-words ${
                decryptedMessage ? "text-foreground" : ""
              }`}
            >
              {decryptedMessage || "Decrypt the ciphertext to see the message."}
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-brand-border bg-brand-soft p-4 text-sm leading-6 text-brand-strong">
          <p className="font-semibold">How RSA works</p>
          <p className="mt-1">
            RSA encrypts with a public key and decrypts with the matching
            private key. Anyone may know the public key, but the private key
            must stay secret. The ciphertext is displayed in Base64 because the
            real encrypted output is binary data.
          </p>
          <p className="mt-2">
            This demonstration only uses temporary keys from the lab API. It
            never changes the RSA keys registered on your account.
          </p>
        </div>
      </Card.Content>
    </Card>
  );
}
