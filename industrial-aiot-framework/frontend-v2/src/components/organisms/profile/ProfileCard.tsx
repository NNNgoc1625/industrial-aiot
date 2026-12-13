"use client";
import { LogOut } from "lucide-react";
import { Avatar } from "@/components/atoms/Avatar";
import { Button } from "@/components/atoms/Button";
import { Card } from "@/components/atoms/Card";
import { CardHeader } from "@/components/molecules/CardHeader";
import { RoleBadge } from "@/components/molecules/RoleBadge";
import type { User } from "@/lib/api/types";
import { useLogout } from "@/lib/hooks/useAuth";

export function ProfileCard({ user }: { user: User }) {
  const logout = useLogout();
  return (
    <Card>
      <CardHeader title="Thông tin tài khoản" />
      <div className="flex flex-wrap items-center gap-4 px-5 pb-5">
        <Avatar name={user.display_name} look="solid" size="lg" />
        <div className="min-w-0">
          <div className="font-semibold text-slate-900">{user.display_name}</div>
          <div className="text-sm text-slate-500">{user.email}</div>
          <div className="mt-1"><RoleBadge role={user.role} /></div>
        </div>
        <Button className="ml-auto" loading={logout.isPending} onPress={() => logout.mutate()}>
          <LogOut className="h-4 w-4" />Đăng xuất
        </Button>
      </div>
    </Card>
  );
}
