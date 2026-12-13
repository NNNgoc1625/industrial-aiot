import { Spinner } from "@/components/atoms/Spinner";

/** Centered spinner or message while the session is checked. */
export function FullScreenState({ children }: { children?: React.ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-100 text-sm text-slate-500">
      {children ?? <Spinner className="h-6 w-6 text-brand-700" />}
    </div>
  );
}
