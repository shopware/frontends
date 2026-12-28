"use client";

import { useRef, useState, useSyncExternalStore } from "react";

import { useCmsActions } from "../../actions/CmsActionsContext";
import type { CmsActions } from "../../actions/CmsActionsContext";
import { SpinnerIcon } from "../icons";
import { WishlistIcon } from "../ui/WishlistIcon";
import { useAddToCart } from "./useAddToCart";

export type SwProductCardWishlistTranslations = {
  addedToWishlist: string;
  removedFromTheWishlist: string;
  reason: string;
  cannotAddToWishlist: string;
  addToWishlist: string;
  removeFromWishlist: string;
};

export type SwProductCardWishlistButtonProps = {
  productId: string;
  productName: string;
  translations: SwProductCardWishlistTranslations;
};

type WishlistToggle = {
  actions: CmsActions;
  value: boolean;
};

const subscribeToNothing = () => () => {};

function useMounted(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}

export function SwProductCardWishlistButton({
  productId,
  productName,
  translations,
}: SwProductCardWishlistButtonProps) {
  const actions = useCmsActions();
  const mounted = useMounted();
  const [isLoading, setIsLoading] = useState(false);
  const loading = useRef(false);
  const [toggled, setToggled] = useState<WishlistToggle | null>(null);

  if (!mounted) return null;

  const isInWishlist =
    toggled?.actions === actions
      ? toggled.value
      : actions.isInWishlist(productId);

  function notifyFailure(detail?: string) {
    const reason = detail ? `${translations.reason}: ${detail}` : "";
    actions.notify({
      type: "error",
      message: `${productName} ${translations.cannotAddToWishlist}\n${reason}`,
      timeout: 5000,
    });
  }

  async function toggleWishlist() {
    if (loading.current) return;
    loading.current = true;
    setIsLoading(true);
    try {
      const result = await actions.toggleWishlist(productId);
      if (result.cancelled) return;
      if (!result.ok) {
        notifyFailure(result.message);
        return;
      }
      const nextValue = result.inWishlist ?? !isInWishlist;
      setToggled({ actions, value: nextValue });
      actions.notify({
        type: "success",
        message: `${productName} ${
          nextValue
            ? translations.addedToWishlist
            : translations.removedFromTheWishlist
        }`,
      });
    } catch (error) {
      notifyFailure(error instanceof Error ? error.message : undefined);
    } finally {
      loading.current = false;
      setIsLoading(false);
    }
  }

  return (
    <button
      type="button"
      aria-label={
        isInWishlist
          ? translations.removeFromWishlist
          : translations.addToWishlist
      }
      aria-disabled={isLoading || undefined}
      aria-busy={isLoading || undefined}
      className="size-10 right-2 top-2 absolute rounded-full flex items-center justify-center bg-surface-surface/70 text-surface-on-surface backdrop-blur-sm transition-colors hover:bg-surface-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus aria-disabled:cursor-progress aria-disabled:opacity-60"
      data-testid="product-box-toggle-wishlist-button"
      data-in-wishlist={isInWishlist}
      onClick={() => {
        void toggleWishlist();
      }}
    >
      <WishlistIcon filled={isInWishlist} className="[&>svg]:size-[1.125rem]" />
    </button>
  );
}

export type SwProductCardAddToCartTranslations = {
  addToCart: string;
  addedToCart: string;
  viewCart: string;
  errors: Record<string, string>;
};

export type SwProductCardAddToCartButtonProps = {
  productId: string;
  productName: string;
  available: boolean;
  cartLink: string;
  translations: SwProductCardAddToCartTranslations;
  className?: string;
};

export function SwProductCardAddToCartButton({
  productId,
  productName,
  available,
  cartLink,
  translations,
  className,
}: SwProductCardAddToCartButtonProps) {
  const { addToCart, isAdding } = useAddToCart({
    productId,
    productName,
    cartLink,
    messages: translations,
  });

  return (
    <button
      type="button"
      disabled={!available || isAdding}
      aria-busy={isAdding || undefined}
      className={className}
      data-testid="add-to-cart-button"
      data-product-id={productId}
      onClick={() => {
        void addToCart();
      }}
    >
      {isAdding ? (
        <SpinnerIcon className="size-3.5 motion-safe:animate-spin" />
      ) : null}
      {translations.addToCart}
    </button>
  );
}
