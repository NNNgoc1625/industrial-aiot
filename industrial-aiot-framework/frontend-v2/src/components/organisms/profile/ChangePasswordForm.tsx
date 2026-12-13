"use client";
import { useState } from "react";
import { Form } from "react-aria-components";
import { Button } from "@/components/atoms/Button";
import { Card } from "@/components/atoms/Card";
import { CardHeader } from "@/components/molecules/CardHeader";
import { Notice } from "@/components/molecules/Notice";
import { PasswordField } from "@/components/molecules/PasswordField";
import { errorMessage } from "@/lib/api/errors";
import { useSessionActions } from "@/lib/hooks/useAccount";

const EMPTY = { current: "", next: "", repeat: "" };

export function ChangePasswordForm() {
  const [form, setForm] = useState(EMPTY);
  const { changePassword } = useSessionActions();
  const mismatch = form.repeat.length > 0 && form.repeat !== form.next;
  const set = (patch: Partial<typeof EMPTY>) => { setForm((f) => ({ ...f, ...patch })); changePassword.reset(); };
  return (
    <Card>
      <CardHeader title="Đổi mật khẩu" subtitle="Các thiết bị khác sẽ bị đăng xuất." />
      <Form
        className="space-y-3 px-5 pb-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!mismatch) changePassword.mutate({ current: form.current, next: form.next }, { onSuccess: () => setForm(EMPTY) });
        }}
      >
        <PasswordField label="Mật khẩu hiện tại" isRequired value={form.current} onChange={(current) => set({ current })} autoComplete="current-password" />
        <PasswordField label="Mật khẩu mới" hint="Từ 10 đến 128 ký tự." isRequired minLength={10} maxLength={128} value={form.next} onChange={(next) => set({ next })} autoComplete="new-password" />
        <PasswordField
          label="Nhập lại mật khẩu mới"
          isRequired
          value={form.repeat}
          onChange={(repeat) => set({ repeat })}
          isInvalid={mismatch}
          errorMessage="Mật khẩu nhập lại không khớp."
          autoComplete="new-password"
        />
        {changePassword.isSuccess && <Notice tone="success">Đã đổi mật khẩu.</Notice>}
        {changePassword.error && <Notice tone="danger">{errorMessage(changePassword.error)}</Notice>}
        <Button type="submit" variant="primary" loading={changePassword.isPending} isDisabled={mismatch}>Cập nhật mật khẩu</Button>
      </Form>
    </Card>
  );
}
