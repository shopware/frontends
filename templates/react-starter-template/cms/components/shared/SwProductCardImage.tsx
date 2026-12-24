import {
  getSmallestThumbnailUrl,
  getTranslatedProperty,
  isProductOnSale,
  isProductTopSeller,
} from "@shopware/helpers";
import Link from "next/link";

import type { Schemas } from "#shopware";

import type { CmsClientContext } from "../../context";
import { cx } from "../../helpers/cx";
import { getImagePlaceholder } from "../../helpers/imagePlaceholder";
import { CmsMedia } from "../ui/CmsMedia";
import { SwProductCardWishlistButton } from "./SwProductCardActions";
import type { SwProductCardWishlistTranslations } from "./SwProductCardActions";

export type SwProductCardImageTranslations = {
  product: SwProductCardWishlistTranslations & {
    badges: {
      topseller: string;
    };
  };
  listing: {
    sale: string;
  };
};

export type SwProductCardImageProps = {
  product: Schemas["Product"];
  ctx: Pick<CmsClientContext, "imageSizes" | "config">;
  translations: SwProductCardImageTranslations;
  productLink: string;
};

const IMAGE_CLASS =
  "w-full h-full absolute top-0 left-0 object-cover motion-safe:transition-[transform,opacity] motion-safe:duration-700 motion-safe:ease-editorial";

const BADGE_CLASS =
  "px-1.5 py-1 text-[0.625rem] font-medium uppercase tracking-[0.14em] leading-none";

export function SwProductCardImage({
  product,
  ctx,
  translations,
  productLink,
}: SwProductCardImageProps) {
  const media = product.cover?.media;
  const coverSrcPath = media?.url || getSmallestThumbnailUrl(media);
  const coverAlt =
    getTranslatedProperty(media, "alt") || product.translated.name || "";
  const hoverMedia = product.media?.find(
    (item) =>
      item.id !== product.coverId &&
      !!item.media?.url &&
      item.media.url !== coverSrcPath,
  )?.media;
  const isOnSale = isProductOnSale(product);
  const isTopseller = isProductTopSeller(product);

  return (
    <div className="self-stretch relative overflow-hidden aspect-[3/4] bg-surface-surface-container-low">
      <Link
        href={productLink}
        className="block h-full relative overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-outline-outline-focus"
      >
        {coverSrcPath ? (
          <CmsMedia
            media={{ url: coverSrcPath, thumbnails: media?.thumbnails }}
            alt={coverAlt}
            className={cx(
              IMAGE_CLASS,
              hoverMedia ? "group-hover:opacity-0" : "group-hover:scale-[1.04]",
            )}
            width={400}
            height={533}
            sizes={ctx.imageSizes}
            loading="lazy"
            data-testid="product-box-img"
          />
        ) : (
          <img
            src={getImagePlaceholder(ctx.config.imagePlaceholder.color)}
            alt={coverAlt}
            className={IMAGE_CLASS}
            width={400}
            height={533}
            loading="lazy"
            decoding="async"
            data-testid="product-box-img"
          />
        )}
        {coverSrcPath && hoverMedia ? (
          <CmsMedia
            media={{ url: hoverMedia.url, thumbnails: hoverMedia.thumbnails }}
            alt=""
            aria-hidden="true"
            className={cx(
              IMAGE_CLASS,
              "opacity-0 group-hover:opacity-100 group-hover:scale-[1.02]",
            )}
            width={400}
            height={533}
            sizes={ctx.imageSizes}
            loading="lazy"
          />
        ) : null}
      </Link>

      {isOnSale || isTopseller ? (
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1 pointer-events-none">
          {isOnSale ? (
            <span
              className={cx(BADGE_CLASS, "bg-other-sale text-states-on-error")}
            >
              {translations.listing.sale}
            </span>
          ) : null}
          {isTopseller ? (
            <span
              className={cx(
                BADGE_CLASS,
                "bg-surface-surface text-surface-on-surface",
              )}
            >
              {translations.product.badges.topseller}
            </span>
          ) : null}
        </div>
      ) : null}

      <SwProductCardWishlistButton
        productId={product.id}
        productName={product.translated.name}
        translations={{
          addedToWishlist: translations.product.addedToWishlist,
          removedFromTheWishlist: translations.product.removedFromTheWishlist,
          reason: translations.product.reason,
          cannotAddToWishlist: translations.product.cannotAddToWishlist,
          addToWishlist: translations.product.addToWishlist,
          removeFromWishlist: translations.product.removeFromWishlist,
        }}
      />
    </div>
  );
}
