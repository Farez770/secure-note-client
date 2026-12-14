// NoteFormModal: shared HeroUI modal for creating and editing account notes.
"use client";

import { useState } from "react";
import {
  Alert,
  FieldError,
  Input,
  Label,
  Modal,
  TextArea,
  TextField,
} from "@heroui/react";
import { TriangleAlert } from "lucide-react";

import Button from "@/components/ui/Button";

export default function NoteFormModal({ mode, note, error, onClose, onSave }) {
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [errors, setErrors] = useState({});

  const isEditing = mode === "edit";

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};

    if (!title.trim()) {
      nextErrors.title = "Title is required.";
    } else if (title.trim().length < 3) {
      nextErrors.title = "Use at least 3 characters.";
    } else if (title.trim().length > 200) {
      nextErrors.title = "Use 200 characters or less.";
    }

    if (!content.trim()) {
      nextErrors.content = "Content is required.";
    } else if (content.trim().length < 10) {
      nextErrors.content = "Use at least 10 characters.";
    } else if (content.trim().length > 50000) {
      nextErrors.content = "Use 50,000 characters or less.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    onSave({
      title: title.trim(),
      content: content.trim(),
    });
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
        <Modal.Container size="md">
          <Modal.Dialog>
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>
                {isEditing ? "Edit note" : "Create note"}
              </Modal.Heading>
            </Modal.Header>

            <Modal.Body>
              {error ? (
                <Alert status="danger" className="mb-4 rounded-xl">
                  <Alert.Indicator>
                    <TriangleAlert size={16} aria-hidden="true" />
                  </Alert.Indicator>
                  <Alert.Content>
                    <Alert.Title>{error}</Alert.Title>
                  </Alert.Content>
                </Alert>
              ) : null}

              <form id="note-form" onSubmit={handleSubmit} className="space-y-4">
                <TextField
                  value={title}
                  onChange={setTitle}
                  isInvalid={Boolean(errors.title)}
                  isRequired
                  className="w-full"
                >
                  <Label>Title</Label>
                  <Input
                    maxLength={200}
                    placeholder="e.g. Q3 encryption checklist"
                  />
                  <FieldError>{errors.title}</FieldError>
                </TextField>

                <TextField
                  value={content}
                  onChange={setContent}
                  isInvalid={Boolean(errors.content)}
                  isRequired
                  className="w-full"
                >
                  <Label>Content</Label>
                  <TextArea
                    rows={6}
                    maxLength={50000}
                    placeholder="Write the note content here..."
                  />
                  <FieldError>{errors.content}</FieldError>
                </TextField>
              </form>
            </Modal.Body>

            <Modal.Footer>
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" form="note-form">
                {isEditing ? "Save changes" : "Create note"}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal.Root>
  );
}
