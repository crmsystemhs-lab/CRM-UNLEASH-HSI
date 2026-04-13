import React from "react";
import { Button } from "@/components/ui/button";

export type SignOutModalProps = {
  show: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export const SignOutModal: React.FC<SignOutModalProps> = ({ show, onCancel, onConfirm }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-[#18122B] rounded-2xl shadow-2xl p-8 max-w-sm w-full border border-gray-200 dark:border-white/10">
        <h2 className="text-xl font-bold mb-2 text-center text-[#4c2fc7]">Permission Request</h2>
        <p className="text-center text-[#6b5fa0] mb-6">Are you sure you want to sign out?</p>
        <div className="flex justify-center gap-4">
          <Button
            variant="outline"
            onClick={onCancel}
            type="button"
            className="px-5 py-2 rounded-lg font-semibold"
          >
            Not Now
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            type="button"
            className="px-5 py-2 rounded-lg font-semibold text-white shadow-lg"
          >
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
};
