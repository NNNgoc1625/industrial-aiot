import Link from "next/link";
import { buttonStyles, type ButtonSize, type ButtonVariant } from "./buttonStyles";

interface LinkButtonProps extends React.ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function LinkButton({ variant, size, className, ...props }: LinkButtonProps) {
  return <Link {...props} className={buttonStyles(variant, size, className as string | undefined)} />;
}
