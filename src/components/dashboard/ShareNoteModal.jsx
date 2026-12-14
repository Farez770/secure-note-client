// ShareNoteModal: real RSA share request for a note.
"use client";

import { useState } from "react";
import {
  Alert,
  Chip,
  FieldError,
  Input,
  Label,
  Modal,
  TextField,
} from "@heroui/react";
import { ShieldAlert } from "lucide-react";

import Button from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";

const maxPayloadBytes = 190;

// Measure the real JSON payload size, including emoji and other Unicode text.
function getPayloadSizeBytes(title, content) {
  const payload = JSON.stringify({ title, content });
  return new TextEncoder().encode(payload).length;
}

export default function ShareNoteModal({ note, onClose, onShare }) {
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSharing, setIsSharing] = useState(false);

  const recipientEmail = email.trim().toLowerCase();
  const payloadSize = getPayloadSizeBytes(note.title, note.content);
  const isTooLarge = payloadSize > maxPayloadBytes;

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSharing) {
      return;
    }

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail);

    if (!isValidEmail) {
      setError("Enter a valid email address.");
      return;
    }

    // The backend also blocks self-sharing. This gives faster feedback.
    if (user && recipientEmail === user.email.toLowerCase()) {
      setError("You cannot share a note with yourself.");
      return;
    }

    if (isTooLarge) {
      setError("This note is too large to share with RSA. Make it shorter.");
      return;
    }

    setIsSharing(true);
    const result = await onShare(note.id, recipientEmail);
    setIsSharing(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onClose();
  }

  return (
    <Modal.Root
      isOpen
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onClose();
        }
      }}
    >
      <Modal.Backdrop>
        <Modal.Container size="sm">
          <Modal.Dialog>
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading className="text-lg font-semibold">
                Share note
              </Modal.Heading>
              <p className="text-sm text-muted">{note.title}</p>
            </Modal.Header>

            <Modal.Body>
              <form
                id="share-note-form"
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <TextField
                  value={email}
                  onChange={(value) => {
                    setEmail(value);
                    setError("");
                  }}
                  isInvalid={Boolean(error)}
                  isRequired
                  isDisabled={isSharing}
                  className="w-full"
                  name="recipientEmail"
                >
                  <Label>Recipient email</Label>
                  <Input
                    type="email"
                    placeholder="name@example.com"
                  />
                  <FieldError>{error}</FieldError>
                </TextField>

                <div className="rounded-xl border border-border bg-surface px-3 py-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted">Payload size</span>
                    <Chip
                      size="sm"
                      color={isTooLarge ? "danger" : "accent"}
                      variant="soft"
                    >
                      {payloadSize} / {maxPayloadBytes} bytes
                    </Chip>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-muted">
                    The note title and content are sent as JSON. RSA can only
                    encrypt up to {maxPayloadBytes} UTF-8 bytes.
                  </p>
                </div>

                {isTooLarge ? (
                  <Alert status="warning" className="rounded-xl">
                    <Alert.Indicator>
                      <ShieldAlert size={16} aria-hidden="true" />
                    </Alert.Indicator>
                    <Alert.Content>
                      <Alert.Title>Note is too large for RSA</Alert.Title>
                      <Alert.Description>
                        Shorten the title or content before sharing. The backend
                        will also reject oversized notes.
                      </Alert.Description>
                    </Alert.Content>
                  </Alert>
                ) : null}

                <p className="text-xs leading-5 text-muted">
                  The note snapshot is encrypted with the recipient&apos;s RSA
                  public key. No email is sent.
                </p>
              </form>
            </Modal.Body>

            <Modal.Footer>
              <Button
                variant="secondary"
                onClick={onClose}
                disabled={isSharing}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="share-note-form"
                disabled={isSharing || isTooLarge}
              >
                {isSharing ? "Sharing..." : "Share note"}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}
