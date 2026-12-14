"use client";
import { CheckCircle2 } from "lucide-react";
import { AlertListItem } from "@/components/molecules/AlertListItem";
import { QueryState } from "@/components/molecules/QueryState";
import { EmptyState } from "@/components/molecules/EmptyState";
import type { Alert } from "@/lib/api/types";
import { eventTankId } from "@/lib/domain/eventTypes";
import { useNow } from "@/lib/hooks/useNow";
import { useTankName } from "@/lib/hooks/useTanks";

interface AlertListProps {
  alerts?: Alert[];
  isLoading: boolean;
  error: unknown;
  selectedId?: string | null;
  onSelect: (alert: Alert) => void;
  emptyText?: string;
}

export function AlertList({ alerts = [], isLoading, error, selectedId, onSelect, emptyText = "Không có cảnh báo." }: AlertListProps) {
  const now = useNow(15_000);
  const tankName = useTankName();
  return (
    <QueryState isLoading={isLoading} error={error} isEmpty={!alerts.length} empty={<EmptyState icon={CheckCircle2} title={emptyText} />}>
      <ul className="divide-y divide-slate-100">
        {alerts.map((alert) => (
          <AlertListItem
            key={alert.event_id}
            alert={alert}
            tankName={tankName(alert.source_id, eventTankId(alert.result))}
            now={now}
            selected={alert.event_id === selectedId}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </QueryState>
  );
}
