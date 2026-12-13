import { cn } from "@/lib/cn";

/** Row of filter controls inside a card; wraps on small screens. */
export function FilterBar({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-wrap items-end gap-3 border-b border-slate-100 p-5", className)}>{children}</div>;
}
