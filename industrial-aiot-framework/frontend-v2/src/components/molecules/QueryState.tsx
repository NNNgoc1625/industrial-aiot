import { Skeleton } from "@/components/atoms/Skeleton";
import { errorMessage } from "@/lib/api/errors";
import { EmptyState } from "./EmptyState";
import { Notice } from "./Notice";

/** Loading / error / empty placeholder shared by every list and table. Renders children when there is data. */
export function QueryState({ isLoading, error, isEmpty, empty, rows = 4, children }: {
  isLoading: boolean;
  error: unknown;
  isEmpty: boolean;
  empty: React.ReactNode;
  rows?: number;
  children: React.ReactNode;
}) {
  if (isLoading) {
    return <div className="space-y-2 p-5">{Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-10" />)}</div>;
  }
  if (error) return <div className="p-5"><Notice tone="danger">{errorMessage(error)}</Notice></div>;
  if (isEmpty) return typeof empty === "string" ? <EmptyState title={empty} /> : <>{empty}</>;
  return <>{children}</>;
}
