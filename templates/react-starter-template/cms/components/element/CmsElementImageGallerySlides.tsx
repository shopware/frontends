"use client";

import { Children, useRef, useState } from "react";
import type { ReactNode, TouchEvent } from "react";

import { cx } from "../../helpers/cx";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";

export type CmsElementImageGalleryNavigation =
  | "outside"
  | "inside"
  | "none"
  | "";

export type CmsElementImageGallerySlidesProps = {
  children?: ReactNode;
  minHeight?: string | number;
  navigationArrows?: CmsElementImageGalleryNavigation;
  navigationDots?: CmsElementImageGalleryNavigation;
  portrait?: boolean;
};

const SWIPE_THRESHOLD = 50;

const ARROW_CLASS =
  "w-11 h-11 rounded-full bg-surface-surface/90 text-surface-on-surface flex items-center justify-center pointer-events-auto cursor-pointer motion-safe:transition-opacity disabled:opacity-0 disabled:cursor-default hover:bg-surface-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";

export function CmsElementImageGallerySlides({
  children,
  minHeight,
  navigationArrows,
  navigationDots,
  portrait = false,
}: CmsElementImageGallerySlidesProps) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const [requestedIndex, setCurrentIndex] = useState(0);
  const currentIndex = Math.min(requestedIndex, Math.max(count - 1, 0));
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const navigationArrowsValue = navigationArrows || "inside";
  const navigationDotsValue = navigationDots || "inside";

  function goToSlide(index: number) {
    if (index >= 0 && index < count) {
      setCurrentIndex(index);
    }
  }

  function previous() {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  }

  function next() {
    if (currentIndex < count - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  }

  function onTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.touches[0]?.clientX || 0;
    touchEndX.current = 0;
  }

  function onTouchMove(event: TouchEvent<HTMLDivElement>) {
    touchEndX.current = event.touches[0]?.clientX || 0;
  }

  function onTouchEnd() {
    if (touchEndX.current) {
      const deltaX = touchEndX.current - touchStartX.current;
      if (Math.abs(deltaX) > SWIPE_THRESHOLD) {
        if (deltaX < 0) {
          next();
        } else {
          previous();
        }
      }
    }
    touchStartX.current = 0;
    touchEndX.current = 0;
  }

  const dotsInside = navigationDotsValue !== "outside";
  const progress =
    count > 1 && navigationDotsValue !== "none" ? (
      <div
        className={cx(
          "flex items-center gap-4",
          dotsInside
            ? "absolute inset-x-0 bottom-0 px-4 pb-2 pt-12 bg-linear-to-t from-overlay-dark-highest text-fixed-fixed-on-image"
            : "mt-3 text-surface-on-surface",
        )}
      >
        <div className="flex flex-1 gap-1">
          {slides.map((_, index) => (
            <button
              key={`dot-${index}`}
              type="button"
              className="flex-1 h-6 flex items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              aria-label={`Go to image ${index + 1}`}
              aria-current={index === currentIndex || undefined}
              onClick={() => goToSlide(index)}
            >
              <span
                className={cx(
                  "block w-full bg-current motion-safe:transition-all motion-safe:duration-500 ease-editorial",
                  index === currentIndex ? "h-0.5" : "h-px opacity-50",
                )}
              />
            </button>
          ))}
        </div>
        <p className="text-[0.6875rem] font-medium uppercase tracking-[0.14em] tabular-nums">
          {`${currentIndex + 1} / ${count}`}
        </p>
      </div>
    ) : null;

  return (
    <>
      <div
        className={cx(
          "w-full relative overflow-hidden bg-surface-surface-container touch-pan-y",
          portrait && "aspect-[3/4]",
        )}
        style={{ minHeight }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div
          key={currentIndex}
          className="absolute inset-0 motion-safe:transition-opacity motion-safe:duration-700 ease-editorial starting:opacity-0"
        >
          {slides[currentIndex] ?? null}
        </div>

        {count > 1 && navigationArrowsValue !== "none" ? (
          <div className="absolute inset-0 flex items-center justify-between px-3 sm:px-4 pointer-events-none">
            <button
              type="button"
              className={ARROW_CLASS}
              disabled={currentIndex === 0}
              aria-label="Previous image"
              onClick={previous}
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              className={ARROW_CLASS}
              disabled={currentIndex === count - 1}
              aria-label="Next image"
              onClick={next}
            >
              <ChevronRightIcon className="h-5 w-5" />
            </button>
          </div>
        ) : null}

        {dotsInside ? progress : null}
      </div>

      {dotsInside ? null : progress}
    </>
  );
}
