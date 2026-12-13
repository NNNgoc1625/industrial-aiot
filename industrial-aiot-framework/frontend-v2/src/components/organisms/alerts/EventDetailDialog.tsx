"use client";
import { X } from "lucide-react";
import { Button, Dialog, Modal, ModalOverlay } from "react-aria-components";
import { EventDetail } from "./EventDetail";

/** Event detail in a wide dialog (history table, tank page). */
export function EventDetailDialog({ eventId, onClose }: { eventId: string | null; onClose: () => void }) {
  return (
    <ModalOverlay isOpen={!!eventId} onOpenChange={(open) => !open && onClose()} isDismissable className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink-900/50 p-6 backdrop-blur-[2px]">
      <Modal className="mt-10 w-full max-w-4xl rounded-2xl bg-white shadow-2xl">
        <Dialog aria-label="Chi tiết sự kiện" className="outline-none">
          {eventId && (
            <EventDetail
              eventId={eventId}
              aside={
                <Button slot="close" aria-label="Đóng" className="grid h-8 w-8 place-items-center rounded-lg outline-none data-hovered:bg-slate-100">
                  <X className="h-4 w-4" />
                </Button>
              }
            />
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
