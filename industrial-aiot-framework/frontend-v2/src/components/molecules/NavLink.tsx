"use client";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

interface NavLinkProps {
  href: string;
  active: boolean;
  icon?: LucideIcon;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  children: React.ReactNode;
}

/** Sidebar link on the dark ink background. */
export function NavLink({ href, active, icon: Icon, leading, trailing, children }: NavLinkProps) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 outline-none hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-brand-500",
        active && "bg-brand-500/15 text-white",
      )}
    >
      {Icon && <Icon className={cn("h-4 w-4", active && "text-teal-400")} />}
      {leading}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {trailing}
    </Link>
  );
}
