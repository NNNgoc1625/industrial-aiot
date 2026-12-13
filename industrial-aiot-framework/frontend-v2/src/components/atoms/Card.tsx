import { cn } from "@/lib/cn";

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <section {...props} className={cn("rounded-xl border border-slate-200 bg-white", className)}>
      {children}
    </section>
  );
}
