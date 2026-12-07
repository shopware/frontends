import {
  CmsElementProductListingResults,
  LISTING_DEFAULTS,
  SwProductCard,
  getClientListingFilters,
  hasActiveFilters,
  parseListingFilters,
} from "@/cms";
import type { ListingSearchParams } from "@/cms";
import { SwProductListingFilters } from "@/cms/client";
import { Breadcrumbs } from "@/features/navigation/components/Breadcrumbs";
import type { Locale } from "@/i18n/config";
import { getTranslator } from "@/i18n/server";
import { createStorefrontCmsContext } from "@/platform/cms/context";
import { notFoundOn404 } from "@/platform/shopware/errors";
import { readProductSearch } from "@/platform/shopware/reads/productSearch";

import { buildSearchListingQuery } from "../searchListingQuery";
import { normalizeSearchTerm } from "../searchTerm";

export type SearchResultsProps = {
  searchParams: ListingSearchParams;
  locale: Locale;
  languageId: string | null;
};

const CONTAINER_CLASS = "mx-auto mb-16 w-full max-w-screen-2xl px-4 md:px-8";

const HEADING_CLASS =
  "mt-6 mb-10 lg:mb-16 font-serif text-surface-on-surface text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.95] tracking-[-0.02em]";

const MICRO_LABEL_CLASS =
  "text-surface-on-surface-variant font-sans text-[0.6875rem] font-medium uppercase tracking-[0.14em]";

export async function SearchResults({
  searchParams,
  locale,
  languageId,
}: SearchResultsProps) {
  const t = getTranslator(locale);
  const term = normalizeSearchTerm(searchParams.search);
  const trail = (
    <Breadcrumbs
      items={[{ key: "search", name: t("breadcrumbs.search") }]}
      locale={locale}
      siteUrl={null}
    />
  );

  if (!term) {
    return (
      <>
        {trail}
        <div data-testid="search-results-container" className={CONTAINER_CLASS}>
          <h1 className={HEADING_CLASS}>{t("breadcrumbs.search")}</h1>
          <p className="text-surface-on-surface-variant">
            {t("search.emptyTerm")}
          </p>
        </div>
      </>
    );
  }

  const { query, categoryIds } = buildSearchListingQuery(searchParams);
  const [listing, ctx] = await Promise.all([
    readProductSearch(term, query, categoryIds, languageId).catch(
      notFoundOn404,
    ),
    createStorefrontCmsContext({ locale, languageId, isProductSearch: true }),
  ]);

  const elements = listing.elements ?? [];
  const total = listing.total ?? 0;
  const limit = listing.limit || LISTING_DEFAULTS.limit;
  const current = listing.page || LISTING_DEFAULTS.page;
  const filtersActive = hasActiveFilters(parseListingFilters(searchParams), {
    isProductSearch: true,
  });

  return (
    <>
      {trail}
      <div data-testid="search-results-container" className={CONTAINER_CLASS}>
        {total > 0 ? (
          <header className="mt-6 mb-10 lg:mb-16 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <h1 className="flex flex-col gap-4 min-w-0">
              <span className={MICRO_LABEL_CLASS}>
                {t("search.resultsHeader")}
              </span>
              <span className="font-serif text-surface-on-surface text-[clamp(2.5rem,7vw,7rem)] leading-[0.9] tracking-[-0.02em] break-words">
                &ldquo;<strong className="font-normal">{term}</strong>&rdquo;
              </span>
            </h1>
            <p className={`pb-2 tabular-nums ${MICRO_LABEL_CLASS}`}>
              {total} {t(total === 1 ? "listing.product" : "listing.products")}
            </p>
          </header>
        ) : (
          <h1 className={HEADING_CLASS}>{t("search.noResults")}</h1>
        )}
        {total > 0 || filtersActive ? (
          <div className="flex flex-col gap-8 lg:flex-row lg:gap-16 xl:gap-24">
            <aside
              aria-label={t("listing.filters")}
              className="w-full shrink-0 lg:w-64 xl:w-72"
            >
              <SwProductListingFilters
                filters={getClientListingFilters(listing.aggregations)}
                sortOptions={listing.availableSortings ?? []}
                currentSort={listing.sorting ?? ""}
                isProductSearch
                rootCategoryId={ctx.navigationCategoryId}
                translations={ctx.translations}
              />
            </aside>
            <div className="min-w-0 flex-1">
              {total > 0 ? (
                <CmsElementProductListingResults
                  productCount={elements.length}
                  limit={limit}
                  total={Math.ceil(total / limit)}
                  current={current}
                  placeholderColor={ctx.config.imagePlaceholder.color}
                  isProductSearch
                  sorting={listing.sorting}
                  currentFilters={listing.currentFilters}
                  translations={ctx.translations}
                >
                  {elements.map((product) => (
                    <SwProductCard
                      key={product.id}
                      product={product}
                      ctx={ctx}
                      className="w-full"
                    />
                  ))}
                </CmsElementProductListingResults>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
