import React from "react";
import { Button } from "@/components/ui/button";

export type DeleteAccountModalProps = {
  show: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  deleting?: boolean;
  customerName?: string;
};

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({ show, onCancel, onConfirm, deleting, customerName }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-[#18122B] rounded-2xl shadow-2xl p-8 max-w-sm w-full border border-gray-200 dark:border-white/10">
        <h2 className="text-xl font-bold mb-2 text-center text-[#c72f2f]">Delete Account</h2>
        <p className="text-center text-[#6b5fa0] mb-6">
          Are you sure you want to delete
          {customerName ? <span className="font-semibold text-[#c72f2f]"> {customerName}</span> : null}?
          This action <span className="font-semibold text-[#c72f2f]">cannot be undone</span>.
        </p>
        <div className="flex justify-center gap-4">
          <Button
            variant="outline"
            onClick={onCancel}
            type="button"
            className="px-5 py-2 rounded-lg font-semibold"
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            type="button"
            className="px-5 py-2 rounded-lg font-semibold text-white shadow-lg"
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </div>
    </div>
  );
};
