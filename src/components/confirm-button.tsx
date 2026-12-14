"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/button";

export function ConfirmButton({
  label,
  confirmLabel,
  pendingLabel,
  onConfirm,
}: {
  label: string;
  confirmLabel: string;
  pendingLabel: string;
  onConfirm: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!open) {
    return (
      <Button type="button" variant="danger" onClick={() => setOpen(true)}>
        {label}
      </Button>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted">Delete this for good?</span>
      <Button
        type="button"
        variant="danger"
        disabled={pending}
        onClick={() => {
          startTransition(async () => {
            await onConfirm();
          });
        }}
      >
        {pending ? pendingLabel : confirmLabel}
      </Button>
      <Button type="button" variant="ghost" disabled={pending} onClick={() => setOpen(false)}>
        Cancel
      </Button>
    </span>
  );
}
