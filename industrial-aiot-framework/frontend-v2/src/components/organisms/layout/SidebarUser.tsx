import { ChevronsUpDown } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/atoms/Avatar";
import type { User } from "@/lib/api/types";
import { ROLE_LABEL } from "@/lib/domain/roles";

export function SidebarUser({ user }: { user: User }) {
  return (
    <Link href="/profile" className="m-3 flex items-center gap-3 rounded-xl bg-white/5 p-3 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-brand-500">
      <Avatar name={user.display_name} look="solid" size="md" />
      <div className="min-w-0">
        <div className="truncate text-sm text-white">{user.display_name}</div>
        <div className="text-[11px] text-slate-500">{ROLE_LABEL[user.role]}</div>
      </div>
      <ChevronsUpDown className="ml-auto h-4 w-4 text-slate-500" />
    </Link>
  );
}
