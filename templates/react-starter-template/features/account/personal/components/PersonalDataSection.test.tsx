import { describe, expect, it } from "vitest";

import { renderToHtml } from "@/test/render";

import { PersonalDataSection } from "./PersonalDataSection";

describe("PersonalDataSection", () => {
  it("renders the name and the email as two data rows", async () => {
    const html = await renderToHtml(
      <PersonalDataSection
        customerName="Jane Doe"
        customerEmail="jane@example.com"
      />,
    );

    expect(html).toMatch(
      /^<div[^>]*><div[^>]*>Jane Doe<\/div><div[^>]*>jane@example\.com<\/div><\/div>$/,
    );
  });
});
