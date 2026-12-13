"use client";
import { ShieldOff } from "lucide-react";
import { EmptyState } from "@/components/molecules/EmptyState";
import { UserDirectory } from "@/components/organisms/users/UserDirectory";
import { isAdmin } from "@/lib/domain/roles";
import { useCurrentUser } from "@/lib/hooks/useCurrentUser";

export default function UsersPage() {
  const me = useCurrentUser();
  if (!isAdmin(me)) return <EmptyState icon={ShieldOff} title="Bạn không có quyền xem trang này" hint="Chỉ quản trị viên quản lý tài khoản." />;
  return <UserDirectory meId={me.id} />;
}
