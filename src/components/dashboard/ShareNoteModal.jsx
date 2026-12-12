// ShareNoteModal: simulated sharing form for a demo note.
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

export default function ShareNoteModal({ note, onClose, onShare }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedEmail = email.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

    if (!isValidEmail) {
      setError("Enter a valid email address.");
      return;
    }

    onShare(note.id, trimmedEmail);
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
                  className="w-full"
                >
                  <Label>Recipient email</Label>
                  <Input
                    type="email"
                    placeholder="name@example.com"
                  />
                  <FieldError>{error}</FieldError>
                </TextField>

                <Alert status="warning" className="rounded-xl">
                  <Alert.Indicator>
                    <ShieldAlert size={16} aria-hidden="true" />
                  </Alert.Indicator>
                  <Alert.Content>
                    <Alert.Title>Simulated sharing</Alert.Title>
                    <Alert.Description>
                      No email is sent and the note is not encrypted yet.
                      Encryption is pending for a later phase.
                    </Alert.Description>
                  </Alert.Content>
                </Alert>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-3 py-2">
                  <span className="text-sm text-muted">Share status</span>
                  <Chip size="sm" color="warning" variant="soft">
                    Pending encryption
                  </Chip>
                </div>
              </form>
            </Modal.Body>

            <Modal.Footer>
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" form="share-note-form">
                Confirm share
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}
