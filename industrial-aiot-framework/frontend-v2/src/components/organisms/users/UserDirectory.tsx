"use client";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Card } from "@/components/atoms/Card";
import { CardHeader } from "@/components/molecules/CardHeader";
import { Pagination } from "@/components/molecules/Pagination";
import { QueryState } from "@/components/molecules/QueryState";
import { SearchField } from "@/components/molecules/SearchField";
import { Select } from "@/components/molecules/Select";
import type { Role } from "@/lib/api/types";
import { useDebounced } from "@/lib/hooks/useDebounced";
import { useUsers } from "@/lib/hooks/useUsers";
import { ALL, filterValue } from "../TankFilterSelects";
import { CreateUserDialog } from "./CreateUserDialog";
import { UserTable } from "./UserTable";

const PAGE = 20;
const ROLE_OPTIONS = [{ id: ALL, label: "Mọi vai trò" }, { id: "admin", label: "Quản trị viên" }, { id: "operator", label: "Vận hành" }];
const STATUS_OPTIONS = [{ id: ALL, label: "Mọi trạng thái" }, { id: "true", label: "Hoạt động" }, { id: "false", label: "Đã khóa" }];

export function UserDirectory({ meId }: { meId: string }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState(ALL);
  const [active, setActive] = useState(ALL);
  const [page, setPage] = useState(0);
  const [creating, setCreating] = useState(false);
  const q = useDebounced(query.trim());
  const status = filterValue(active);
  const { data, isLoading, error } = useUsers({
    q: q || undefined,
    role: filterValue(role) as Role | undefined,
    active: status === undefined ? undefined : status === "true",
    limit: PAGE,
    offset: page * PAGE,
  });
  const reset = <T,>(setter: (v: T) => void) => (v: T) => { setter(v); setPage(0); };

  return (
    <Card>
      <CardHeader
        title="Tài khoản"
        subtitle="Chỉ quản trị viên thấy trang này"
        actions={<Button variant="primary" onPress={() => setCreating(true)}><UserPlus className="h-4 w-4" />Tạo tài khoản</Button>}
      />
      <div className="flex flex-wrap items-center gap-3 px-5 pb-3">
        <SearchField className="w-72" placeholder="Tìm theo tên hoặc email" value={query} onChange={reset(setQuery)} />
        <Select ariaLabel="Vai trò" className="w-44" options={ROLE_OPTIONS} value={role} onChange={reset(setRole)} />
        <Select ariaLabel="Trạng thái" className="w-44" options={STATUS_OPTIONS} value={active} onChange={reset(setActive)} />
      </div>
      <QueryState isLoading={isLoading} error={error} isEmpty={!data?.items.length} empty="Không có tài khoản phù hợp.">
        <UserTable users={data?.items ?? []} meId={meId} />
      </QueryState>
      <Pagination page={page} pageSize={PAGE} total={data?.total ?? 0} onPage={setPage} />
      {creating && <CreateUserDialog onClose={() => setCreating(false)} />}
    </Card>
  );
}
