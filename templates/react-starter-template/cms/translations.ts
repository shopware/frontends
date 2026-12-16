import { getCmsTranslate } from "@shopware/helpers";
import { defu } from "defu";

export type CmsTranslations = {
  [key: string]: string | CmsTranslations;
};

export function withTranslationDefaults<DEFAULTS extends CmsTranslations>(
  translations: CmsTranslations | undefined,
  defaults: DEFAULTS,
): DEFAULTS {
  return defu(translations ?? {}, defaults) as DEFAULTS;
}

export { getCmsTranslate };

export function getCmsPlural(
  message: string,
  locale: string,
  count: number,
): string {
  const forms = message.split(/\s*\|\s*/);
  const category = new Intl.PluralRules(locale).select(count);
  const form =
    category === "one"
      ? forms[0]
      : category === "few" && forms.length > 2
        ? forms[1]
        : forms.at(-1);
  return getCmsTranslate(form ?? "", { count });
}
