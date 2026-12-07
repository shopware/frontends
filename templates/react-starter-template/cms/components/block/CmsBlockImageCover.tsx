import { cx } from "../../helpers/cx";
import { getSlotContent } from "../../helpers/slots";
import type { CmsComponentProps } from "../../registry";
import type { CmsBlockImageCover as CmsBlockImageCoverContent } from "../../types";
import { CmsGenericElement } from "../core/CmsGenericElement";
import { KEN_BURNS } from "./editorial";

export function CmsBlockImageCover({
  content,
  ctx,
  className,
  style,
}: CmsComponentProps<CmsBlockImageCoverContent>) {
  const cmsContent = getSlotContent(content, "image");

  return (
    <div
      className={cx("cms-block-image-cover", KEN_BURNS, className)}
      style={style}
    >
      {cmsContent && <CmsGenericElement content={cmsContent} ctx={ctx} />}
    </div>
  );
}
