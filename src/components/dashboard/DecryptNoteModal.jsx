// DecryptNoteModal: temporary RSA decryption form for one received note.
"use client";

import { useEffect, useRef, useState } from "react";
import { Alert, Modal } from "@heroui/react";
import { KeyRound, Loader2, ShieldAlert, TriangleAlert } from "lucide-react";

import Button from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { useNotes } from "@/context/NotesContext";

// Keep this small: account private keys are ordinary PEM text files.
const maxKeyFileBytes = 16 * 1024;

// Only accept an RSA private key file in the standard PEM format.
function isValidPrivateKeyPem(text) {
  const hasBegin = /-----BEGIN (?:RSA )?PRIVATE KEY-----/.test(text);
  const hasEnd = /-----END (?:RSA )?PRIVATE KEY-----/.test(text);
  return hasBegin && hasEnd;
}

export default function DecryptNoteModal({ sharedNote, onClose }) {
  const { user } = useAuth();
  const { decryptReceivedNote } = useNotes();
  const fileInputRef = useRef(null);
  const [selectedFileName, setSelectedFileName] = useState("");
  const [privateKeyText, setPrivateKeyText] = useState("");
  const [decryptedNote, setDecryptedNote] = useState(null);
  const [error, setError] = useState("");
  const [isDecrypting, setIsDecrypting] = useState(false);

  // A request that finishes after close, note switch or account change is stale.
  const isActiveRef = useRef(true);
  const attemptTokenRef = useRef(0);
  const previousUserIdRef = useRef(user?.id || "");
  const previousNoteIdRef = useRef(sharedNote.id);

  function clearSelectedFile() {
    setSelectedFileName("");
    setPrivateKeyText("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  useEffect(() => {
    isActiveRef.current = true;

    return () => {
      isActiveRef.current = false;
      attemptTokenRef.current += 1;
    };
  }, []);

  // Logging out or switching accounts closes and clears the sensitive form.
  useEffect(() => {
    const currentUserId = user?.id || "";

    if (currentUserId === previousUserIdRef.current) {
      return;
    }

    previousUserIdRef.current = currentUserId;
    isActiveRef.current = false;
    attemptTokenRef.current += 1;
    clearSelectedFile();
    setDecryptedNote(null);
    setError("");
    setIsDecrypting(false);
    onClose();
  }, [user?.id, onClose]);

  // Switching to another received note clears all sensitive state.
  useEffect(() => {
    if (sharedNote.id === previousNoteIdRef.current) {
      return;
    }

    previousNoteIdRef.current = sharedNote.id;
    attemptTokenRef.current += 1;
    clearSelectedFile();
    setDecryptedNote(null);
    setError("");
    setIsDecrypting(false);
  }, [sharedNote.id]);

  // Read the uploaded file as text without showing or storing its contents.
  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    const currentToken = attemptTokenRef.current;

    setDecryptedNote(null);
    setError("");
    clearSelectedFile();

    if (!file) {
      return;
    }

    if (!file.name.toLowerCase().endsWith(".pem")) {
      setError("Choose a .pem private key file.");
      return;
    }

    if (file.size > maxKeyFileBytes) {
      setError("This private key file is too large. Choose the downloaded .pem file.");
      return;
    }

    try {
      const fileText = await file.text();

      if (!isActiveRef.current || attemptTokenRef.current !== currentToken) {
        return;
      }

      if (!isValidPrivateKeyPem(fileText)) {
        setError("This file is not a supported RSA private key PEM file.");
        return;
      }

      setPrivateKeyText(fileText);
      setSelectedFileName(file.name);
    } catch {
      if (isActiveRef.current && attemptTokenRef.current === currentToken) {
        setError("Could not read this file. Try selecting it again.");
      }
    }
  }

  async function handleDecrypt() {
    if (isDecrypting) {
      return;
    }

    if (!privateKeyText) {
      setError("Choose your downloaded .pem private key file first.");
      return;
    }

    setIsDecrypting(true);
    setError("");
    setDecryptedNote(null);

    // The key is cleared immediately after the request is sent or fails.
    const currentToken = attemptTokenRef.current;
    const submittedKey = privateKeyText;
    clearSelectedFile();

    const result = await decryptReceivedNote(sharedNote.id, submittedKey);

    if (!isActiveRef.current || attemptTokenRef.current !== currentToken) {
      return;
    }

    setIsDecrypting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setDecryptedNote(result.note);
  }

  function handleClose() {
    isActiveRef.current = false;
    attemptTokenRef.current += 1;
    clearSelectedFile();
    setDecryptedNote(null);
    setError("");
    setIsDecrypting(false);
    onClose();
  }

  return (
    <Modal.Root
      isOpen
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          handleClose();
        }
      }}
    >
      <Modal.Backdrop isDismissable={!isDecrypting}>
        <Modal.Container size="md">
          <Modal.Dialog>
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading className="text-lg font-semibold">
                Decrypt note
              </Modal.Heading>
              <p className="text-sm text-muted">
                From {sharedNote.senderName || "Unknown"} (
                {sharedNote.senderEmail || "Unknown"})
              </p>
            </Modal.Header>

            <Modal.Body className="space-y-4">
              <Alert status="accent" className="rounded-xl">
                <Alert.Indicator>
                  <ShieldAlert size={16} aria-hidden="true" />
                </Alert.Indicator>
                <Alert.Content>
                  <Alert.Title>Use your downloaded private key</Alert.Title>
                  <Alert.Description>
                    Select the .pem file you downloaded when your account RSA
                    keys were generated. The key is sent only with this
                    decryption request and is never displayed or saved in the
                    browser. Lost private keys cannot currently be recovered.
                  </Alert.Description>
                </Alert.Content>
              </Alert>

              {error ? (
                <Alert status="danger" className="rounded-xl">
                  <Alert.Indicator>
                    <TriangleAlert size={16} aria-hidden="true" />
                  </Alert.Indicator>
                  <Alert.Content>
                    <Alert.Title>Decryption failed</Alert.Title>
                    <Alert.Description>{error}</Alert.Description>
                  </Alert.Content>
                </Alert>
              ) : null}

              <div className="rounded-xl border border-border bg-surface p-4">
                <label
                  htmlFor="decrypt-private-key-file"
                  className="text-sm font-medium text-foreground"
                >
                  RSA private key (.pem)
                </label>
                <input
                  ref={fileInputRef}
                  id="decrypt-private-key-file"
                  type="file"
                  accept=".pem"
                  onChange={handleFileChange}
                  disabled={isDecrypting}
                  className="mt-2 block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-brand-soft file:px-3 file:py-2 file:font-medium file:text-brand"
                />
                <p className="mt-2 text-xs leading-5 text-muted">
                  {selectedFileName
                    ? `Selected: ${selectedFileName}. Choose another file to retry.`
                    : "The private key contents stay hidden."}
                </p>
              </div>

              {decryptedNote ? (
                <div className="space-y-3 rounded-xl border border-brand-border bg-brand-soft p-4">
                  <p className="text-sm font-semibold text-brand-strong">
                    Decrypted note
                  </p>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">
                      Title
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-foreground">
                      {decryptedNote.title}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted">
                      Content
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-foreground">
                      {decryptedNote.content}
                    </p>
                  </div>
                  <p className="text-xs leading-5 text-muted">
                    This result is temporary and disappears when this modal
                    closes.
                  </p>
                </div>
              ) : null}

              <p className="text-xs leading-5 text-muted">
                Encryption protects the stored snapshot. This demo does not
                claim end-to-end encryption.
              </p>
            </Modal.Body>

            <Modal.Footer className="flex-wrap items-center justify-between gap-2">
              <Button variant="secondary" onClick={handleClose}>
                {decryptedNote ? "Done" : "Cancel"}
              </Button>
              <Button onClick={handleDecrypt} disabled={isDecrypting}>
                {isDecrypting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                    Decrypting...
                  </>
                ) : (
                  <>
                    <KeyRound size={16} aria-hidden="true" />
                    {decryptedNote ? "Decrypt another" : "Decrypt note"}
                  </>
                )}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}
