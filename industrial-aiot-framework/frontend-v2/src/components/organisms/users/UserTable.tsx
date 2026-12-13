"use client";
import { createColumnHelper } from "@tanstack/react-table";
import { useMemo } from "react";
import { Avatar } from "@/components/atoms/Avatar";
import { RoleBadge } from "@/components/molecules/RoleBadge";
import { ServiceStatus } from "@/components/molecules/ServiceStatus";
import type { User } from "@/lib/api/types";
import { formatDate } from "@/lib/domain/format";
import { DataTable } from "../DataTable";
import { UserActions } from "./UserActions";

const col = createColumnHelper<User>();

export function UserTable({ users, meId }: { users: User[]; meId: string }) {
  const columns = useMemo(
    () => [
      col.accessor("display_name", {
        header: "Người dùng",
        cell: (c) => {
          const user = c.row.original;
          return (
            <div className="flex items-center gap-3">
              <Avatar name={user.display_name} look={user.is_active ? "soft" : "muted"} />
              <div>
                <div className="font-medium">
                  {user.display_name}
                  {user.id === meId && <span className="ml-1 text-xs font-normal text-slate-400">(bạn)</span>}
                </div>
                <div className="text-xs text-slate-500">{user.email}</div>
              </div>
            </div>
          );
        },
      }),
      col.accessor("role", { header: "Vai trò", cell: (c) => <RoleBadge role={c.getValue()} /> }),
      col.accessor("is_active", { header: "Trạng thái", cell: (c) => <ServiceStatus ok={c.getValue()} failText="Đã khóa" /> }),
      col.accessor("created_at", { header: "Ngày tạo", meta: { className: "text-slate-500" }, cell: (c) => formatDate(c.getValue()) }),
      col.display({
        id: "actions",
        header: "Thao tác",
        meta: { align: "right" },
        cell: (c) => (c.row.original.id === meId ? null : <UserActions user={c.row.original} />),
      }),
    ],
    [meId],
  );
  return (
    <DataTable data={users} columns={columns} rowKey={(u) => u.id} rowClassName={(u) => (u.is_active ? "text-slate-900" : "text-slate-400")} />
  );
}
