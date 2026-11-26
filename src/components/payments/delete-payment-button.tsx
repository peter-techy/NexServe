"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { deletePendingPaymentAction } from "@/app/actions/payments";
import { toast } from "sonner";

/** Confirmation trigger and handler to delete a Pending payment link in Finance views. */
export function DeletePaymentButton({
  paymentId,
  amount,
  clientName,
}: {
  paymentId: string;
  amount: number;
  clientName?: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      const res = await deletePendingPaymentAction(paymentId);
      if (res.ok) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message || "Failed to delete pending payment.");
      }
    } catch {
      toast.error("Failed to delete pending payment.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={setOpen}
      title="Delete Pending Payment"
      description={
        <span>
          Are you sure you want to delete this pending payment link for{" "}
          <strong className="text-slate-900">
            ₹{amount.toLocaleString("en-IN")}
          </strong>
          {clientName ? (
            <>
              {" "}
              (<strong className="text-slate-900">{clientName}</strong>)
            </>
          ) : null}
          ? The shareable payment link will stop working and cannot be recovered.
        </span>
      }
      confirmLabel="Delete Payment"
      tone="danger"
      onConfirm={handleConfirm}
      trigger={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isDeleting}
          className="h-7 px-2 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          title="Delete pending payment"
        >
          {isDeleting ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Trash2 className="size-3.5 mr-1" />
          )}
          <span className="text-[11px]">Delete</span>
        </Button>
      }
    />
  );
}
