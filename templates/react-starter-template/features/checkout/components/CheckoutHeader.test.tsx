import { describe, expect, it, vi } from "vitest";

import { withI18n } from "@/test/i18n";
import { renderToHtml } from "@/test/render";

import { CheckoutHeader } from "./CheckoutHeader";

vi.mock("server-only", () => ({}));

describe("CheckoutHeader", () => {
  it("links the logo and the continue-shopping action to the homepage", async () => {
    const html = await renderToHtml(<CheckoutHeader locale="en-GB" />);

    expect(html).toMatch(
      /<a [^>]*href="\/"[^>]*><span [^>]*><span aria-hidden="true" class="[^"]*">Shopware <span class="[^"]*">Composable<\/span><\/span><span aria-hidden="true" class="[^"]*font-serif[^"]*">Frontends<\/span><span class="sr-only">Shopware Composable Frontends<\/span>/,
    );
    expect(html).toMatch(/<a [^>]*href="\/"[^>]*>Continue Shopping<\/a>/);
  });

  it("renders the serif wordmark and continue shopping as an underlined ink text link", async () => {
    const html = await renderToHtml(<CheckoutHeader locale="en-GB" />);
    const link = html.match(/<a [^>]*>Continue Shopping<\/a>/)?.[0] ?? "";

    expect(html).toMatch(
      /<span class="[^"]*inline-flex flex-col items-start[^"]*text-shell-ink[^"]*">/,
    );
    expect(link).toContain("underline");
    expect(link).toContain("uppercase");
    expect(link).toContain("text-shell-ink");
    expect(link).toContain("focus-visible:outline-shell-ink");
  });

  it("speaks Polish and links to the Polish homepage", async () => {
    const html = await renderToHtml(
      withI18n(<CheckoutHeader locale="pl-PL" />, "pl-PL"),
    );

    expect(html).toMatch(
      /<a [^>]*href="\/pl-PL"[^>]*><span [^>]*><span aria-hidden="true" class="[^"]*">Shopware <span class="[^"]*">Composable<\/span><\/span><span aria-hidden="true" class="[^"]*font-serif[^"]*">Frontends<\/span><span class="sr-only">Shopware Composable Frontends<\/span>/,
    );
    expect(html).toMatch(/<a [^>]*href="\/pl-PL"[^>]*>Kontynuuj zakupy<\/a>/);
  });

  it("always shows the language switcher above the checkout bar", async () => {
    const html = await renderToHtml(<CheckoutHeader locale="en-GB" />);

    expect(html).toMatch(/<button type="button" aria-expanded="false"/);
    expect(html).toContain('<span lang="en-GB">English</span>');
    expect(html.indexOf('aria-expanded="false"')).toBeLessThan(
      html.indexOf(
        '<span class="sr-only">Shopware Composable Frontends</span>',
      ),
    );
  });
});
