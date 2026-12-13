"use client";
import { Input, TextArea, TextField as AriaTextField, type TextFieldProps as AriaTextFieldProps } from "react-aria-components";
import { cn } from "@/lib/cn";
import { FieldHelp, FieldLabel } from "./FieldLabel";
import { controlStyles } from "./fieldStyles";

interface TextFieldProps extends Omit<AriaTextFieldProps, "className"> {
  label?: string;
  hint?: string;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  className?: string;
}

export function TextField({ label, hint, placeholder, multiline, rows = 3, className, ...props }: TextFieldProps) {
  return (
    <AriaTextField {...props} className={cn("block", className)}>
      <FieldLabel label={label} />
      {multiline ? (
        <TextArea rows={rows} placeholder={placeholder} className={controlStyles("resize-y", true)} />
      ) : (
        <Input placeholder={placeholder} className={controlStyles()} />
      )}
      <FieldHelp hint={hint} />
    </AriaTextField>
  );
}
