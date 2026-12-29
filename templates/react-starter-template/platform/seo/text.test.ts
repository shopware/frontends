import { describe, expect, it } from "vitest";

import { stripTags, toPlainText, truncate } from "./text";

describe("stripTags", () => {
  it("removes tags without adding spaces, an unclosed tag included", () => {
    expect(stripTags('Set one <a href="%url%">here</a>. <script')).toBe(
      "Set one here. ",
    );
  });

  it("leaves no tag opener behind nested or split tags", () => {
    expect(stripTags("<<b>script>alert(1)<</b>/script>")).not.toContain("<");
  });
});

describe("toPlainText", () => {
  it("strips tags, decodes entities and collapses whitespace", () => {
    expect(
      toPlainText(
        "<p>Oak &amp; ash</p>\n<p>&lt;b&gt; &#252;ber&nbsp;&#x41;</p>",
      ),
    ).toBe("Oak & ash <b> über A");
  });

  it("keeps unknown entities and handles empty input", () => {
    expect(toPlainText("a &unknown; b")).toBe("a &unknown; b");
    expect(toPlainText("a &#x110000; &#99999999; b")).toBe(
      "a &#x110000; &#99999999; b",
    );
    expect(toPlainText(undefined)).toBe("");
  });
});

describe("truncate", () => {
  it("cuts long text with an ellipsis within the limit", () => {
    expect(truncate("abcdefghij", 5)).toBe("abcd…");
    expect(truncate("abc de", 5)).toBe("abc…");
    expect(truncate("short", 5)).toBe("short");
  });

  it("keeps surrogate pairs whole at the cutoff", () => {
    expect(truncate("ab😀😀😀cd😀😀ef", 4)).toBe("ab…");
    expect(truncate("ab😀cd", 5)).toBe("ab😀…");
    expect(truncate("😀", 1)).toBe("…");
    expect(truncate("a😀", 3)).toBe("a😀");
    expect(truncate("a".repeat(253) + "😀more", 255)).toBe(
      "a".repeat(253) + "…",
    );
    expect(truncate("a".repeat(4998) + "😀more", 5000)).toBe(
      "a".repeat(4998) + "…",
    );
  });

  it("keeps existing results for ordinary text and numeric limits", () => {
    expect(truncate("abcdef", 0)).toBe("abcde…");
    expect(truncate("abcdef", -1)).toBe("abcd…");
    expect(truncate("abcdef", 1_000_000)).toBe("abcdef");
  });
});
