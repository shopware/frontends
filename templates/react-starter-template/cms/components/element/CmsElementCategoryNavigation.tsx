import { cx } from "../../helpers/cx";
import type { CmsComponentProps } from "../../registry";
import { withTranslationDefaults } from "../../translations";
import type { CmsElementCategoryNavigation as CmsElementCategoryNavigationContent } from "../../types";
import { toCategoryNavigationItems } from "../shared/categoryNavigation";
import { SwCategoryNavigation } from "../shared/SwCategoryNavigation";

export function CmsElementCategoryNavigation({
  ctx,
  className,
  style,
}: CmsComponentProps<CmsElementCategoryNavigationContent>) {
  const navigation = ctx.navigation ?? [];
  if (navigation.length === 0) return null;

  const elements = toCategoryNavigationItems(navigation, ctx.urlPrefix);
  const t = withTranslationDefaults(ctx.translations, {
    listing: { categories: "Categories" },
  });

  return (
    <nav
      aria-label={t.listing.categories}
      className={cx(
        "self-stretch flex flex-col justify-start items-stretch gap-3",
        className,
      )}
      style={style}
    >
      <p
        aria-hidden="true"
        className="text-surface-on-surface-variant text-[0.6875rem] font-medium uppercase tracking-[0.14em]"
      >
        {t.listing.categories}
      </p>
      <SwCategoryNavigation
        level={0}
        elements={elements}
        activeCategoryId={ctx.category?.id}
      />
    </nav>
  );
}
