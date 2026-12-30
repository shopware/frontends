import { cx } from "../../helpers/cx";
import { getSlotContent } from "../../helpers/slots";
import type { CmsComponentProps } from "../../registry";
import type { CmsBlockTextHero as CmsBlockTextHeroContent } from "../../types";
import { CmsGenericElement } from "../core/CmsGenericElement";
import { HERO_TYPE } from "./editorial";

export function CmsBlockTextHero({
  content,
  ctx,
  className,
  style,
}: CmsComponentProps<CmsBlockTextHeroContent>) {
  const slotContent = getSlotContent(content, "content");

  return (
    <CmsGenericElement
      content={slotContent}
      ctx={ctx}
      className={cx(
        "py-16 md:py-28",
        HERO_TYPE,
        "motion-safe:animate-rise",
        className,
      )}
      style={style}
    />
  );
}
