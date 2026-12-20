"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type DetalleItem = { label: string; value: React.ReactNode };

export function DetalleModal({
  open,
  onClose,
  title,
  description,
  items,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  items: DetalleItem[];
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          {items.map((it, i) => (
            <div key={i}>
              <dt className="text-muted-foreground">{it.label}</dt>
              <dd className="font-medium break-words">
                {it.value === null ||
                it.value === undefined ||
                it.value === ""
                  ? "—"
                  : it.value}
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
