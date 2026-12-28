import { cx } from "../../helpers/cx";
import { getSlotContent } from "../../helpers/slots";
import type { CmsComponentProps } from "../../registry";
import type { CmsBlockImageTextCover as CmsBlockImageTextCoverContent } from "../../types";
import { CmsGenericElement } from "../core/CmsGenericElement";
import { FEATURE_TYPE, FILL_IMAGE, KEN_BURNS, RISE_TEXT } from "./editorial";

export function CmsBlockImageTextCover({
  content,
  ctx,
  className,
  style,
}: CmsComponentProps<CmsBlockImageTextCoverContent>) {
  const leftContent = getSlotContent(content, "left");
  const rightContent = getSlotContent(content, "right");

  return (
    <article
      className={cx(
        "cms-block-image-text-cover grid w-full items-stretch md:grid-cols-2",
        "[&_.cms-element-text]:px-6 [&_.cms-element-text]:py-12 md:[&_.cms-element-text]:px-12 md:[&_.cms-element-text]:py-20 lg:[&_.cms-element-text]:px-20",
        FILL_IMAGE,
        KEN_BURNS,
        FEATURE_TYPE,
        RISE_TEXT,
        className,
      )}
      style={style}
    >
      <div className="flex min-w-0 flex-col justify-center">
        <CmsGenericElement content={leftContent} ctx={ctx} />
      </div>
      <div className="flex min-w-0 flex-col justify-center">
        <CmsGenericElement content={rightContent} ctx={ctx} />
      </div>
    </article>
  );
}
