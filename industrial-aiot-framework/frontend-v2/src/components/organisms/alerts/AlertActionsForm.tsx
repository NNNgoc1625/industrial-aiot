"use client";
import { Ban, CircleCheck, MessageSquarePlus, RotateCcw, UserCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Notice } from "@/components/molecules/Notice";
import { TextField } from "@/components/molecules/TextField";
import { errorMessage } from "@/lib/api/errors";
import type { Alert, AlertStatus } from "@/lib/api/types";
import { useAlertActions } from "@/lib/hooks/useAlerts";

/** Note box + the status buttons allowed from the current status. The note goes with the status change. */
export function AlertActionsForm({ alert }: { alert: Alert }) {
  const [note, setNote] = useState("");
  const { update, note: addNote } = useAlertActions(alert.event_id);
  const busy = update.isPending || addNote.isPending;
  const error = update.error ?? addNote.error;
  const reset = { onSuccess: () => setNote("") };
  const change = (status: AlertStatus) => update.mutate({ status, note: note.trim() || undefined }, reset);
  const open = alert.status === "new" || alert.status === "ack";

  return (
    <div className="mt-5 space-y-2">
      <TextField aria-label="Ghi chú xử lý" multiline rows={2} placeholder="Thêm ghi chú xử lý…" value={note} onChange={setNote} maxLength={1000} />
      <div className="flex flex-wrap gap-2">
        {alert.status === "new" && (
          <Button variant="primary" isDisabled={busy} onPress={() => change("ack")}><UserCheck className="h-4 w-4" />Xác nhận &amp; nhận xử lý</Button>
        )}
        {open && (
          <>
            <Button variant={alert.status === "ack" ? "success" : "secondary"} isDisabled={busy} onPress={() => change("resolved")}>
              <CircleCheck className="h-4 w-4" />Đánh dấu đã xử lý
            </Button>
            <Button isDisabled={busy} onPress={() => change("false_alarm")}><Ban className="h-4 w-4" />Báo nhầm</Button>
          </>
        )}
        {!open && <Button isDisabled={busy} onPress={() => change("new")}><RotateCcw className="h-4 w-4" />Mở lại</Button>}
        <Button variant="ghost" isDisabled={busy || !note.trim()} onPress={() => addNote.mutate(note.trim(), reset)}>
          <MessageSquarePlus className="h-4 w-4" />Chỉ thêm ghi chú
        </Button>
      </div>
      {error && <Notice tone="danger">{errorMessage(error)}</Notice>}
    </div>
  );
}
