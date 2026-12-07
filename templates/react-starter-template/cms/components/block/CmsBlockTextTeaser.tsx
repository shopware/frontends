import { cx } from "../../helpers/cx";
import type { CmsComponentProps } from "../../registry";
import type { CmsBlockTextTeaser as CmsBlockTextTeaserContent } from "../../types";
import { CmsGenericElement } from "../core/CmsGenericElement";
import { FEATURE_TYPE } from "./editorial";

export function CmsBlockTextTeaser({
  content,
  ctx,
  className,
  style,
}: CmsComponentProps<CmsBlockTextTeaserContent>) {
  return (
    <div
      className={cx(
        "mx-auto max-w-4xl py-12 md:py-20",
        FEATURE_TYPE,
        className,
      )}
      style={style}
    >
      {content.slots.map((slot) => (
        <CmsGenericElement key={slot.id} content={slot} ctx={ctx} />
      ))}
    </div>
  );
}
