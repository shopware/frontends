import type { CSSProperties } from "react";

import { cx } from "../../helpers/cx";

export type SwProductCardSkeletonProps = {
  className?: string;
  style?: CSSProperties;
};

export function SwProductCardSkeleton({
  className,
  style,
}: SwProductCardSkeletonProps) {
  return (
    <div
      className={cx(
        "inline-flex flex-col items-start justify-start self-stretch overflow-hidden p-px w-full",
        className,
      )}
      style={style}
      aria-hidden="true"
    >
      <div className="self-stretch aspect-[3/4] bg-surface-surface-container-low motion-safe:animate-pulse" />

      <div className="flex flex-col gap-2 self-stretch pt-4 motion-safe:animate-pulse">
        <div className="h-3 w-3/4 bg-surface-surface-container" />
        <div className="h-3 w-1/3 bg-surface-surface-container" />
        <div className="mt-3 h-10 border border-outline-outline-variant" />
      </div>
    </div>
  );
}
