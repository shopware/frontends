import { cx } from "../../helpers/cx";
import { getSlotContent } from "../../helpers/slots";
import type { CmsComponentProps } from "../../registry";
import type { CmsBlockImageText as CmsBlockImageTextContent } from "../../types";
import { CmsGenericElement } from "../core/CmsGenericElement";
import { FEATURE_TYPE, IMAGE_HOVER } from "./editorial";

export function CmsBlockImageText({
  content,
  ctx,
  className,
  style,
}: CmsComponentProps<CmsBlockImageTextContent>) {
  const leftContent = getSlotContent(content, "left");
  const rightContent = getSlotContent(content, "right");

  return (
    <div
      className={cx(
        "flex flex-col md:flex-row justify-start items-stretch gap-8 md:gap-12 lg:gap-20 w-full",
        FEATURE_TYPE,
        IMAGE_HOVER,
        className,
      )}
      style={style}
    >
      <div className="w-full md:flex-1 min-w-0 flex flex-col justify-center">
        <CmsGenericElement content={leftContent} ctx={ctx} className="flex-1" />
      </div>
      <div className="w-full md:flex-1 min-w-0 flex flex-col justify-center">
        <CmsGenericElement
          content={rightContent}
          ctx={ctx}
          className="flex-1"
        />
      </div>
    </div>
  );
}
