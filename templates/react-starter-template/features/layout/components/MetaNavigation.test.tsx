import { describe, expect, it } from "vitest";

import { withI18n } from "@/test/i18n";
import { renderToHtml } from "@/test/render";

import { MetaNavigation } from "./MetaNavigation";

describe("MetaNavigation", () => {
  it("renders the language switcher closed, labelled in the page locale", async () => {
    const html = await renderToHtml(withI18n(<MetaNavigation />, "pl-PL"));

    expect(html).toMatch(/<button type="button" aria-expanded="false"/);
    expect(html).toContain('<span class="sr-only">Zmień język<!-- -->:');
    expect(html).toContain('<span lang="pl-PL">Polski</span>');
    expect(html).not.toMatch(/<ul id=/);
    expect(html.toLowerCase()).not.toContain("hreflang");
  });

  it("renders no currency switcher on the server, before the browser read the currencies", async () => {
    const html = await renderToHtml(withI18n(<MetaNavigation />));

    expect(html).not.toContain("currency-switcher");
    expect(html).not.toContain("Change currency");
  });

  it("renders the announcements twice, hiding the duplicate from assistive tech", async () => {
    const html = await renderToHtml(withI18n(<MetaNavigation />));
    const lists = html.match(/<ul [^>]*>/g) ?? [];

    expect(lists).toHaveLength(2);
    expect(lists[0]).toContain('aria-label="Announcements"');
    expect(lists[0]).not.toContain("aria-hidden");
    expect(lists[1]).toContain('aria-hidden="true"');
    expect(html.match(/>Free returns within 30 days</g)).toHaveLength(2);
  });

  it("offers a pause toggle outside the track, before the switchers", async () => {
    const html = await renderToHtml(withI18n(<MetaNavigation />, "de-DE"));
    const toggle = html.match(
      /<button [^>]*aria-pressed="false"[^>]*>Pause<\/button>/,
    )?.[0];

    expect(toggle).toBeDefined();
    expect(toggle).toContain('type="button"');
    expect(html.indexOf("aria-pressed")).toBeGreaterThan(
      html.lastIndexOf("</ul>"),
    );
    expect(html.indexOf("aria-pressed")).toBeLessThan(
      html.indexOf("Sprache ändern"),
    );
  });

  it("names the current language in English on the default locale", async () => {
    const html = await renderToHtml(withI18n(<MetaNavigation />));

    expect(html).toContain("Change language");
    expect(html).toContain('<span lang="en-GB">English</span>');
  });
});
