"use client";

import { useId, useState } from "react";
import type { ChangeEvent, CSSProperties } from "react";

import { cx } from "../../helpers/cx";
import { withTranslationDefaults } from "../../translations";
import type { CmsTranslations } from "../../translations";

export type SwQuantitySelectSize = "small" | "large";

export type SwQuantitySelectProps = {
  value: number;
  onChange: (quantity: number) => void;
  size?: SwQuantitySelectSize;
  steps?: number;
  min?: number;
  max?: number;
  id?: string;
  translations?: CmsTranslations;
  className?: string;
  style?: CSSProperties;
};

const translationDefaults = {
  form: {
    quantitySelect: {
      label: "Quantity",
      increaseButton: "Increase quantity",
      decreaseButton: "Decrease quantity",
    },
  },
};

const SIZE_CLASSES: Record<SwQuantitySelectSize, string> = {
  small: "w-8 h-8",
  large: "w-12 h-12",
};

const STEP_BUTTON_CLASS =
  "flex items-center justify-center text-base font-light cursor-pointer hover:bg-surface-surface-container motion-safe:transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-outline-outline-focus";

export function SwQuantitySelect({
  value,
  onChange,
  size = "large",
  steps,
  min,
  max,
  id,
  translations: translationsInput,
  className,
  style,
}: SwQuantitySelectProps) {
  const translations = withTranslationDefaults(
    translationsInput,
    translationDefaults,
  );
  const generatedId = useId();
  const inputId = id || generatedId;
  const [draft, setDraft] = useState<string | null>(null);

  function increaseQty() {
    setDraft(null);
    onChange(value + 1);
  }

  function decreaseQty() {
    setDraft(null);
    if (value > 1) {
      onChange(value - 1);
    }
  }

  function handleInput(event: ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value;
    const parsed = Number(raw);
    if (raw !== "" && Number.isFinite(parsed)) {
      setDraft(null);
      onChange(parsed);
      return;
    }
    setDraft(raw);
  }

  return (
    <div
      className={cx(
        "inline-flex items-center rounded-sm border border-outline-outline bg-surface-surface text-surface-on-surface",
        className,
      )}
      style={style}
    >
      <button
        type="button"
        className={cx(SIZE_CLASSES[size], STEP_BUTTON_CLASS)}
        onClick={decreaseQty}
        aria-label={translations.form.quantitySelect.decreaseButton}
      >
        <span aria-hidden="true">−</span>
      </button>
      <label htmlFor={inputId} className="sr-only">
        {translations.form.quantitySelect.label}
      </label>
      <input
        id={inputId}
        type="number"
        value={draft ?? value}
        min={min}
        max={max}
        step={steps}
        onChange={handleInput}
        onBlur={() => setDraft(null)}
        data-testid="product-quantity"
        className={cx(
          SIZE_CLASSES[size],
          "bg-transparent text-center text-sm font-medium tabular-nums appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-outline-outline-focus",
        )}
        aria-label={translations.form.quantitySelect.label}
      />
      <button
        type="button"
        className={cx(SIZE_CLASSES[size], STEP_BUTTON_CLASS)}
        onClick={increaseQty}
        aria-label={translations.form.quantitySelect.increaseButton}
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}
