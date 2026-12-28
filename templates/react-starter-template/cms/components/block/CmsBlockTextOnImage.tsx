import { cx } from "../../helpers/cx";
import { getSlotContent } from "../../helpers/slots";
import type { CmsComponentProps } from "../../registry";
import type { CmsBlockTextOnImage as CmsBlockTextOnImageContent } from "../../types";
import { CmsGenericElement } from "../core/CmsGenericElement";
import { HERO_TYPE, RISE_TEXT } from "./editorial";

export function CmsBlockTextOnImage({
  content,
  ctx,
  className,
  style,
}: CmsComponentProps<CmsBlockTextOnImageContent>) {
  const slotContent = getSlotContent(content, "content");
  const onImage = !!content.backgroundMedia?.url;

  return (
    <div
      className={cx(
        "cms-block-text-on-image bg-cover bg-bottom bg-no-repeat relative",
        onImage
          ? "isolate flex min-h-[min(85vh,56rem)] flex-col justify-center px-6 py-24 text-fixed-fixed-on-image md:px-16 before:absolute before:inset-0 before:-z-10 before:bg-overlay-dark-highest/80 before:content-[''] [&_a]:text-fixed-fixed-on-image"
          : "min-h-[500px] py-20",
        onImage && HERO_TYPE,
        onImage && RISE_TEXT,
        className,
      )}
      style={style}
    >
      {slotContent && <CmsGenericElement content={slotContent} ctx={ctx} />}
    </div>
  );
}
