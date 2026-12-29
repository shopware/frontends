import { type ConfigBase, mergeConfigs } from "@unocss/core";
import starterConfig from "vue-starter-template/uno.config";

const sansStack =
  "'Archivo Variable', system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";

const shortcuts = {
  "b2b-container": "container mx-auto px-6 sm:px-0",
  "b2b-section": "!my-0 py-14 md:py-20 text-surface-on-surface",
  "b2b-tint": "bg-surface-surface-variant",
  "b2b-heading": "mb-8 md:[--rte-h2-size:2.75rem] md:[--rte-h2-line:1.05]",
  "b2b-stage": "!my-0",
  "b2b-usp":
    "!my-0 bg-ink py-7 text-base text-white/80 [--rte-h2-size:1.125rem] [--rte-h2-line:1.5rem] [--rte-heading-mb:0.25rem] [--rte-flow:0] [&_h2]:text-white",
  "b2b-crew-kit": "w-full",
  "b2b-tiles": "mb-6",
  "b2b-cutout-banner": "w-full",
  "b2b-button":
    "inline-flex min-h-12 items-center justify-center gap-2 rounded bg-brand-primary px-5 py-2 font-semibold text-white transition-colors hover:bg-brand-primary-hover aria-disabled:(cursor-not-allowed bg-plate text-surface-on-surface-variant)",
};

const b2bConfig: ConfigBase = {
  theme: {
    colors: {
      ink: "#0B1D36",
      plate: "#E6EDF5",
      signal: "#FFC21A",
      ok: "#0B6B3A",
      warn: "#A13A00",

      "brand-primary": "#0F2F57",
      "brand-primary-hover": "#1B4A85",
      "brand-primary-pressed": "#0A2240",
      "brand-secondary": "#DCE8F7",
      "brand-secondary-hover": "#C5D9F1",
      "brand-secondary-pressed": "#C5D9F1",
      "brand-on-secondary": "#0F2F57",
      "brand-tertiary": "#EDF2F7",
      "brand-tertiary-hover": "#E3EAF2",
      "brand-tertiary-pressed": "#E3EAF2",
      "brand-on-tertiary": "#14202E",

      "surface-on-surface": "#14202E",
      "surface-on-background": "#14202E",
      "surface-on-surface-variant": "#4E5D6E",
      "surface-surface-variant": "#F4F7FA",
      "surface-surface-primary": "#DCE8F7",
      "surface-on-surface-primary": "#0F2F57",
      "surface-inverse-surface": "#14202E",
      "surface-surface-container-low": "#F4F7FA",
      "surface-surface-container": "#EDF2F7",
      "surface-surface-container-high": "#E3EAF2",
      "surface-surface-container-highest": "#D9E2EC",

      "outline-outline": "#6B7A8B",
      "outline-outline-variant": "#CBD5E0",
      "outline-outline-primary": "#0F2F57",
    },
    fontFamily: {
      sans: sansStack,
      inter: sansStack,
      serif: sansStack,
    },
    container: {
      maxWidth: {
        sm: "37rem",
        md: "45rem",
        lg: "61rem",
        xl: "77rem",
        "2xl": "90rem",
      },
    },
  },
  rules: [
    ["font-['Noto_Serif']", { "font-family": sansStack, "font-weight": "700" }],
  ],
  shortcuts,
  safelist: Object.keys(shortcuts),
};

export default mergeConfigs([starterConfig, b2bConfig]);
