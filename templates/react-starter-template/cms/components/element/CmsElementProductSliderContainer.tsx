"use client";

import { useRef } from "react";
import type { ReactNode } from "react";

import { cx } from "../../helpers/cx";
import type { VerticalAlign } from "../../types";
import { SwSlider } from "../shared/SwSlider";
import { getSlidesToShow, getSsrBreakpoints } from "./sliderLayout";
import { useElementWidth } from "./useElementWidth";

export type CmsElementProductSliderContainerProps = {
  title?: string;
  border?: boolean;
  elMinWidth: number;
  slotCount: number;
  verticalAlign?: VerticalAlign;
  navigation?: boolean;
  autoplay?: boolean;
  children?: ReactNode;
};

export function CmsElementProductSliderContainer({
  title,
  border = false,
  elMinWidth,
  slotCount,
  verticalAlign,
  navigation = false,
  autoplay = false,
  children,
}: CmsElementProductSliderContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(containerRef);
  const slidesToShow = getSlidesToShow(width, slotCount, elMinWidth);
  const ssrBreakpoints = getSsrBreakpoints(slidesToShow, elMinWidth, slotCount);
  const navigationValue = navigation ? "outside" : "";

  return (
    <div ref={containerRef} className="cms-element-product-slider">
      {title ? (
        <h3
          className={cx(
            "pb-8 text-center font-serif text-[clamp(2rem,4vw,3.5rem)] leading-none tracking-[-0.02em] text-surface-on-surface md:pb-10 md:text-left",
            navigation && "md:px-10",
          )}
        >
          {title}
        </h3>
      ) : null}
      <div
        className={
          border ? "border-y border-outline-outline-variant py-8" : undefined
        }
      >
        <SwSlider
          minHeight="450px"
          verticalAlign={verticalAlign || ""}
          displayMode="contain"
          navigationDots={navigationValue}
          navigationArrows={navigationValue}
          gap="0.5rem"
          slidesToShow={slidesToShow}
          slidesToScroll={1}
          autoplay={autoplay}
          ssrBreakpoints={ssrBreakpoints}
        >
          {children}
        </SwSlider>
      </div>
    </div>
  );
}
