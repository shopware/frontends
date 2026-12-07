import { describe, expect, it } from "vitest";

import { renderToHtml } from "../../__fixtures__/render";
import { BaseButton } from "./BaseButton";

describe("BaseButton", () => {
  it("draws the focus ring of the secondary variant in the focus outline color", async () => {
    const html = await renderToHtml(
      <BaseButton variant="secondary">Retry</BaseButton>,
    );

    expect(html).toContain("focus:ring-outline-outline-focus");
    expect(html).not.toContain("focus:ring-brand-secondary");
  });

  it("sets the label as an uppercase micro-label with a hairline outline and an underlined ghost", async () => {
    const primary = await renderToHtml(<BaseButton>Shop now</BaseButton>);
    const outline = await renderToHtml(
      <BaseButton variant="outline">Shop now</BaseButton>,
    );
    const ghost = await renderToHtml(
      <BaseButton variant="ghost">Shop now</BaseButton>,
    );

    expect(primary).toContain("uppercase tracking-[0.14em]");
    expect(primary).toContain("rounded-sm");
    expect(primary).toContain("focus:ring-brand-primary");
    expect(outline).toContain("border border-brand-primary");
    expect(outline).not.toContain("border-2");
    expect(ghost).toContain("underline");
  });
});
