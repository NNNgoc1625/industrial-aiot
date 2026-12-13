"use client";
import { useState } from "react";
import { Form } from "react-aria-components";
import { Button } from "@/components/atoms/Button";
import { Modal } from "@/components/molecules/Modal";
import { Notice } from "@/components/molecules/Notice";
import { PasswordField } from "@/components/molecules/PasswordField";
import { errorMessage } from "@/lib/api/errors";
import type { User } from "@/lib/api/types";
import { useResetPassword } from "@/lib/hooks/useUsers";

export function ResetPasswordDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const [password, setPassword] = useState("");
  const reset = useResetPassword();
  return (
    <Modal isOpen onOpenChange={(open) => !open && onClose()} title="Đặt lại mật khẩu" description={`${user.display_name} · ${user.email}`}>
      {reset.isSuccess ? (
        <div className="space-y-4">
          <Notice tone="success">Đã đặt mật khẩu mới. Các phiên đăng nhập cũ của người này đã bị đăng xuất.</Notice>
          <div className="flex justify-end"><Button onPress={onClose}>Đóng</Button></div>
        </div>
      ) : (
        <Form className="space-y-4" onSubmit={(e) => { e.preventDefault(); reset.mutate({ id: user.id, password }); }}>
          <PasswordField label="Mật khẩu mới" hint="Từ 10 đến 128 ký tự. Gửi riêng cho người dùng." isRequired minLength={10} maxLength={128} value={password} onChange={setPassword} autoFocus />
          {reset.error && <Notice tone="danger">{errorMessage(reset.error)}</Notice>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onPress={onClose}>Hủy</Button>
            <Button type="submit" variant="primary" loading={reset.isPending}>Đặt mật khẩu</Button>
          </div>
        </Form>
      )}
    </Modal>
  );
}
