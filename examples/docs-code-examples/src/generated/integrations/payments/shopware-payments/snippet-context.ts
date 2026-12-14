// Docs-only helper. The library types come from ./shopware-payments.d.ts,
// the declaration file published next to the bundle.
export function requireElement(selector: string): HTMLElement {
  const element = document.querySelector(selector);

  if (!(element instanceof HTMLElement)) {
    throw new Error(
      `Add a ${selector} element before rendering this payment method`,
    );
  }

  return element;
}
