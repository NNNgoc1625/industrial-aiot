"use client";
import { useState } from "react";
import { Form } from "react-aria-components";
import { Button } from "@/components/atoms/Button";
import { Modal } from "@/components/molecules/Modal";
import { Notice } from "@/components/molecules/Notice";
import { PasswordField } from "@/components/molecules/PasswordField";
import { RadioCards } from "@/components/molecules/RadioCards";
import { TextField } from "@/components/molecules/TextField";
import { errorMessage } from "@/lib/api/errors";
import type { NewUser } from "@/lib/api/users";
import type { Role } from "@/lib/api/types";
import { useCreateUser } from "@/lib/hooks/useUsers";

const EMPTY: NewUser = { display_name: "", email: "", password: "", role: "operator" };
const ROLES: { id: Role; label: string; hint: string }[] = [
  { id: "operator", label: "Vận hành", hint: "Xem giám sát, xử lý cảnh báo" },
  { id: "admin", label: "Quản trị viên", hint: "Thêm quản lý tài khoản, ngưỡng" },
];

export function CreateUserDialog({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState(EMPTY);
  const create = useCreateUser();
  const set = (patch: Partial<NewUser>) => setForm((f) => ({ ...f, ...patch }));
  return (
    <Modal isOpen onOpenChange={(open) => !open && onClose()} title="Tạo tài khoản">
      <Form className="space-y-4" onSubmit={(e) => { e.preventDefault(); create.mutate(form, { onSuccess: onClose }); }}>
        <TextField label="Họ tên" placeholder="Nguyễn Văn A" isRequired maxLength={100} value={form.display_name} onChange={(display_name) => set({ display_name })} />
        <TextField label="Email" type="email" placeholder="ten@congty.vn" isRequired value={form.email} onChange={(email) => set({ email })} />
        <PasswordField label="Mật khẩu tạm" hint="Từ 10 đến 128 ký tự." isRequired minLength={10} maxLength={128} value={form.password} onChange={(password) => set({ password })} />
        <RadioCards label="Vai trò" options={ROLES} value={form.role} onChange={(role) => set({ role })} />
        {create.error && <Notice tone="danger">{errorMessage(create.error)}</Notice>}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onPress={onClose}>Hủy</Button>
          <Button type="submit" variant="primary" loading={create.isPending}>Tạo tài khoản</Button>
        </div>
      </Form>
    </Modal>
  );
}
