import { describe, expect, it } from "vitest";

import { renderToHtml } from "@/test/render";

import { AccountPageHeader } from "./AccountPageHeader";
import { AccountSectionHeader } from "./AccountSectionHeader";

describe("AccountPageHeader", () => {
  it("renders the title as the page heading with the subtitle", async () => {
    const html = await renderToHtml(
      <AccountPageHeader
        className="mb-14"
        title="Overview"
        subtitle="Check your data."
      />,
    );

    expect(html).toMatch(
      /^<div class="[^"]*\bmb-14\b[^"]*"><h1[^>]*>Overview<\/h1><p[^>]*>Check your data\.<\/p><\/div>$/,
    );
  });

  it("leaves out the subtitle when there is none", async () => {
    const html = await renderToHtml(<AccountPageHeader title="Orders" />);

    expect(html).toContain(">Orders</h1>");
    expect(html).not.toContain("<p");
  });
});

describe("AccountSectionHeader", () => {
  it("renders the title as a section heading", async () => {
    const html = await renderToHtml(
      <AccountSectionHeader className="mb-4" title="Personal data" />,
    );

    expect(html).toMatch(
      /^<div class="[^"]*\bmb-4\b[^"]*"><h2[^>]*>Personal data<\/h2><\/div>$/,
    );
  });
});
