import { cn } from "@/lib/cn";

/** Main column + fixed-width side column, stacked on narrow screens. */
export function TwoColumn({ main, side, sideWidth = "360px", stickySide, className }: {
  main: React.ReactNode;
  side: React.ReactNode;
  sideWidth?: "340px" | "360px";
  stickySide?: boolean;
  className?: string;
}) {
  const cols = { "340px": "xl:grid-cols-[1fr_340px]", "360px": "xl:grid-cols-[1fr_360px]" }[sideWidth];
  return (
    <div className={cn("grid items-start gap-6", cols, className)}>
      <div className="min-w-0 space-y-6">{main}</div>
      <div className={cn("min-w-0 space-y-4", stickySide && "xl:sticky xl:top-20")}>{side}</div>
    </div>
  );
}
