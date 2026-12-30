import type { ComponentProps } from "react";

import { cx } from "../../helpers/cx";

export type IconButtonVariant =
  | "primary"
  | "secondary"
  | "tertiary"
  | "outline"
  | "ghost";

export type IconButtonProps = Omit<ComponentProps<"button">, "type"> & {
  variant?: IconButtonVariant;
  type?: "button" | "submit" | "reset";
};

const BASE_CLASS =
  "inline-flex items-center justify-center rounded-full transition-colors duration-300 ease-editorial focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus";

const STYLES: Record<IconButtonVariant, string> = {
  primary:
    "bg-brand-primary hover:bg-brand-primary-hover text-brand-on-primary",
  secondary:
    "bg-brand-secondary hover:bg-brand-secondary-hover text-brand-on-secondary",
  tertiary:
    "bg-brand-tertiary hover:bg-brand-tertiary-hover text-brand-on-tertiary",
  outline:
    "border border-brand-primary text-brand-primary bg-transparent hover:bg-brand-primary hover:text-brand-on-primary",
  ghost: "bg-transparent hover:bg-surface-surface-container",
};

export function IconButton({
  variant = "primary",
  type = "button",
  disabled,
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled}
      className={cx(
        BASE_CLASS,
        STYLES[variant],
        disabled &&
          "bg-surface-on-surface-disabled text-surface-surface-disabled",
        variant !== "ghost" && "w-10 h-10",
        className,
      )}
    >
      {children}
    </button>
  );
}
