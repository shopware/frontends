"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ChangeEvent,
  KeyboardEvent,
  MouseEvent as ReactMouseEvent,
} from "react";

import { withTranslationDefaults } from "../../translations";
import type { CmsTranslations } from "../../translations";
import type {
  ListingFilter,
  ListingFilterChangeEvent,
  ListingFilterDisplayMode,
} from "./listingFilterTypes";
import { SwFilterAccordion } from "./SwFilterAccordion";

export type SwFilterPriceProps = {
  filter: ListingFilter;
  selectedFilters: { price?: { min?: number; max?: number } };
  displayMode?: ListingFilterDisplayMode;
  translations?: CmsTranslations;
  onSelectValue: (event: ListingFilterChangeEvent) => void;
};

const defaultTranslations = {
  listing: {
    min: "Min",
    max: "Max",
  },
};

const DEBOUNCE_MS = 500;

type Prices = { min: number; max: number };
type DragType = "min" | "max" | null;

const getClientX = (event: MouseEvent | TouchEvent): number =>
  event instanceof MouseEvent
    ? event.clientX
    : (event.touches.item(0)?.clientX ?? 0);

const toInputNumber = (event: ChangeEvent<HTMLInputElement>): number => {
  const parsed = event.target.valueAsNumber;
  return Number.isFinite(parsed) ? parsed : 0;
};

const getKeyStep = (key: string): number => {
  if (key === "ArrowRight" || key === "ArrowUp") return 1;
  if (key === "ArrowLeft" || key === "ArrowDown") return -1;
  return 0;
};

export function SwFilterPrice({
  filter,
  selectedFilters,
  displayMode = "accordion",
  translations,
  onSelectValue,
}: SwFilterPriceProps) {
  const t = withTranslationDefaults(translations, defaultTranslations);
  const selectedMin = selectedFilters.price?.min;
  const selectedMax = selectedFilters.price?.max;
  const initialPrices = (): Prices => ({
    min: Math.floor(selectedMin ?? filter.min ?? 0),
    max: Math.floor(selectedMax ?? filter.max ?? 0),
  });

  const [prices, setPrices] = useState<Prices>(initialPrices);
  const syncKey = `${selectedMin}|${selectedMax}|${filter.min}|${filter.max}`;
  const [previousSyncKey, setPreviousSyncKey] = useState(syncKey);
  if (previousSyncKey !== syncKey) {
    setPreviousSyncKey(syncKey);
    setPrices(initialPrices());
  }

  const onSelectValueRef = useRef(onSelectValue);
  useEffect(() => {
    onSelectValueRef.current = onSelectValue;
  });

  const pricesRef = useRef(prices);
  useEffect(() => {
    pricesRef.current = prices;
  }, [prices]);

  const timer = useRef<number | undefined>(undefined);
  const changedBounds = useRef<{ min?: boolean; max?: boolean }>({});
  const emitRange = useCallback(() => {
    window.clearTimeout(timer.current);
    const changed = changedBounds.current;
    changedBounds.current = {};
    const { min, max } = pricesRef.current;
    onSelectValueRef.current({
      code: "price",
      value: {
        min: changed.min ? min : undefined,
        max: changed.max ? max : undefined,
      },
    });
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const applyPrices = useCallback(
    (update: (current: Prices) => Prices) => {
      const current = pricesRef.current;
      const next = update(current);
      if (next.min === current.min && next.max === current.max) return;
      pricesRef.current = next;
      setPrices(next);
      if (next.min !== current.min) changedBounds.current.min = true;
      if (next.max !== current.max) changedBounds.current.max = true;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(emitRange, DEBOUNCE_MS);
    },
    [emitRange],
  );

  const onInputBlur = () => {
    const { min, max } = changedBounds.current;
    if (min || max) emitRange();
  };

  const [dragging, setDragging] = useState<DragType>(null);
  const sliderElement = useRef<HTMLDivElement>(null);
  const sliderRect = useRef<DOMRect | null>(null);
  const rangeMin = filter.min ?? 0;
  const rangeMax = filter.max ?? 100;

  const clampThumb = useCallback(
    (type: "min" | "max", value: number) => {
      applyPrices((current) => {
        if (type === "min") {
          return value >= rangeMin && value <= current.max
            ? { ...current, min: value }
            : current;
        }
        return value <= rangeMax && value >= current.min
          ? { ...current, max: value }
          : current;
      });
    },
    [applyPrices, rangeMin, rangeMax],
  );

  useEffect(() => {
    if (!dragging) return;

    const updateSliderValue = (clientX: number) => {
      const rect = sliderRect.current;
      if (!rect) return;
      const percent = Math.min(
        Math.max((clientX - rect.left) / rect.width, 0),
        1,
      );
      clampThumb(
        dragging,
        Math.round(rangeMin + percent * (rangeMax - rangeMin)),
      );
    };

    const onDrag = (event: MouseEvent | TouchEvent) => {
      event.preventDefault();
      updateSliderValue(getClientX(event));
    };
    const stopDrag = () => {
      setDragging(null);
      sliderRect.current = null;
    };

    window.addEventListener("mousemove", onDrag);
    window.addEventListener("mouseup", stopDrag);
    window.addEventListener("touchmove", onDrag, { passive: false });
    window.addEventListener("touchend", stopDrag);
    return () => {
      window.removeEventListener("mousemove", onDrag);
      window.removeEventListener("mouseup", stopDrag);
      window.removeEventListener("touchmove", onDrag);
      window.removeEventListener("touchend", stopDrag);
    };
  }, [dragging, rangeMin, rangeMax, clampThumb]);

  const startDrag = (type: "min" | "max") => {
    setDragging(type);
    sliderRect.current = sliderElement.current?.getBoundingClientRect() ?? null;
  };

  const onMouseDownThumb =
    (type: "min" | "max") => (event: ReactMouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      startDrag(type);
    };

  const onThumbKeyDown =
    (type: "min" | "max") => (event: KeyboardEvent<HTMLButtonElement>) => {
      const step = getKeyStep(event.key);
      if (!step) return;
      event.preventDefault();
      clampThumb(type, (type === "min" ? prices.min : prices.max) + step);
    };

  const span = rangeMax - rangeMin;
  const toPercent = (value: number) =>
    span > 0 ? ((value - rangeMin) / span) * 100 : 0;
  const minPercent = toPercent(prices.min);
  const maxPercent = toPercent(prices.max);
  const widthPercent = maxPercent - minPercent;

  const fieldClass =
    "flex-1 min-w-0 flex flex-col gap-1.5 border-b border-outline-outline focus-within:border-surface-on-surface";
  const inputClass =
    "w-full bg-transparent border-none outline-hidden pb-1.5 text-surface-on-surface text-sm tabular-nums";
  const labelClass =
    "text-surface-on-surface-variant text-[0.6875rem] font-medium uppercase tracking-[0.14em]";
  const thumbClass =
    "absolute top-1/2 -translate-y-1/2 size-3.5 rounded-full bg-surface-on-surface ring-4 ring-surface-surface cursor-pointer touch-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus";

  return (
    <SwFilterAccordion
      label={filter.label}
      displayMode={displayMode}
      panelClassName="self-stretch flex flex-col justify-start items-start gap-2.5"
    >
      <div className="self-stretch flex flex-col justify-start items-start gap-4">
        <div className="self-stretch flex justify-between items-end gap-6">
          <label className={fieldClass}>
            <span className={labelClass}>{t.listing.min}</span>
            <input
              type="number"
              placeholder={t.listing.min}
              aria-label={t.listing.min}
              value={prices.min}
              onChange={(event) => {
                const min = toInputNumber(event);
                applyPrices((current) => ({ ...current, min }));
              }}
              onBlur={onInputBlur}
              className={inputClass}
              min={filter.min}
              max={prices.max}
            />
          </label>
          <label className={fieldClass}>
            <span className={labelClass}>{t.listing.max}</span>
            <input
              type="number"
              placeholder={t.listing.max}
              aria-label={t.listing.max}
              value={prices.max}
              onChange={(event) => {
                const max = toInputNumber(event);
                applyPrices((current) => ({ ...current, max }));
              }}
              onBlur={onInputBlur}
              className={inputClass}
              min={prices.min}
              max={filter.max}
            />
          </label>
        </div>
        <div
          ref={sliderElement}
          className="relative self-stretch h-8 mx-2 flex items-center select-none"
        >
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-px bg-outline-outline" />
          <div
            className="absolute top-1/2 -translate-y-1/2 h-0.5 bg-surface-on-surface"
            style={{ left: `${minPercent}%`, width: `${widthPercent}%` }}
          />
          <button
            type="button"
            aria-label={t.listing.min}
            className={thumbClass}
            style={{ left: `calc(${minPercent}% - 7px)` }}
            onMouseDown={onMouseDownThumb("min")}
            onTouchStart={() => startDrag("min")}
            onKeyDown={onThumbKeyDown("min")}
          />
          <button
            type="button"
            aria-label={t.listing.max}
            className={thumbClass}
            style={{ left: `calc(${maxPercent}% - 7px)` }}
            onMouseDown={onMouseDownThumb("max")}
            onTouchStart={() => startDrag("max")}
            onKeyDown={onThumbKeyDown("max")}
          />
        </div>
      </div>
    </SwFilterAccordion>
  );
}
