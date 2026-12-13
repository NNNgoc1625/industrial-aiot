"use client";
import { useState } from "react";
import { Form } from "react-aria-components";
import { Button } from "@/components/atoms/Button";
import { Notice } from "@/components/molecules/Notice";
import { PasswordField } from "@/components/molecules/PasswordField";
import { TextField } from "@/components/molecules/TextField";
import { errorMessage } from "@/lib/api/errors";
import { useLogin } from "@/lib/hooks/useAuth";

export function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin();
  return (
    <Form className="w-full max-w-sm" onSubmit={(e) => { e.preventDefault(); login.mutate({ email, password }, { onSuccess }); }}>
      <h2 className="text-2xl font-semibold">Đăng nhập</h2>
      <p className="mt-1 text-sm text-slate-500">Dùng tài khoản do quản trị viên cấp.</p>
      <div className="mt-8 space-y-4">
        <TextField label="Email" type="email" autoComplete="username" isRequired autoFocus value={email} onChange={setEmail} />
        <PasswordField label="Mật khẩu" autoComplete="current-password" isRequired value={password} onChange={setPassword} />
      </div>
      {login.error && <Notice tone="danger" className="mt-4">{errorMessage(login.error, "Không đăng nhập được.")}</Notice>}
      <Button type="submit" variant="primary" loading={login.isPending} className="mt-6 w-full justify-center">Đăng nhập</Button>
      <p className="mt-6 text-xs text-slate-400">Quên mật khẩu? Liên hệ quản trị viên để đặt lại.</p>
    </Form>
  );
}
