import { cx } from "../../helpers/cx";
import { getSlotContent } from "../../helpers/slots";
import type { CmsComponentProps } from "../../registry";
import type { CmsBlockImageTwoColumn as CmsBlockImageTwoColumnContent } from "../../types";
import { CmsGenericElement } from "../core/CmsGenericElement";
import { FILL_IMAGE, IMAGE_HOVER } from "./editorial";

export function CmsBlockImageTwoColumn({
  content,
  ctx,
  className,
  style,
}: CmsComponentProps<CmsBlockImageTwoColumnContent>) {
  const leftContent = getSlotContent(content, "left");
  const rightContent = getSlotContent(content, "right");

  return (
    <div
      className={cx(
        "cms-block-image-two-column flex flex-col md:flex-row justify-start items-start gap-2 md:gap-4 w-full",
        FILL_IMAGE,
        "[&_.cms-element-image-slider]:w-full",
        className,
      )}
      style={style}
    >
      <div className={cx("w-full md:flex-1 md:min-w-0", IMAGE_HOVER)}>
        <CmsGenericElement content={leftContent} ctx={ctx} />
      </div>
      <div className={cx("w-full md:flex-1 md:min-w-0", IMAGE_HOVER)}>
        <CmsGenericElement content={rightContent} ctx={ctx} />
      </div>
    </div>
  );
}
