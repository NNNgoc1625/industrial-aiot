"use client";
import { X } from "lucide-react";
import { Button, Dialog, Heading, Modal as AriaModal, ModalOverlay } from "react-aria-components";
import { cn } from "@/lib/cn";

interface ModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  size?: "md" | "lg" | "xl";
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const widths = { md: "max-w-md", lg: "max-w-xl", xl: "max-w-4xl" };

/** Controlled dialog: title bar with close button, scrollable body, optional footer row of buttons. */
export function Modal({ isOpen, onOpenChange, title, description, size = "md", children, footer }: ModalProps) {
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable className="fixed inset-0 z-50 grid place-items-center bg-ink-900/50 p-4 backdrop-blur-[2px]">
      <AriaModal className={cn("w-full overflow-hidden rounded-2xl bg-white shadow-2xl", widths[size])}>
        <Dialog className="flex max-h-[90vh] flex-col outline-none">
          <header className="flex items-start gap-4 border-b border-slate-200 px-5 py-4">
            <div className="flex-1">
              <Heading slot="title" className="text-base font-semibold text-slate-900">{title}</Heading>
              {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
            </div>
            <Button slot="close" aria-label="Đóng" className="rounded-lg p-1.5 text-slate-400 outline-none data-hovered:bg-slate-100 data-hovered:text-slate-700">
              <X className="h-4 w-4" />
            </Button>
          </header>
          <div className="overflow-y-auto px-5 py-4">{children}</div>
          {footer && <footer className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">{footer}</footer>}
        </Dialog>
      </AriaModal>
    </ModalOverlay>
  );
}
