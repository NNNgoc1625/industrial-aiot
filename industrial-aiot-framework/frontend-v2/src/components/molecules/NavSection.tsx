export function NavSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <div className="px-3 pb-2 text-[11px] font-medium tracking-wider text-slate-500 uppercase">{title}</div>
      {children}
    </div>
  );
}
