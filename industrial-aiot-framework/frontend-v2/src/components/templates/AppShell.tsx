import { Sidebar } from "@/components/organisms/layout/Sidebar";
import { Topbar } from "@/components/organisms/layout/Topbar";
import type { User } from "@/lib/api/types";

/** Signed-in layout: dark sidebar, sticky top bar, page content. */
export function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar user={user} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 p-6"><div className="animate-fade-in">{children}</div></main>
      </div>
    </div>
  );
}
