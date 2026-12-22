import type { DefineComponent } from "vue";

// Docs snippets render components that the surrounding guide describes but this
// project does not define (a CMS page builder, a product card, layout parts).
// The Vue content mapper reports an unknown component as an error, so they are
// declared here with open props. Add a name when a new snippet uses one.
type SnippetComponent = DefineComponent<Record<string, unknown>>;

declare module "vue" {
  interface GlobalComponents {
    ExternalCmsPage: SnippetComponent;
    GlobalBanner: SnippetComponent;
    ImageCircle: SnippetComponent;
    LayoutFooter: SnippetComponent;
    LayoutHeader: SnippetComponent;
    LayoutNotifications: SnippetComponent;
    PageBuilder: SnippetComponent;
    ProductCard: SnippetComponent;
    ProductConfigurator: SnippetComponent;
    ProductPrice: SnippetComponent;
    StoryblokComponent: SnippetComponent;
  }
}

export {};
