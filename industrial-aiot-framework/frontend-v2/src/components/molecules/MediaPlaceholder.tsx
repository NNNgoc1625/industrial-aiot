import type { LucideIcon } from "lucide-react";

/** Dashed box in place of an image or clip that is not available (pending, expired, never recorded). */
export function MediaPlaceholder({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div className="grid aspect-video place-items-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 text-center text-sm text-slate-500">
      <div>
        <Icon className="mx-auto mb-2 h-5 w-5 text-slate-400" />
        {children}
      </div>
    </div>
  );
}
