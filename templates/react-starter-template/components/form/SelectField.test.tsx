import { describe, expect, it } from "vitest";

import { renderToHtml } from "@/test/render";

import { SelectField } from "./SelectField";

const options = [
  { label: "Private", value: "private" },
  { label: "Company", value: "business" },
];

function tag(html: string, pattern: RegExp): string {
  const match = html.match(pattern);
  expect(match).not.toBeNull();
  return match?.[0] ?? "";
}

function optionTags(html: string): string[] {
  return html.match(/<option[^>]*>[^<]*<\/option>/g) ?? [];
}

describe("SelectField", () => {
  it("links the label to the select and renders every option", async () => {
    const html = await renderToHtml(
      <SelectField id="accountType" label="Account type" options={options} />,
    );

    expect(tag(html, /<label[^>]*>/)).toContain('for="accountType"');
    expect(html).toContain(">Account type</label>");
    expect(tag(html, /<select[^>]*>/)).toContain('id="accountType"');
    expect(optionTags(html)).toEqual([
      '<option value="private">Private</option>',
      '<option value="business">Company</option>',
    ]);
  });

  it("renders the placeholder as the first option with an empty value", async () => {
    const html = await renderToHtml(
      <SelectField
        id="state"
        label="State"
        placeholder="Choose state"
        options={options}
      />,
    );

    expect(optionTags(html)[0]).toBe('<option value="">Choose state</option>');
    expect(optionTags(html)).toHaveLength(3);
  });

  it("passes native attributes through to the select", async () => {
    const html = await renderToHtml(
      <SelectField
        id="state"
        label="State"
        options={options}
        data-testid="checkout-pi-state-input"
        autoComplete="off"
        name="countryStateId"
        value="business"
        onChange={() => {}}
      />,
    );
    const select = tag(html, /<select[^>]*>/);

    expect(select).toContain('data-testid="checkout-pi-state-input"');
    expect(select).toMatch(/autocomplete="off"/i);
    expect(select).toContain('name="countryStateId"');
    expect(html).toContain(
      '<option value="business" selected="">Company</option>',
    );
  });

  it("leaves the aria wiring off while there is no error", async () => {
    const html = await renderToHtml(
      <SelectField id="state" label="State" options={options} />,
    );
    const select = tag(html, /<select[^>]*>/);

    expect(select).not.toContain('aria-invalid="');
    expect(select).not.toContain("aria-describedby");
    expect(html).not.toContain("state-error");
  });

  it("marks the select invalid and describes it with the error paragraph", async () => {
    const html = await renderToHtml(
      <SelectField
        id="state"
        label="State"
        options={options}
        error="The value is required"
      />,
    );
    const select = tag(html, /<select[^>]*>/);

    expect(select).toContain('aria-invalid="true"');
    expect(select).toContain('aria-describedby="state-error"');
    expect(html).toMatch(
      /<p[^>]*id="state-error"[^>]*>The value is required<\/p>/,
    );
  });

  it("renders the chevron as decorative", async () => {
    const html = await renderToHtml(
      <SelectField id="state" label="State" options={options} />,
    );
    const svg = tag(html, /<svg[^>]*>/);

    expect(svg).toContain('aria-hidden="true"');
  });

  it("marks a required select and its label", async () => {
    const html = await renderToHtml(
      <SelectField id="state" label="State" options={options} required />,
    );

    expect(tag(html, /<select[^>]*>/)).toMatch(/\srequired(=""|\s|>)/);
    expect(html).toMatch(
      />State<span aria-hidden="true"[^>]*>\*<\/span><\/label>/,
    );
  });

  it("renders a plain label for an optional select", async () => {
    const html = await renderToHtml(
      <SelectField id="accountType" label="Account type" options={options} />,
    );

    expect(tag(html, /<select[^>]*>/)).not.toMatch(/\srequired(=""|\s|>)/);
    expect(html).toContain(">Account type</label>");
  });

  it("declares the options language on the data options only", async () => {
    const html = await renderToHtml(
      <SelectField
        id="salutation"
        label="Salutation"
        placeholder="Choose salutation"
        optionsLang="en-US"
        options={[{ label: "Mr.", value: "mr" }]}
      />,
    );

    expect(optionTags(html)).toEqual([
      '<option value="">Choose salutation</option>',
      '<option value="mr" lang="en-US">Mr.</option>',
    ]);
  });
});
