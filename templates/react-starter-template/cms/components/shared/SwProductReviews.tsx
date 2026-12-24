import type { Schemas } from "#shopware";

import { cx } from "../../helpers/cx";
import { withTranslationDefaults } from "../../translations";
import type { CmsTranslations } from "../../translations";
import { WarningIcon } from "../icons";
import { SwProductRating } from "./SwProductRating";

export type SwProductReviewsProps = {
  reviews?: Schemas["ProductReview"][];
  locale: string;
  translations?: CmsTranslations;
};

const translationDefaults = {
  product: {
    noReviews: "No reviews yet.",
    reviewNotAccepted: "Your review has not been approved yet",
    reviewFeedback: "Shop feedback",
  },
};

const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
};

function formatDate(date: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, DATE_FORMAT).format(new Date(date));
  } catch {
    return date;
  }
}

export function SwProductReviews({
  reviews = [],
  locale,
  translations: overrides,
}: SwProductReviewsProps) {
  const translations = withTranslationDefaults(overrides, translationDefaults);

  if (!reviews.length) {
    return (
      <p className="text-surface-on-surface-variant">
        {translations.product.noReviews}.
      </p>
    );
  }

  return (
    <div className="flex flex-col">
      {reviews.map((review, index) => (
        <div
          key={review.id ?? index}
          className={cx(
            "py-6 first:pt-0",
            index < reviews.length - 1 &&
              "border-b border-outline-outline-variant",
          )}
        >
          {review.createdAt ? (
            <div className="cms-block-product-description-reviews__reviews-time text-surface-on-surface-variant text-[0.6875rem] font-medium uppercase tracking-[0.14em]">
              {review.externalUser ? (
                <span>{review.externalUser} - </span>
              ) : null}
              <span>{formatDate(review.createdAt, locale)}</span>
            </div>
          ) : null}
          {!review.status ? (
            <div className="mt-3 text-xs py-2 px-3 bg-surface-surface-container text-surface-on-surface flex gap-2 items-center">
              <WarningIcon className="w-4 h-4 shrink-0" />
              {translations.product.reviewNotAccepted}
            </div>
          ) : null}
          <div className="cms-block-product-description-reviews__reviews-rating flex flex-col gap-2 mt-3">
            <SwProductRating
              rating={review.points ?? 0}
              starSize={14}
              showCount={false}
            />
            <div className="cms-block-product-description-reviews__reviews-title font-serif text-2xl leading-tight text-surface-on-surface">
              <p>{review.title}</p>
            </div>
          </div>
          <div className="cms-block-product-description-reviews__reviews-content mt-2 leading-relaxed">
            <p className="break-words">{review.content}</p>
            {review.comment ? (
              <p className="text-surface-on-surface-variant mt-2">
                - {translations.product.reviewFeedback}: {review.comment}
              </p>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
