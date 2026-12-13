"use client";
import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog";
import { errorMessage } from "@/lib/api/errors";
import type { User } from "@/lib/api/types";
import { ROLE_LABEL } from "@/lib/domain/roles";
import { useUpdateUser } from "@/lib/hooks/useUsers";
import { ResetPasswordDialog } from "./ResetPasswordDialog";

type Pending = "role" | "lock" | "password" | null;

/** Row buttons: change role, reset password, lock/unlock; each confirmed in a dialog. */
export function UserActions({ user }: { user: User }) {
  const [pending, setPending] = useState<Pending>(null);
  const update = useUpdateUser();
  const close = () => { setPending(null); update.reset(); };
  const nextRole = user.role === "admin" ? "operator" : "admin";
  const run = (data: Partial<User>) => update.mutate({ id: user.id, ...data }, { onSuccess: close });

  return (
    <div className="inline-flex gap-1">
      <Button size="sm" onPress={() => setPending("role")}>Đổi vai trò</Button>
      <Button size="sm" onPress={() => setPending("password")}>Đặt lại mật khẩu</Button>
      <Button size="sm" variant={user.is_active ? "danger" : "secondary"} onPress={() => setPending("lock")}>
        {user.is_active ? "Khóa" : "Mở khóa"}
      </Button>
      {pending === "password" && <ResetPasswordDialog user={user} onClose={close} />}
      <ConfirmDialog
        isOpen={pending === "role"}
        onOpenChange={(open) => !open && close()}
        title="Đổi vai trò"
        message={<>Đổi <b>{user.display_name}</b> thành <b>{ROLE_LABEL[nextRole]}</b>?</>}
        confirmLabel="Đổi vai trò"
        loading={update.isPending}
        error={update.error ? errorMessage(update.error) : null}
        onConfirm={() => run({ role: nextRole })}
      />
      <ConfirmDialog
        isOpen={pending === "lock"}
        onOpenChange={(open) => !open && close()}
        title={user.is_active ? "Khóa tài khoản" : "Mở khóa tài khoản"}
        message={user.is_active
          ? <>Khóa <b>{user.display_name}</b>? Người này bị đăng xuất khỏi mọi thiết bị và không đăng nhập được nữa.</>
          : <>Mở khóa <b>{user.display_name}</b>?</>}
        confirmLabel={user.is_active ? "Khóa" : "Mở khóa"}
        variant={user.is_active ? "danger" : "primary"}
        loading={update.isPending}
        error={update.error ? errorMessage(update.error) : null}
        onConfirm={() => run({ is_active: !user.is_active })}
      />
    </div>
  );
}
