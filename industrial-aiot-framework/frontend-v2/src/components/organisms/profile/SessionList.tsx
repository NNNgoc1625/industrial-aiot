"use client";
import { Monitor, Smartphone } from "lucide-react";
import { Card } from "@/components/atoms/Card";
import { CardHeader } from "@/components/molecules/CardHeader";
import { Notice } from "@/components/molecules/Notice";
import { QueryState } from "@/components/molecules/QueryState";
import { cn } from "@/lib/cn";
import { errorMessage } from "@/lib/api/errors";
import type { LoginSession } from "@/lib/api/types";
import { describeAgent, formatDate, formatDateTime } from "@/lib/domain/format";
import { useSessionActions, useSessions } from "@/lib/hooks/useAccount";

const isPhone = (agent: string | null) => !!agent && /iPhone|iPad|Android|Mobile/.test(agent);

function SessionRow({ session, onRevoke, busy }: { session: LoginSession; onRevoke: () => void; busy: boolean }) {
  const Icon = isPhone(session.user_agent) ? Smartphone : Monitor;
  return (
    <li className={cn("flex items-center gap-3 rounded-lg border p-3", session.current ? "border-brand-200 bg-brand-50/50" : "border-slate-200")}>
      <Icon className="h-5 w-5 text-slate-500" />
      <div>
        <div className="font-medium">{describeAgent(session.user_agent)}</div>
        <div className="text-xs text-slate-500">Đăng nhập {formatDateTime(session.created_at)} · hết hạn {formatDate(session.expires_at)}</div>
      </div>
      {session.current ? (
        <span className="ml-auto text-xs font-medium text-brand-700">Phiên này</span>
      ) : (
        <button type="button" disabled={busy} onClick={onRevoke} className="ml-auto text-xs font-medium text-red-600 hover:underline disabled:opacity-50">Thu hồi</button>
      )}
    </li>
  );
}

export function SessionList() {
  const { data = [], isLoading, error } = useSessions();
  const { revoke, revokeOthers } = useSessionActions();
  const others = data.filter((s) => !s.current).length;
  return (
    <Card className="lg:col-span-2">
      <CardHeader
        title="Phiên đăng nhập"
        subtitle="Các thiết bị đang đăng nhập bằng tài khoản này"
        actions={others > 0 && (
          <button type="button" disabled={revokeOthers.isPending} onClick={() => revokeOthers.mutate()} className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50">
            Đăng xuất các thiết bị khác
          </button>
        )}
      />
      <div className="px-5 pb-5 text-sm">
        <QueryState isLoading={isLoading} error={error} isEmpty={!data.length} empty="Không có phiên nào.">
          <ul className="space-y-2">
            {data.map((session) => (
              <SessionRow key={session.id} session={session} busy={revoke.isPending} onRevoke={() => revoke.mutate(session.id)} />
            ))}
          </ul>
        </QueryState>
        {(revoke.error || revokeOthers.error) && <Notice tone="danger" className="mt-3">{errorMessage(revoke.error ?? revokeOthers.error)}</Notice>}
      </div>
    </Card>
  );
}
