"use client";

import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { formatCount } from "@/lib/format";

import type { BagItem } from "../model/bag";

/** What the customer is asked to confirm: removing one line or every unit. */
export type BagConfirmation =
  { kind: "remove"; item: BagItem } | { kind: "clear"; count: number };

function copyFor(confirmation: BagConfirmation) {
  if (confirmation.kind === "remove") {
    return {
      title: `Remover ${confirmation.item.title} da sacola?`,
      description: "Você pode adicionar de novo pela página do produto.",
      action: "Remover",
    };
  }
  return {
    title:
      confirmation.count === 1
        ? "Remover o item da sacola?"
        : `Remover todos os ${formatCount(confirmation.count)} itens?`,
    description: "A sacola fica vazia. Essa ação não pode ser desfeita.",
    action: "Esvaziar sacola",
  };
}

/** How long the dialog takes to fade out (`data-closed:duration-150` in `AlertDialogContent`). */
export const DIALOG_EXIT_MS = 150;

const BUTTON = "h-12 rounded-full px-6 text-base font-semibold";

/**
 * One controlled confirmation for removing a line and for emptying the bag.
 * "Cancelar" gets the initial focus. The page decides where focus goes when
 * it closes (`onCloseAutoFocus`): back to the trigger on cancel, to the next
 * line or the heading after a removal.
 */
export function BagConfirmDialog({
  confirmation,
  onCancel,
  onConfirm,
  onCloseAutoFocus,
}: {
  confirmation: BagConfirmation | null;
  onCancel: () => void;
  onConfirm: () => void;
  onCloseAutoFocus: (event: Event) => void;
}) {
  // Keeps the text while the dialog fades out after `confirmation` is cleared.
  const [shown, setShown] = useState(confirmation);
  if (confirmation !== null && confirmation !== shown) setShown(confirmation);
  const copy = shown ? copyFor(shown) : null;

  return (
    <AlertDialog
      open={confirmation !== null}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <AlertDialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] gap-6 overflow-y-auto rounded-3xl p-6 shadow-xl ring-0 data-[size=default]:max-w-md data-[size=default]:sm:max-w-md md:p-8"
      >
        <div className="flex flex-col gap-2">
          <AlertDialogTitle className="text-xl font-extrabold tracking-tight text-balance break-words">
            {copy?.title}
          </AlertDialogTitle>
          <AlertDialogDescription>{copy?.description}</AlertDialogDescription>
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AlertDialogCancel className={BUTTON}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className={BUTTON}>
            {copy?.action}
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
