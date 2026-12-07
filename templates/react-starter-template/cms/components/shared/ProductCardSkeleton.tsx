import type { CmsConfig } from "../../context";
import { cx } from "../../helpers/cx";
import { getImagePlaceholder } from "../../helpers/imagePlaceholder";

export type ProductCardSkeletonProps = {
  ctx?: { config: Pick<CmsConfig, "imagePlaceholder"> };
  className?: string;
};

export function ProductCardSkeleton({
  ctx,
  className,
}: ProductCardSkeletonProps) {
  const placeholderSvg = getImagePlaceholder(
    ctx?.config.imagePlaceholder.color,
  );

  return (
    <div
      role="status"
      className={cx(
        "p-px flex flex-col justify-start items-start overflow-hidden",
        className,
      )}
    >
      <div className="self-stretch relative overflow-hidden aspect-[3/4] bg-surface-surface-container-low motion-safe:animate-pulse">
        <img
          src={placeholderSvg}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="w-full pt-4 flex flex-col gap-2 motion-safe:animate-pulse">
        <div className="h-3 bg-surface-surface-container w-3/4" />
        <div className="h-3 bg-surface-surface-container w-1/3" />
        <div className="mt-3 h-10 border border-outline-outline-variant" />
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
