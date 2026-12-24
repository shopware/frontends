"use client";

import { cx } from "../../helpers/cx";

export type CheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  id?: string;
  label?: string;
  description?: string;
  disabled?: boolean;
};

export function Checkbox({
  checked,
  onChange,
  id,
  label,
  description,
  disabled = false,
}: CheckboxProps) {
  const input = (
    <span
      className={cx(
        "relative inline-flex size-4 shrink-0",
        (label || description) && "mt-1",
      )}
    >
      <input
        id={id}
        className="peer size-4 cursor-pointer appearance-none rounded-none border border-outline-outline bg-surface-surface transition-colors duration-200 ease-editorial checked:border-brand-primary checked:bg-brand-primary hover:border-surface-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus disabled:cursor-not-allowed disabled:opacity-50"
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
      />
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="pointer-events-none absolute inset-0 hidden size-4 text-brand-on-primary peer-checked:block"
      >
        <path d="M3.5 8.5l3 3 6-7" />
      </svg>
    </span>
  );

  if (!label && !description) return input;

  return (
    <label className="flex cursor-pointer items-start gap-3">
      {input}
      <div>
        {label && (
          <p
            className={
              disabled
                ? "text-surface-on-surface-disabled"
                : "text-surface-on-surface"
            }
          >
            {label}
          </p>
        )}
        {description && (
          <p
            className={cx(
              "text-sm",
              disabled
                ? "text-surface-on-surface-disabled"
                : "text-surface-on-surface-variant",
            )}
          >
            {description}
          </p>
        )}
      </div>
    </label>
  );
}
