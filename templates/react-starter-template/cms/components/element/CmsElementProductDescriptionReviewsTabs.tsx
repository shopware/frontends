"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, TransitionEvent } from "react";

import { useCmsActions } from "../../actions/CmsActionsContext";
import type { CmsCustomerState } from "../../actions/CmsActionsContext";
import { cx } from "../../helpers/cx";
import { useProductReviewList } from "../../reviews/useProductReviewList";
import type { CmsTranslations } from "../../translations";
import { CheckCircleIcon, ChevronDownIcon, UserIcon } from "../icons";
import { SwProductReviews } from "../shared/SwProductReviews";
import { SwProductReviewsForm } from "../shared/SwProductReviewsForm";

export type CmsElementProductDescriptionReviewsTabsTranslations = {
  product: {
    description: string;
    reviews: string;
    messages: {
      reviewAdded: string;
      loginToReview: string;
    };
  } & CmsTranslations;
  errors: CmsTranslations;
};

export type CmsElementProductDescriptionReviewsTabsProps = {
  productId?: string;
  reviewsProductId?: string;
  initialReviewCount: number;
  isLoggedIn: boolean;
  locale: string;
  translations: CmsElementProductDescriptionReviewsTabsTranslations;
  description: ReactNode;
  reviews: ReactNode;
  categories: ReactNode;
};

const DESCRIPTION_SECTION = 1;
const REVIEWS_SECTION = 2;
const CATEGORY_SECTION = 3;

const CONTEXT_CUSTOMER_ID = "cms-context-customer";

function customerFromContext(isLoggedIn: boolean): CmsCustomerState {
  return isLoggedIn
    ? { status: "customer", customerId: CONTEXT_CUSTOMER_ID }
    : { status: "guest" };
}

function focusIfFocusWasLost(element: HTMLElement | null) {
  if (!element) return;
  const { activeElement, body } = element.ownerDocument;
  if (!activeElement || activeElement === body) element.focus();
}

type SectionToggleProps = {
  title: string;
  open: boolean;
  testId?: string;
  onToggle: () => void;
};

function SectionToggle({ title, open, testId, onToggle }: SectionToggleProps) {
  return (
    <div className="self-stretch flex flex-col justify-center items-center">
      <button
        type="button"
        className="group self-stretch py-5 border-b border-outline-outline-variant inline-flex justify-between items-center gap-4 cursor-pointer text-left text-surface-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus"
        aria-expanded={open}
        aria-label={title}
        data-testid={testId}
        onClick={onToggle}
      >
        <span className="text-[0.6875rem] font-medium uppercase tracking-[0.14em] underline-offset-4 decoration-1 group-hover:underline">
          {title}
        </span>
        <ChevronDownIcon
          className={cx(
            "w-4 h-4 shrink-0 motion-safe:transition-transform motion-safe:duration-500 ease-editorial",
            open && "rotate-180",
          )}
        />
      </button>
    </div>
  );
}

type PanelPhase = "closed" | "opening" | "open" | "closing";

const PANEL_MAX_HEIGHT = "500px";
const PANEL_TRANSITION_FALLBACK_MS = 400;
const PANEL_MOTION =
  "overflow-hidden motion-safe:transition-all motion-safe:duration-300 ease-editorial";

const panelPhaseClasses: Record<Exclude<PanelPhase, "closed">, string> = {
  opening: `${PANEL_MOTION} max-h-[500px] opacity-100 translate-y-0 starting:max-h-0 starting:opacity-0 starting:-translate-y-2.5`,
  open: "",
  closing: `${PANEL_MOTION} max-h-0 opacity-0 -translate-y-2.5`,
};

function SectionPanel({
  open,
  children,
}: {
  open: boolean;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<PanelPhase>(open ? "open" : "closed");

  if (open && phase !== "open" && phase !== "opening") {
    setPhase("opening");
  }
  if (!open && (phase === "open" || phase === "opening")) {
    setPhase("closing");
  }

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (phase !== "closing" || !panel) return;
    panel.style.maxHeight = PANEL_MAX_HEIGHT;
    void panel.offsetHeight;
    panel.style.maxHeight = "";
  }, [phase]);

  useEffect(() => {
    if (phase !== "opening" && phase !== "closing") return;
    const timer = window.setTimeout(() => {
      setPhase(phase === "opening" ? "open" : "closed");
    }, PANEL_TRANSITION_FALLBACK_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === "closed") return null;

  function handleTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (phase === "opening") setPhase("open");
    if (phase === "closing") setPhase("closed");
  }

  return (
    <div
      ref={panelRef}
      className={cx(
        "self-stretch flex flex-col justify-center items-center gap-2.5",
        panelPhaseClasses[phase],
      )}
      onTransitionEnd={handleTransitionEnd}
    >
      <div className="self-stretch max-w-prose py-6 text-surface-on-surface text-base font-normal leading-relaxed">
        {children}
      </div>
    </div>
  );
}

export function CmsElementProductDescriptionReviewsTabs({
  productId,
  reviewsProductId,
  initialReviewCount,
  isLoggedIn,
  locale,
  translations,
  description,
  reviews,
  categories,
}: CmsElementProductDescriptionReviewsTabsProps) {
  const actions = useCmsActions();
  const [openSections, setOpenSections] = useState<ReadonlySet<number>>(
    () => new Set([DESCRIPTION_SECTION]),
  );
  const [reviewAddedFor, setReviewAddedFor] = useState<string | null>(null);
  const trackedCustomer = actions.getCustomerState();
  const customer = trackedCustomer ?? customerFromContext(isLoggedIn);
  const customerId =
    customer.status === "customer" ? customer.customerId : null;
  const reviewAdded = customerId !== null && reviewAddedFor === customerId;
  const [previousCustomerId, setPreviousCustomerId] = useState(customerId);
  const [customerLeft, setCustomerLeft] = useState(false);
  if (previousCustomerId !== customerId) {
    setPreviousCustomerId(customerId);
    setCustomerLeft(previousCustomerId !== null && customerId === null);
  }
  const reviewsOpen = openSections.has(REVIEWS_SECTION);
  const list = useProductReviewList({
    productId: reviewsProductId,
    customerId: trackedCustomer ? customerId : null,
    open: reviewsOpen,
  });

  function toggleSection(section: number) {
    setOpenSections((current) => {
      const next = new Set(current);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  }

  function isSectionOpen(section: number): boolean {
    return openSections.has(section);
  }

  function handleReviewAdded() {
    setReviewAddedFor(customerId);
    void list.reload();
  }

  return (
    <>
      <SectionToggle
        title={translations.product.description}
        open={isSectionOpen(DESCRIPTION_SECTION)}
        onToggle={() => toggleSection(DESCRIPTION_SECTION)}
      />
      <SectionPanel open={isSectionOpen(DESCRIPTION_SECTION)}>
        {description}
      </SectionPanel>
      <SectionToggle
        title={`${translations.product.reviews} (${list.reviews?.length ?? initialReviewCount})`}
        open={reviewsOpen}
        testId="product-reviews-tab"
        onToggle={() => toggleSection(REVIEWS_SECTION)}
      />
      <SectionPanel open={reviewsOpen}>
        <div aria-busy={list.loading || undefined}>
          {list.reviews ? (
            <SwProductReviews
              reviews={list.reviews}
              locale={locale}
              translations={translations}
            />
          ) : (
            reviews
          )}
        </div>
        {productId && customerId && !reviewAdded ? (
          <SwProductReviewsForm
            key={customerId}
            productId={productId}
            translations={translations}
            onSuccess={handleReviewAdded}
          />
        ) : null}
        {productId && customer.status === "guest" ? (
          <div
            ref={customerLeft ? focusIfFocusWasLost : undefined}
            tabIndex={-1}
            className="mt-6 py-4 border-t border-outline-outline-variant flex gap-3 items-center"
          >
            <div className="w-5 h-5 text-surface-on-surface-variant flex-shrink-0">
              <UserIcon width={20} height={20} aria-label="User" />
            </div>
            <span className="text-sm text-surface-on-surface-variant">
              {translations.product.messages.loginToReview}
            </span>
          </div>
        ) : null}
        {reviewAdded ? (
          <div
            ref={focusIfFocusWasLost}
            tabIndex={-1}
            data-testid="review-success-message"
            className="mt-6 py-4 border-t border-outline-outline-variant flex gap-3 items-center"
          >
            <div className="w-5 h-5 text-states-success flex-shrink-0">
              <CheckCircleIcon width={20} height={20} aria-label="Success" />
            </div>
            <span className="text-sm text-states-success">
              {translations.product.messages.reviewAdded}
            </span>
          </div>
        ) : null}
      </SectionPanel>
      <SectionToggle
        title="Category"
        open={isSectionOpen(CATEGORY_SECTION)}
        onToggle={() => toggleSection(CATEGORY_SECTION)}
      />
      <SectionPanel open={isSectionOpen(CATEGORY_SECTION)}>
        {categories}
      </SectionPanel>
    </>
  );
}
