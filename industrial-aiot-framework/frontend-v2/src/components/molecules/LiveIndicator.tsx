"use client";
import { Dot } from "@/components/atoms/Dot";
import { formatAgo } from "@/lib/domain/format";
import { useNow } from "@/lib/hooks/useNow";

/** "Trực tiếp · cập nhật 2 giây trước"; turns grey when data is older than `staleAfterS`. */
export function LiveIndicator({ updatedAt, staleAfterS = 15 }: { updatedAt?: number; staleAfterS?: number }) {
  const now = useNow();
  const stale = !updatedAt || now - updatedAt > staleAfterS * 1000;
  return (
    <span className="inline-flex items-center gap-2 text-xs text-slate-500">
      <Dot tone={stale ? "neutral" : "success"} pulse={!stale} />
      {stale ? "Mất cập nhật" : "Trực tiếp"}
      {updatedAt ? <span className="text-slate-400">· {formatAgo(updatedAt, now)}</span> : null}
    </span>
  );
}
