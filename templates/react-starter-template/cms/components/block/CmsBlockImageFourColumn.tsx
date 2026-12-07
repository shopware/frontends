import { cx } from "../../helpers/cx";
import { getSlotContent } from "../../helpers/slots";
import type { CmsComponentProps } from "../../registry";
import type { CmsBlockImageFourColumn as CmsBlockImageFourColumnContent } from "../../types";
import { CmsGenericElement } from "../core/CmsGenericElement";
import { FILL_IMAGE, IMAGE_HOVER } from "./editorial";

export function CmsBlockImageFourColumn({
  content,
  ctx,
  className,
  style,
}: CmsComponentProps<CmsBlockImageFourColumnContent>) {
  const leftContent = getSlotContent(content, "left");
  const centerLeftContent = getSlotContent(content, "center-left");
  const centerRightContent = getSlotContent(content, "center-right");
  const rightContent = getSlotContent(content, "right");

  return (
    <div
      className={cx(
        "cms-block-image-four-column flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap justify-start items-start gap-2 md:gap-4 w-full",
        FILL_IMAGE,
        className,
      )}
      style={style}
    >
      <div
        className={cx(
          "w-full sm:w-[calc(50%-0.25rem)] md:w-[calc(50%-0.5rem)] lg:flex-1",
          IMAGE_HOVER,
        )}
      >
        <CmsGenericElement content={leftContent} ctx={ctx} />
      </div>
      <div
        className={cx(
          "w-full sm:w-[calc(50%-0.25rem)] md:w-[calc(50%-0.5rem)] lg:flex-1",
          IMAGE_HOVER,
        )}
      >
        <CmsGenericElement content={centerLeftContent} ctx={ctx} />
      </div>
      <div
        className={cx(
          "w-full sm:w-[calc(50%-0.25rem)] md:w-[calc(50%-0.5rem)] lg:flex-1",
          IMAGE_HOVER,
        )}
      >
        <CmsGenericElement content={centerRightContent} ctx={ctx} />
      </div>
      <div
        className={cx(
          "w-full sm:w-[calc(50%-0.25rem)] md:w-[calc(50%-0.5rem)] lg:flex-1",
          IMAGE_HOVER,
        )}
      >
        <CmsGenericElement content={rightContent} ctx={ctx} />
      </div>
    </div>
  );
}
