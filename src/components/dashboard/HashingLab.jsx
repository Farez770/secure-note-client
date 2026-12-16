// HashingLab: real bcrypt hashing and verification through the lab API.
"use client";

import { useEffect, useRef, useState } from "react";
import { Alert, Card, Chip } from "@heroui/react";
import {
  CheckCircle2,
  Fingerprint,
  Loader2,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  XCircle,
} from "lucide-react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import {
  apiRequest,
  getErrorMessage,
  useAuth,
} from "@/context/AuthContext";
import { useSecurity } from "@/context/SecurityContext";

const maxPasswordBytes = 72;

// Count real UTF-8 bytes, not just characters.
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

export default function HashingLab() {
  const { getCsrfToken, expireSession } = useAuth();
  const { refreshActivities } = useSecurity();

  const [password, setPassword] = useState("");
  const [hash, setHash] = useState("");
  const [hashDuration, setHashDuration] = useState(null);
  const [verifyPassword, setVerifyPassword] = useState("");
  const [verifyResult, setVerifyResult] = useState(null);
  const [isHashing, setIsHashing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");

  // Ignore a response that finishes after the panel is left or reset.
  const requestIdRef = useRef(0);

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
    };
  }, []);

  const passwordBytes = getByteLength(password);
  const verifyBytes = getByteLength(verifyPassword);
  const isPasswordTooLong = passwordBytes > maxPasswordBytes;
  const isVerifyTooLong = verifyBytes > maxPasswordBytes;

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

  async function handleHash() {
    if (!password || isPasswordTooLong || isHashing || isVerifying) {
      return;
    }

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setIsHashing(true);
    setError("");

    const result = await postLab("/api/lab/hashing/hash", { password });

    // Ignore the response if the panel was left or reset.
    if (requestId !== requestIdRef.current) {
      return;
    }

    if (!result.ok) {
      setError(result.error);
      setIsHashing(false);
      return;
    }

    // A new hash starts a new verification, so clear the old result.
    setHash(result.data.hash);
    setHashDuration(result.data.duration);
    setVerifyPassword("");
    setVerifyResult(null);
    setIsHashing(false);
  }

  async function handleVerify() {
    if (!hash || !verifyPassword || isVerifyTooLong || isVerifying || isHashing) {
      return;
    }

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setIsVerifying(true);
    setError("");

    const result = await postLab("/api/lab/hashing/verify", {
      password: verifyPassword,
      hash,
    });

    // Ignore the response if the panel was left or reset.
    if (requestId !== requestIdRef.current) {
      return;
    }

    if (!result.ok) {
      setError(result.error);
      setIsVerifying(false);
      return;
    }

    setVerifyResult({
      matched: result.data.matched,
      duration: result.data.duration,
    });
    setIsVerifying(false);
  }

  function handleReset() {
    requestIdRef.current += 1;
    setPassword("");
    setHash("");
    setHashDuration(null);
    setVerifyPassword("");
    setVerifyResult(null);
    setError("");
    setIsHashing(false);
    setIsVerifying(false);
  }

  return (
    <Card className="rounded-xl">
      <Card.Header>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
              <Fingerprint size={18} aria-hidden="true" />
            </span>
            <div>
              <Card.Title>Password hashing</Card.Title>
              <Card.Description>
                Hash a sample password and check another password against it.
              </Card.Description>
            </div>
          </div>
          <Chip size="sm" color="accent" variant="soft">
            Real bcrypt
          </Chip>
        </div>
      </Card.Header>

      <Card.Content className="space-y-4">
        <Alert status="warning" className="rounded-xl">
          <Alert.Indicator>
            <ShieldAlert size={16} aria-hidden="true" />
          </Alert.Indicator>
          <Alert.Content>
            <Alert.Title>Use a sample password only</Alert.Title>
            <Alert.Description>
              Never type your real SecureNote or personal password into a lab
              field. These values stay in memory and are not saved.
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

        <Input
          id="lab-hash-password"
          label="Sample password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter a sample password"
          hint={`${passwordBytes} / ${maxPasswordBytes} UTF-8 bytes`}
          error={
            isPasswordTooLong
              ? `Use ${maxPasswordBytes} UTF-8 bytes or less.`
              : ""
          }
          disabled={isHashing || isVerifying}
          autoComplete="off"
        />

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={handleHash}
            disabled={
              !password || isPasswordTooLong || isHashing || isVerifying
            }
          >
            {isHashing ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                Hashing...
              </>
            ) : (
              <>
                <Fingerprint size={16} aria-hidden="true" />
                Generate hash
              </>
            )}
          </Button>
          <Button
            variant="secondary"
            onClick={handleReset}
            disabled={isHashing || isVerifying}
          >
            <RotateCcw size={16} aria-hidden="true" />
            Reset
          </Button>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-foreground">bcrypt hash</p>
            {hash ? (
              <Chip size="sm" color="accent" variant="soft">
                {formatDuration(hashDuration)}
              </Chip>
            ) : null}
          </div>
          <pre
            className={`${resultBox} mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-all text-foreground`}
          >
            {hash || "Generate a hash to see the real bcrypt output."}
          </pre>
        </div>

        <div className="border-t border-border pt-4">
          <Input
            id="lab-verify-password"
            label="Verification password"
            type="password"
            value={verifyPassword}
            onChange={(event) => {
              setVerifyPassword(event.target.value);
              setVerifyResult(null);
              setError("");
            }}
            placeholder="Enter a password to verify"
            hint={`${verifyBytes} / ${maxPasswordBytes} UTF-8 bytes`}
            error={
              isVerifyTooLong
                ? `Use ${maxPasswordBytes} UTF-8 bytes or less.`
                : ""
            }
            disabled={isVerifying || isHashing}
            autoComplete="off"
          />

          <Button
            variant="secondary"
            className="mt-3"
            onClick={handleVerify}
            disabled={
              !hash ||
              !verifyPassword ||
              isVerifyTooLong ||
              isVerifying ||
              isHashing
            }
          >
            {isVerifying ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                Verifying...
              </>
            ) : (
              <>
                <ShieldCheck size={16} aria-hidden="true" />
                Verify password
              </>
            )}
          </Button>

          {verifyResult ? (
            <div className="mt-3 rounded-lg border border-border bg-surface p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Chip
                  size="sm"
                  variant="soft"
                  color={verifyResult.matched ? "success" : "danger"}
                >
                  {verifyResult.matched ? (
                    <>
                      <CheckCircle2 size={13} aria-hidden="true" />
                      Matched
                    </>
                  ) : (
                    <>
                      <XCircle size={13} aria-hidden="true" />
                      Not matched
                    </>
                  )}
                </Chip>
                <span className="text-sm text-muted">
                  bcrypt compare took {formatDuration(verifyResult.duration)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-foreground">
                {verifyResult.matched
                  ? "The verification password matches this bcrypt hash."
                  : "The verification password does not match this bcrypt hash."}
              </p>
            </div>
          ) : null}
        </div>

        <div className="rounded-lg border border-brand-border bg-brand-soft p-4 text-sm leading-6 text-brand-strong">
          <p className="font-semibold">How bcrypt hashing works</p>
          <p className="mt-1">
            bcrypt is a deliberately slow password hash. Every hash includes a
            random salt, so hashing the same password twice gives different
            hashes. To verify a password, bcrypt reads the salt from the stored
            hash, hashes the entered password again and compares the results.
          </p>
          <p className="mt-2">
            Hashing is one-way, not reversible encryption. You cannot turn a
            hash back into the original password.
          </p>
        </div>
      </Card.Content>
    </Card>
  );
}
