"use client";

import { cx } from "@/cms/client";
import { useTranslations } from "@/i18n/I18nProvider";

const LINK_BUTTON_CLASS =
  "inline-flex items-center gap-1 rounded-sm text-sm font-medium text-shell-ink underline decoration-1 underline-offset-4 hover:text-surface-on-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline-outline-focus";

export type CheckoutSignInPromptProps = {
  onSignIn: () => void;
  className?: string;
};

export function CheckoutSignInPrompt({
  onSignIn,
  className,
}: CheckoutSignInPromptProps) {
  const t = useTranslations();
  return (
    <p
      data-testid="checkout-sign-in-prompt"
      className={cx("text-sm text-surface-on-surface", className)}
    >
      {t("checkout.signInPrompt.text")}{" "}
      <button
        type="button"
        aria-haspopup="dialog"
        data-testid="checkout-sign-in-link"
        className={LINK_BUTTON_CLASS}
        onClick={onSignIn}
      >
        {t("checkout.signInPrompt.action")}
      </button>
    </p>
  );
}
