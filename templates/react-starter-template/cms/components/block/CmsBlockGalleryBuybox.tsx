import { cx } from "../../helpers/cx";
import { getSlotContent } from "../../helpers/slots";
import type { CmsComponentProps } from "../../registry";
import type { CmsBlockGalleryBuybox as CmsBlockGalleryBuyboxContent } from "../../types";
import { CmsGenericElement } from "../core/CmsGenericElement";

export function CmsBlockGalleryBuybox({
  content,
  ctx,
  className,
  style,
}: CmsComponentProps<CmsBlockGalleryBuyboxContent>) {
  const rightContent = getSlotContent(content, "right");
  const leftContent = getSlotContent(content, "left");

  return (
    <div
      className={cx(
        "w-full flex flex-col lg:flex-row justify-center items-stretch gap-8 lg:gap-16 xl:gap-24 lg:px-0",
        className,
      )}
      style={style}
    >
      <div className="w-full min-w-0 lg:w-3/5">
        <CmsGenericElement content={leftContent} ctx={ctx} />
      </div>
      <div className="w-full min-w-0 lg:w-2/5 lg:pt-4">
        <CmsGenericElement content={rightContent} ctx={ctx} />
      </div>
    </div>
  );
}
