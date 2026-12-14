"use client";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Dialog, DialogTrigger, Popover } from "react-aria-components";
import { AlertListItem } from "@/components/molecules/AlertListItem";
import { EmptyState } from "@/components/molecules/EmptyState";
import { useAlerts } from "@/lib/hooks/useAlerts";
import { eventTankId } from "@/lib/domain/eventTypes";
import { useNow } from "@/lib/hooks/useNow";
import { useTankName } from "@/lib/hooks/useTanks";

/** Bell with the open alerts (new + in progress) in a popover. */
export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const now = useNow(15_000);
  const tankName = useTankName();
  const { data } = useAlerts({ status: "open", limit: 8 });
  const hasNew = (data?.counts.new ?? 0) > 0;
  return (
    <DialogTrigger isOpen={open} onOpenChange={setOpen}>
      <Button aria-label="Thông báo" className="relative grid h-9 w-9 place-items-center rounded-lg text-slate-600 outline-none data-focus-visible:ring-2 data-focus-visible:ring-brand-500 data-hovered:bg-slate-100">
        <Bell className="h-5 w-5" />
        {hasNew && <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />}
      </Button>
      <Popover placement="bottom end" offset={8} className="w-96 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl outline-none">
        <Dialog aria-label="Thông báo" className="outline-none">
          <div className="flex items-center border-b border-slate-100 px-4 py-3">
            <b className="text-sm">Thông báo</b>
            <span className="ml-2 text-xs text-slate-500">{data?.total ?? 0} chưa xử lý</span>
          </div>
          {data?.items.length ? (
            <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
              {data.items.map((alert) => (
                <AlertListItem
                  key={alert.event_id}
                  alert={alert}
                  tankName={tankName(alert.source_id, eventTankId(alert.result))}
                  now={now}
                  onSelect={() => {
                    setOpen(false);
                    router.push(`/alerts?id=${encodeURIComponent(alert.event_id)}`);
                  }}
                />
              ))}
            </ul>
          ) : (
            <EmptyState title="Không có cảnh báo chưa xử lý" className="py-8" />
          )}
          <Link href="/alerts" onClick={() => setOpen(false)} className="block border-t border-slate-100 py-2.5 text-center text-sm font-medium text-brand-700 hover:bg-slate-50">
            Mở trang cảnh báo
          </Link>
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}
