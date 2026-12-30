import type { CSSProperties } from "vue";

import type { Schemas } from "#shopware";

export type SourceType = "static" | "mapped";

export type Position = "left" | "center" | "right";

export type DisplayMode =
  | Exclude<CSSProperties["objectFit"], undefined>
  | "standard";

export type MediaDisplayMode = "standard" | "stretch" | "cover";

export type BoxLayout = "standard" | "image" | "minimal";

export type VerticalAlign = "flex-start" | "center" | "flex-end" | "";

export type ElementConfig<VALUE_TYPE> = {
  source: SourceType;
  value: VALUE_TYPE;
};

type TextElementConfig = {
  content: ElementConfig<string>;
  verticalAlign: ElementConfig<VerticalAlign>;
};

type ElementFieldConfig = {
  name: string;
  source: SourceType;
  value: string | null;
  apiAlias: string;
};

// Text
export type CmsElementText = Omit<Schemas["CmsSlot"], "config"> & {
  type: "text" | typeof String;
  slot: typeof String;
  config: TextElementConfig;
  fieldConfig: ElementFieldConfig[];
  data: {
    content: string;
    apiAlias: "cms_text";
  };
  translated: {
    config: TextElementConfig;
  };
};

// HTML
export type CmsElementHtml = Omit<Schemas["CmsSlot"], "config"> & {
  type: "html";
  data: {
    content: string;
    apiAlias: "cms_html";
  };
};

// Image

type ImageElementConfig = {
  url: ElementConfig<string>;
  media: ElementConfig<string>;
  newTab: ElementConfig<boolean>;
  product: ElementConfig<string>;
  ariaLabel?: ElementConfig<string | null>;
  boxLayout: ElementConfig<BoxLayout>;
  displayMode: ElementConfig<DisplayMode>;
  minHeight: ElementConfig<string | number>;
  fetchPriorityHigh?: ElementConfig<boolean>;
  isDecorative?: ElementConfig<boolean>;
  verticalAlign: ElementConfig<VerticalAlign>;
  horizontalAlign: ElementConfig<VerticalAlign>;
};

export type CmsElementImage = Omit<Schemas["CmsSlot"], "config"> & {
  type: "image";
  config: ImageElementConfig;
  data: {
    mediaId: string;
    url: string;
    newTab: boolean;
    ariaLabel?: string | null;
    apiAlias: "cms_image";
    media: Schemas["Media"];
  };
};

// Image Slider
export type SliderElementConfig = {
  minWidth?: ElementConfig<string>;
  minHeight: ElementConfig<string | number>;
  verticalAlign?: ElementConfig<VerticalAlign>;
  displayMode?: ElementConfig<"standard" | "cover" | "contain">;
  navigationDots?: ElementConfig<"outside" | "inside" | "none" | "">;
  navigationArrows?: ElementConfig<"outside" | "inside" | "none" | "">;
};

type ImageSliderElementConfig = ImageElementConfig &
  SliderElementConfig & {
    sliderItems: ElementConfig<
      Array<{
        url: null | string;
        newTab: boolean;
        mediaId: string;
        mediaUrl: string;
      }>
    >;
  };

export type CmsElementImageSlider = Omit<Schemas["CmsSlot"], "config"> & {
  type: "image-slider";
  config: ImageSliderElementConfig;
  data: {
    apiAlias: "cms_image_slider";
    navigation: unknown;
    sliderItems: {
      url: string;
      newTab: boolean;
      media: Schemas["Media"];
      mediaId: string;
      apiAlias: "cms_image_slider_item";
    }[];
  };
};

// Image Gallery

type ImageGalleryElementConfig = ImageSliderElementConfig & {
  galleryPosition: ElementConfig<Position>;
  magnifierOverGallery: ElementConfig<boolean>;
  keepAspectRatioOnZoom: ElementConfig<boolean>;
  fullScreen: ElementConfig<boolean>;
  zoom: ElementConfig<boolean>;
};

export type CmsElementImageGallery = Omit<Schemas["CmsSlot"], "config"> & {
  type: "image-gallery";
  config: ImageGalleryElementConfig;
  data: {
    // actually a CmsElementImageSlider data, consider unify this
    apiAlias: "cms_image_slider";
    navigation: unknown;
    sliderItems: Array<
      | {
          url: null | string;
          newTab: boolean;
          media: Schemas["Media"];
          apiAlias: "cms_image_slider_item";
        }
      | Schemas["ProductMedia"]
    >;
  };
};

// Video
type VideoElementConfig = {
  media: ElementConfig<string | null>;
  displayMode: ElementConfig<MediaDisplayMode>;
  minHeight: ElementConfig<string | null>;
  verticalAlign: ElementConfig<VerticalAlign | null>;
  horizontalAlign: ElementConfig<VerticalAlign | null>;
  ariaLabel: ElementConfig<string | null>;
  autoPlay: ElementConfig<boolean>;
  muted: ElementConfig<boolean>;
  loop: ElementConfig<boolean>;
  playsInline: ElementConfig<boolean>;
  showControls: ElementConfig<boolean>;
  showCover: ElementConfig<boolean>;
};

export type CmsElementVideo = Omit<Schemas["CmsSlot"], "config"> & {
  type: "video";
  config: VideoElementConfig;
  data: {
    mediaId: string | null;
    url: string | null;
    newTab: boolean | null;
    ariaLabel: string | null;
    apiAlias: "cms_video";
    media:
      | (Schemas["Media"] & {
          extensions?: {
            videoCoverMedia?: Schemas["Media"];
          };
        })
      | null;
  };
};

// YouTube video
type YouTubeVideoElementConfig = {
  end: ElementConfig<string>;
  url: ElementConfig<string>;
  loop: ElementConfig<boolean>;
  start: ElementConfig<string>;
  videoID: ElementConfig<string>;
  autoPlay: ElementConfig<boolean>;
  displayMode: ElementConfig<DisplayMode>;
  previewMedia: ElementConfig<string>;
  showControls: ElementConfig<boolean>;
  needsConfirmation: ElementConfig<boolean>;
  advancedPrivacyMode: ElementConfig<boolean>;
};
export type CmsElementYoutubeVideo = Omit<Schemas["CmsSlot"], "config"> & {
  type: "youtube-video";
  config: YouTubeVideoElementConfig;
  data: {
    mediaId: string | null;
    url: null | string;
    newTab: null | boolean;
    media: null | Schemas["Media"];
    apiAlias: "cms_image";
  };
};

// Vimeo video
type VimeoVideoElementConfig = {
  loop: ElementConfig<boolean>;
  color: ElementConfig<string>;
  title: ElementConfig<boolean>;
  mute: ElementConfig<boolean>;
  byLine: ElementConfig<boolean>;
  videoID: ElementConfig<string>;
  autoplay: ElementConfig<boolean>;
  controls: ElementConfig<boolean>;
  portrait: ElementConfig<boolean>;
  doNotTrack: ElementConfig<boolean>;
  previewMedia: ElementConfig<string>;
  needsConfirmation: ElementConfig<boolean>;
};

export type CmsElementVimeoVideo = Omit<Schemas["CmsSlot"], "config"> & {
  type: "vimeo-video";
  config: VimeoVideoElementConfig;
  data: {
    mediaId: string | null; // actually a CmsElementImage data, consider unify this
    url: null | string;
    newTab: null | boolean;
    media: null | Schemas["Media"];
    apiAlias: "cms_image";
  };
};

// Product Box

type ProductBoxElementConfig = {
  boxLayout: ElementConfig<BoxLayout>;
  product: ElementConfig<string>;
};

export type CmsElementProductBox = Omit<Schemas["CmsSlot"], "config"> & {
  type: "product-box";
  config: ProductBoxElementConfig;
  data: {
    productId: string;
    product: Schemas["Product"];
    apiAlias: "cms_product_box";
  };
};

// Product Slider

type ProductSliderElementConfig = {
  title: ElementConfig<string>;
  border: ElementConfig<boolean>;
  rotate: ElementConfig<boolean>;
  products: ElementConfig<string[]>;
  boxLayout: ElementConfig<BoxLayout>;
  elMinWidth: ElementConfig<string>;
  navigation: ElementConfig<boolean>;
  displayMode: ElementConfig<DisplayMode>;
  verticalAlign: ElementConfig<VerticalAlign>;
  productStream: ElementConfig<string>;
  productStreamSorting: ElementConfig<string>;
  cta?: ElementConfig<boolean>;
};

export type CmsElementProductSlider = Omit<Schemas["CmsSlot"], "config"> & {
  type: "product-slider";
  config: ProductSliderElementConfig;
  data: {
    apiAlias: "cms_product_slider";
    products: Schemas["Product"][];
  };
};

// Sidebar Filter (Sidebar filter)

type CmsSidebarFilterElementConfig = {
  boxLayout: ElementConfig<BoxLayout>;
  content: ElementConfig<string>;
  displayMode: ElementConfig<DisplayMode>;
  media: ElementConfig<string>;
  minHeight: ElementConfig<string | number>;
  newTab: ElementConfig<boolean>;
  url: ElementConfig<string>;
  verticalAlign: ElementConfig<VerticalAlign>;
};

export type CmsElementSidebarFilter = Omit<Schemas["CmsSlot"], "config"> & {
  type: "sidebar-filter";
  config: CmsSidebarFilterElementConfig;
};

// Product Listing

type CmsProductListingElementConfig = {
  filters: ElementConfig<string>;
  boxLayout: ElementConfig<BoxLayout>;
  showSorting: ElementConfig<boolean>;
  defaultSorting: ElementConfig<string>;
  useCustomSorting: ElementConfig<boolean>;
  availableSortings: ElementConfig<string[]>;
  propertyWhitelist: ElementConfig<string[]>;
};

export type CmsElementProductListing = Omit<Schemas["CmsSlot"], "config"> & {
  type: "product-listing";
  config: CmsProductListingElementConfig;
  data: {
    apiAlias: "cms_product_listing";
    listing: Schemas["ProductListingResult"];
  };
};

// Category Navigation

type CategoryNavigationElementConfig = unknown;

export type CmsElementCategoryNavigation = Omit<
  Schemas["CmsSlot"],
  "config"
> & {
  type: "category-navigation";
  config: CategoryNavigationElementConfig;
};

type ProductDescriptionReviewsElementConfig = {
  product: ElementConfig<string>;
  alignment: ElementConfig<VerticalAlign>;
};

export type CmsElementProductDescriptionReviews = Omit<
  Schemas["CmsSlot"],
  "config"
> & {
  type: "product-description-reviews";
  config: ProductDescriptionReviewsElementConfig;
  data: {
    productId: null | string;
    ratingSuccess: boolean;
    product?: Schemas["Product"];
    reviews: {
      elements: Schemas["ProductReview"][];
    };
    apiAlias: "cms_product_description_reviews";
  };
};

// Buy Box

type BuyBoxElementConfig = ProductDescriptionReviewsElementConfig;
// buy box has the same interface in data as product description reviews! unify later
export type CmsElementBuyBox = Omit<Schemas["CmsSlot"], "config"> & {
  type: "buy-box";
  config: BuyBoxElementConfig;
  data: {
    configuratorSettings: Schemas["PropertyGroup"][] | null;
    productId: null | string;
    ratingSuccess: boolean;
    product?: Schemas["Product"];
    reviews: Schemas["ProductReview"][];
    apiAlias: "cms_product_description_reviews";
  };
};

// Cross Selling

type CrossSellingElementConfig = {
  product: ElementConfig<string>;
  alignment: ElementConfig<VerticalAlign>;
  boxLayout: ElementConfig<BoxLayout>;
  elMinWidth: ElementConfig<string>;
  displayMode: ElementConfig<DisplayMode>;
};

export type CmsElementCrossSelling = Omit<Schemas["CmsSlot"], "config"> & {
  type: "cross-selling";
  config: CrossSellingElementConfig;
  data: {
    apiAlias: "cms_cross_selling";
    crossSellings: Schemas["CrossSellingElement"][];
  };
};

// Recommended Bundles

type RecommendedBundlesElementConfig = Pick<
  ProductSliderElementConfig,
  | "title"
  | "border"
  | "rotate"
  | "boxLayout"
  | "elMinWidth"
  | "displayMode"
  | "verticalAlign"
> & {
  product: ElementConfig<string>;
  showCurrentProductFirstInBundle: ElementConfig<boolean>;
  cta: ElementConfig<boolean>;
  showBundleName: ElementConfig<boolean>;
  limitInitiallyShownBundles: ElementConfig<boolean>;
  maxVisibleBundles: ElementConfig<number>;
  navigationArrows: ElementConfig<"inside" | "outside" | null>;
  autoplayTimeout: ElementConfig<number>;
  speed: ElementConfig<number>;
};

export type CmsElementRecommendedBundles = Omit<
  Schemas["CmsSlot"],
  "config"
> & {
  type: "recommended-bundles";
  config: RecommendedBundlesElementConfig;
  data:
    | {
        bundle: Schemas["Product"] | null;
        bundleItems: Schemas["Product"][] | null;
      }[]
    | null;
};

// Form (newsletter and contact form types)

type FormElementConfig = {
  type: ElementConfig<"contact" | "newsletter">;
  title: ElementConfig<string>;
  mailReceiver: ElementConfig<string[]>;
  confirmationText: ElementConfig<string>;
  defaultMailReceiver: ElementConfig<boolean>;
};

export type CmsElementForm = Omit<Schemas["CmsSlot"], "config"> & {
  type: "form";
  config: FormElementConfig;
  data: Schemas["Salutation"][];
};

// Product Name
export type CmsElementProductName = Omit<Schemas["CmsSlot"], "config"> & {
  type: "product-name";
  config: TextElementConfig;
  fieldConfig: ElementFieldConfig[];
  data: {
    content: string;
    apiAlias: "cms_text";
  };
  translated: {
    config: TextElementConfig;
  };
};

// Category Name
type CategoryNameElementConfig = {
  content: ElementConfig<string>;
  verticalAlign?: ElementConfig<VerticalAlign | null>;
};

export type CmsElementCategoryName = Omit<Schemas["CmsSlot"], "config"> & {
  type: "category-name";
  config: CategoryNameElementConfig;
  data: {
    content: string | null;
    apiAlias: "cms_text";
  };
};

// Manufacturer Logo
export type CmsElementManufacturerLogo = Omit<Schemas["CmsSlot"], "config"> & {
  type: "manufacturer-logo";
  config: ImageElementConfig;
  data: {
    mediaId: string;
    url: string;
    newTab: boolean;
    ariaLabel?: string | null;
    apiAlias: "cms_manufacturer_logo";
    media: Schemas["Media"];
  };
};
