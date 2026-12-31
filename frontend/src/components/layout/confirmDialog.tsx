import { useState, type ReactElement, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";

type ConfirmDialogProps = {
  onConfirm: () => void | Promise<unknown>;
  title?: ReactNode;
  description?: ReactNode;
  confirmLabel?: ReactNode;
  variant?: "default" | "destructive";
} & (
  | { children: ReactElement; open?: never; onOpenChange?: never }
  | { children?: never; open: boolean; onOpenChange: (open: boolean) => void }
);

export default function ConfirmDialog({
  children,
  open,
  onOpenChange,
  onConfirm,
  title,
  description,
  confirmLabel,
  variant = "default"
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  const [internalOpen, setInternalOpen] = useState(false);
  const [state, setState] = useState<"idle" | "pending" | "error">("idle");
  const setOpen = onOpenChange ?? setInternalOpen;
  const isPending = state === "pending";

  async function handleConfirm() {
    setState("pending");
    try {
      await onConfirm();
      setState("idle");
      setOpen(false);
    } catch {
      setState("error");
    }
  }

  return (
    <Dialog
      open={open ?? internalOpen}
      onOpenChange={(open, details) => {
        if (isPending) {
          details.cancel();
          return;
        }
        setState("idle");
        setOpen(open);
      }}
    >
      {children && <DialogTrigger render={children} className="bg-transparent" />}
      <DialogContent forceOverlay showCloseButton={false} className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title ?? t("common:confirmDialog.title")}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {state === "error" && (
          <p role="alert" className="text-sm text-destructive">
            {t("errors:genericError")}
          </p>
        )}
        <DialogFooter>
          <DialogClose disabled={isPending} render={<Button variant="outline" />}>
            {t("common:actions.cancel")}
          </DialogClose>
          <Button type="button" variant={variant} disabled={isPending} onClick={handleConfirm}>
            {isPending && <Spinner aria-hidden="true" />}
            {confirmLabel ?? t("common:actions.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
