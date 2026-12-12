import { Activity } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { interact, mount, query } from "../../__fixtures__/dom";
import type { Mounted } from "../../__fixtures__/dom";
import type { ListingFilter } from "./listingFilterTypes";
import { SwProductListingFilters } from "./SwProductListingFilters";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, replace: () => {} }),
  usePathname: () => "/Clothing/",
  useSearchParams: () => new URLSearchParams(),
}));

const filters: ListingFilter[] = [
  {
    id: "manufacturer",
    code: "manufacturer",
    label: "Manufacturer",
    name: "Manufacturer",
    entities: [{ id: "acme", translated: { name: "Acme" } }],
  },
];

let mounted: Mounted | undefined;

afterEach(async () => {
  await mounted?.unmount();
  mounted = undefined;
  document.body.style.overflow = "";
});

function drawerTrigger(container: HTMLElement) {
  return query<HTMLButtonElement>(container, 'button[aria-haspopup="dialog"]');
}

describe("SwProductListingFilters mobile drawer", () => {
  it("keeps the drawer out of the DOM until the filters button opens it", async () => {
    mounted = await mount(<SwProductListingFilters filters={filters} />);
    const { container } = mounted;

    expect(container.querySelector("dialog")).toBeNull();
    expect(drawerTrigger(container).getAttribute("aria-expanded")).toBe(
      "false",
    );
    expect(
      container.querySelectorAll('[data-testid="listing-filter-manufacturer"]'),
    ).toHaveLength(1);
  });

  it("opens a labelled modal with the filters, locks the page scroll and focuses close", async () => {
    mounted = await mount(<SwProductListingFilters filters={filters} />);
    const { container } = mounted;

    await interact(() => drawerTrigger(container).click());

    const dialog = query<HTMLDialogElement>(container, "dialog");
    expect(dialog.open).toBe(true);
    expect(drawerTrigger(container).getAttribute("aria-expanded")).toBe("true");
    expect(drawerTrigger(container).getAttribute("aria-controls")).toBe(
      dialog.id,
    );
    const title = query<HTMLElement>(
      container,
      `#${CSS.escape(dialog.getAttribute("aria-labelledby") ?? "")}`,
    );
    expect(title.textContent).toBe("Filters");
    expect(
      dialog.querySelector('[data-testid="listing-filter-manufacturer"]'),
    ).not.toBeNull();
    expect(document.body.style.overflow).toBe("hidden");
    expect(document.activeElement?.textContent).toBe("Close filters");
  });

  it.each(["Close filters", "Show results"])(
    "closes on %s, restores the scroll and returns focus to the filters button",
    async (label) => {
      mounted = await mount(<SwProductListingFilters filters={filters} />);
      const { container } = mounted;
      await interact(() => drawerTrigger(container).click());

      const button = [
        ...query<HTMLDialogElement>(container, "dialog").querySelectorAll(
          "button:not([tabindex])",
        ),
      ].find((candidate) => candidate.textContent === label);
      expect(button).toBeDefined();
      await interact(() => (button as HTMLButtonElement).click());

      expect(container.querySelector("dialog")).toBeNull();
      expect(document.body.style.overflow).toBe("");
      expect(document.activeElement).toBe(drawerTrigger(container));
    },
  );
  it("closes the drawer and restores the scroll when the listing is hidden by a navigation", async () => {
    const listing = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <SwProductListingFilters filters={filters} />
      </Activity>
    );
    mounted = await mount(listing("visible"));
    const { container } = mounted;
    await interact(() => drawerTrigger(container).click());
    const dialog = query<HTMLDialogElement>(container, "dialog");

    await mounted.rerender(listing("hidden"));

    expect(dialog.open).toBe(false);
    expect(document.body.style.overflow).toBe("");

    await mounted.rerender(listing("visible"));

    expect(container.querySelector("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");
    expect(drawerTrigger(container).getAttribute("aria-expanded")).toBe(
      "false",
    );
  });
});
