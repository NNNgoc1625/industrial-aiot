"use client";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Button, Input, TextField as AriaTextField, type TextFieldProps } from "react-aria-components";
import { FieldHelp, FieldLabel } from "./FieldLabel";
import { controlStyles } from "./fieldStyles";

/** Password input with a show/hide toggle. */
export function PasswordField({ label, hint, placeholder, errorMessage, ...props }: Omit<TextFieldProps, "type" | "className"> & { label: string; hint?: string; placeholder?: string; errorMessage?: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <AriaTextField {...props} type={visible ? "text" : "password"} className="block">
      <FieldLabel label={label} />
      <div className="relative">
        <Input placeholder={placeholder} className={controlStyles("pr-10")} />
        <Button
          aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          onPress={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-0 grid w-10 place-items-center text-slate-400 outline-none data-focus-visible:text-brand-700 data-hovered:text-slate-700"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
      </div>
      <FieldHelp hint={hint} error={errorMessage} />
    </AriaTextField>
  );
}
