import {
  getSrcSetForMedia,
  getTranslatedProperty,
  relativeUrlSlash,
  urlIsAbsolute,
} from "@shopware/helpers";
import { computed } from "vue";
import type {
  AnchorHTMLAttributes,
  CSSProperties,
  ComputedRef,
  ImgHTMLAttributes,
} from "vue";

import { useCmsElementConfig } from "#imports";

import type {
  CmsElementImage,
  CmsElementManufacturerLogo,
  DisplayMode,
} from "../types";

/**
 * Min-height the Storefront gives a cover image whose element has none.
 */
const COVER_MIN_HEIGHT_FALLBACK = "340px";

export type ImageContainerAttrs = {
  href?: string;
  target?: string;
  rel?: string;
};

export type UseCmsElementImage = {
  containerStyle: ComputedRef<CSSProperties>;
  anchorAttrs: ComputedRef<AnchorHTMLAttributes>;
  imageAttrs: ComputedRef<ImgHTMLAttributes>;
  imageContainerAttrs: ComputedRef<ImageContainerAttrs>;
  imageLink: ComputedRef<{ newTab: boolean; url: string }>;
  ariaLabel: ComputedRef<string>;
  isDecorative: ComputedRef<boolean>;
  displayMode: ComputedRef<DisplayMode>;
  isVideoElement: ComputedRef<boolean>;
  mimeType: ComputedRef<string | undefined>;
};

/**
 * Composable to get cms element image
 *
 * @category CMS (Shopping Experiences)
 */
export function useCmsElementImage(
  element: CmsElementImage | CmsElementManufacturerLogo,
): UseCmsElementImage {
  const { getConfigValue } = useCmsElementConfig(element);

  /**
   * Shopware saves an empty `minHeight` for image elements, and image blocks
   * such as `image-three-column` preset their slots to the `cover` display mode
   * without one. A cover image is positioned absolutely, so its container would
   * collapse to a height of 0. The Storefront falls back to 340px in that case
   * (`cms-element-image.html.twig`), and so do we.
   */
  const containerStyle: ComputedRef<CSSProperties> = computed(() => {
    const minHeight = getConfigValue("minHeight");

    if (!minHeight && getConfigValue("displayMode") === "cover") {
      return { minHeight: COVER_MIN_HEIGHT_FALLBACK };
    }

    return { minHeight };
  });

  const anchorAttrs = computed(() => ({
    href: getConfigValue("url"),
    target: getConfigValue("newTab") ? "_blank" : "_self",
  }));

  const imageLink = computed(() => ({
    newTab: element.data?.newTab,
    url: element.data?.url,
  }));

  const imageContainerAttrs = computed(() => {
    const attr: ImageContainerAttrs = {};
    if (imageLink.value.url) {
      attr.href = urlIsAbsolute(imageLink.value.url)
        ? imageLink.value.url
        : relativeUrlSlash(imageLink.value.url);
    }
    if (imageLink.value.newTab) {
      attr.target = "blank";
      attr.rel = "noopener noreferrer";
    }
    return attr;
  });

  /**
   * Names the link the image sits in, not the image itself. Shopware exposes
   * it on both `data` and `config`.
   */
  const ariaLabel = computed(
    () => element.data?.ariaLabel || getConfigValue("ariaLabel") || "",
  );

  // Config only, the element data carries no such field.
  const isDecorative = computed(() => !!getConfigValue("isDecorative"));

  const imageAttrs: ComputedRef<ImgHTMLAttributes> = computed(() => ({
    src: element.data?.media?.url,
    alt: isDecorative.value
      ? ""
      : getTranslatedProperty(element.data?.media, "alt"),
    srcset: getSrcSetForMedia(element.data?.media),
  }));

  const displayMode = computed(
    () => getConfigValue("displayMode") || "initial",
  );

  const isVideoElement = computed(() => {
    return !!element.data?.media?.mimeType?.includes("video");
  });

  const mimeType = computed(() => {
    return element.data?.media?.mimeType;
  });

  return {
    containerStyle,
    anchorAttrs,
    imageAttrs,
    imageContainerAttrs,
    imageLink,
    ariaLabel,
    isDecorative,
    displayMode,
    isVideoElement,
    mimeType,
  };
}
