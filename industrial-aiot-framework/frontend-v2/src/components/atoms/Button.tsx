"use client";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { Spinner } from "./Spinner";
import { buttonStyles, type ButtonSize, type ButtonVariant } from "./buttonStyles";

interface ButtonProps extends Omit<AriaButtonProps, "className" | "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  loading?: boolean;
  children?: React.ReactNode;
}

export function Button({ variant, size, className, loading, isDisabled, children, ...props }: ButtonProps) {
  return (
    <AriaButton {...props} isDisabled={isDisabled || loading} className={buttonStyles(variant, size, className)}>
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </AriaButton>
  );
}
