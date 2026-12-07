import { cx } from "../../helpers/cx";
import { getSlotContent } from "../../helpers/slots";
import type { CmsComponentProps } from "../../registry";
import type { CmsBlockImageHighlightRow as CmsBlockImageHighlightRowContent } from "../../types";
import { CmsGenericElement } from "../core/CmsGenericElement";
import { FILL_IMAGE, IMAGE_HOVER } from "./editorial";

export function CmsBlockImageHighlightRow({
  content,
  ctx,
  className,
  style,
}: CmsComponentProps<CmsBlockImageHighlightRowContent>) {
  const leftContent = getSlotContent(content, "left");
  const centerContent = getSlotContent(content, "center");
  const rightContent = getSlotContent(content, "right");

  return (
    <div
      className={cx(
        "cms-block-image-highlight-row flex flex-col sm:flex-row justify-start items-start gap-2 md:gap-4 w-full",
        FILL_IMAGE,
        "[&_.cms-element-image]:border-[12px] [&_.cms-element-image]:border-surface-surface",
        className,
      )}
      style={style}
    >
      <div className={cx("w-full sm:flex-1", IMAGE_HOVER)}>
        <CmsGenericElement content={leftContent} ctx={ctx} />
      </div>
      <div className={cx("w-full sm:flex-1", IMAGE_HOVER)}>
        <CmsGenericElement content={centerContent} ctx={ctx} />
      </div>
      <div className={cx("w-full sm:flex-1", IMAGE_HOVER)}>
        <CmsGenericElement content={rightContent} ctx={ctx} />
      </div>
    </div>
  );
}
