// NoteFormModal: shared HeroUI modal for creating and editing demo notes.
"use client";

import { useState } from "react";
import {
  FieldError,
  Input,
  Label,
  Modal,
  TextArea,
  TextField,
} from "@heroui/react";

import Button from "@/components/ui/Button";

export default function NoteFormModal({ mode, note, onClose, onSave }) {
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
    }

    if (!content.trim()) {
      nextErrors.content = "Content is required.";
    } else if (content.trim().length < 10) {
      nextErrors.content = "Use at least 10 characters.";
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
              <form id="note-form" onSubmit={handleSubmit} className="space-y-4">
                <TextField
                  value={title}
                  onChange={setTitle}
                  isInvalid={Boolean(errors.title)}
                  isRequired
                  className="w-full"
                >
                  <Label>Title</Label>
                  <Input placeholder="e.g. Q3 encryption checklist" />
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
