import { describe, expect, it } from "vitest";

import { renderToHtml } from "../../__fixtures__/render";
import { SwPagination } from "./SwPagination";

const pageButtons = (html: string) =>
  html.match(/<span class="sr-only">Page <\/span>(?:<!-- -->)?\d+/g) ?? [];

describe("SwPagination", () => {
  it("renders the first page with only the next controls", async () => {
    const html = await renderToHtml(
      <SwPagination total={3} current={1} onChangePage={() => {}} />,
    );

    expect(html).toContain('aria-label="Pagination"');
    expect(html).toContain('aria-current="page"');
    expect(html).not.toContain("Previous");
    expect(html).toContain("Next");
    expect(pageButtons(html)).toHaveLength(2);
    expect(html).toContain(">3</button>");
    expect(html).not.toContain("...");
  });

  it("renders ellipses, the first and the last page around a middle page", async () => {
    const html = await renderToHtml(
      <SwPagination total={10} current={5} onChangePage={() => {}} />,
    );

    expect(html).toContain("Previous");
    expect(html).toContain("Next");
    expect(html.match(/\.\.\./g)).toHaveLength(2);
    expect(pageButtons(html)).toHaveLength(4);
    expect(html).toContain(">10</button>");
  });

  it("marks every page button with its page number for the e2e page objects", async () => {
    const html = await renderToHtml(
      <SwPagination total={10} current={5} onChangePage={() => {}} />,
    );

    const pages = [
      ...html.matchAll(
        /data-testid="listing-pagination-page-button" data-page="(\d+)"/g,
      ),
    ].map((match) => match[1]);
    expect(pages).toEqual(["1", "4", "5", "6", "10"]);
    expect(html).toContain('data-testid="listing-pagination-previous-button"');
    expect(html).toContain('data-testid="listing-pagination-next-button"');
  });

  it("marks the current last page and drops the next control", async () => {
    const html = await renderToHtml(
      <SwPagination total={2} current={2} onChangePage={() => {}} />,
    );

    expect(html).toMatch(
      /aria-current="page"[^>]*><span class="sr-only">Page <\/span>2<\/button>/,
    );
    expect(html).not.toContain("Next");
    expect(html).toContain('<span class="sr-only">Page </span>');
  });

  it("uses the translations for the previous and next controls", async () => {
    const html = await renderToHtml(
      <SwPagination
        total={10}
        current={5}
        translations={{ listing: { previous: "Zurück", next: "Weiter" } }}
        onChangePage={() => {}}
      />,
    );

    expect(html).toContain("Zurück");
    expect(html).toContain("Weiter");
    expect(html).not.toContain("Previous");
    expect(html).not.toContain("Next");
  });
});
