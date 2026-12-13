"use client";
import { Button } from "@/components/atoms/Button";
import type { ButtonVariant } from "@/components/atoms/buttonStyles";
import { Modal } from "./Modal";
import { Notice } from "./Notice";

interface ConfirmDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  message: React.ReactNode;
  confirmLabel: string;
  variant?: ButtonVariant;
  loading?: boolean;
  error?: string | null;
  onConfirm: () => void;
}

export function ConfirmDialog({ isOpen, onOpenChange, title, message, confirmLabel, variant = "primary", loading, error, onConfirm }: ConfirmDialogProps) {
  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={title}
      footer={
        <>
          <Button onPress={() => onOpenChange(false)}>Hủy</Button>
          <Button variant={variant} loading={loading} onPress={onConfirm}>{confirmLabel}</Button>
        </>
      }
    >
      <div className="space-y-3 text-sm text-slate-600">
        {message}
        {error && <Notice tone="danger">{error}</Notice>}
      </div>
    </Modal>
  );
}
