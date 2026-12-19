"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Sidebar } from "@/components/organisms/layout/Sidebar";
import { Topbar } from "@/components/organisms/layout/Topbar";
import type { User } from "@/lib/api/types";

/** Signed-in layout: dark sidebar, sticky top bar, page content. Below md the sidebar is a drawer opened from the top bar. */
export function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  // Close the drawer after navigating.
  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <div className="flex min-h-screen">
      <Sidebar user={user} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar menuOpen={menuOpen} onMenu={() => setMenuOpen(true)} />
        <main className="flex-1 p-4 md:p-6"><div className="animate-fade-in">{children}</div></main>
      </div>
    </div>
  );
}
