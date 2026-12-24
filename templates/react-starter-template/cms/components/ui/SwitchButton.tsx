"use client";

import { useId, useState } from "react";
import type { MouseEvent, ReactNode } from "react";

import { cx } from "../../helpers/cx";

export type SwitchButtonProps = {
  name?: string;
  ariaLabel?: string;
  label?: string;
  description?: ReactNode;
  disabled?: boolean;
  checked?: boolean | null;
  onChange?: (checked: boolean) => void;
  children?: ReactNode;
};

export function SwitchButton({
  name,
  ariaLabel,
  label,
  description,
  disabled = false,
  checked,
  onChange,
  children,
}: SwitchButtonProps) {
  const value = !!checked;
  const [previousValue, setPreviousValue] = useState(value);
  const [localChecked, setLocalChecked] = useState(value);
  if (previousValue !== value) {
    setPreviousValue(value);
    setLocalChecked(value);
  }

  const inputName = name ?? "switch-button";
  const inputId = useId();

  const toggleState = (next?: boolean) => {
    if (disabled) return;
    const nextValue = typeof next === "boolean" ? next : !localChecked;
    setLocalChecked(nextValue);
    onChange?.(nextValue);
  };

  const activateByClick = (event: MouseEvent<HTMLSpanElement>) => {
    event.stopPropagation();
    toggleState();
  };

  return (
    <div className="w-full inline-flex flex-col justify-start items-start gap-2">
      <div className="self-stretch inline-flex justify-start items-center gap-3">
        <label
          htmlFor={inputId}
          className={cx(
            "flex-1 flex justify-start items-center gap-1 text-surface-on-surface text-sm font-normal leading-normal cursor-pointer",
            disabled && "cursor-not-allowed",
          )}
        >
          {children ? (
            <span>{children}</span>
          ) : label ? (
            <span>{label}</span>
          ) : null}
        </label>

        <div className="w-9 h-5 relative">
          <span
            className={cx(
              "inline-block cursor-pointer",
              disabled && "cursor-not-allowed",
            )}
          >
            <input
              id={inputId}
              type="checkbox"
              role="switch"
              name={inputName}
              className="sr-only peer"
              checked={localChecked}
              aria-checked={localChecked}
              onChange={() => toggleState()}
              disabled={disabled}
              aria-label={ariaLabel || undefined}
            />
            <span
              aria-hidden="true"
              className={cx(
                "w-9 h-5 relative rounded-full flex-shrink-0 inline-block switch-track cursor-pointer transition-[background-color,box-shadow] duration-300 ease-editorial focus:outline-hidden peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-outline-outline-focus",
                localChecked
                  ? "bg-brand-primary switch-track--on"
                  : "bg-surface-surface-container-highest shadow-[inset_0_0_0_1px_var(--color-outline-outline)]",
              )}
              onClick={activateByClick}
            >
              <span
                className={cx(
                  "w-3.5 h-3.5 rounded-full absolute switch-knob motion-safe:[transition:left_300ms_var(--ease-editorial),background-color_150ms_linear]",
                  localChecked
                    ? "bg-brand-on-primary"
                    : "bg-surface-on-surface-variant",
                )}
                style={{ left: localChecked ? "19px" : "3px", top: "3px" }}
              />
            </span>
          </span>
        </div>
      </div>
      {description && (
        <div className="self-stretch inline-flex justify-start items-center gap-2.5">
          <div className="flex-1 justify-start text-surface-on-surface-variant text-sm font-normal leading-tight">
            {description}
          </div>
        </div>
      )}
    </div>
  );
}
