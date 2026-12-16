"use client";

import { useContentLang } from "@/i18n/ContentLanguageProvider";

export function OrderMethodCard({
  label,
  title,
  description,
}: {
  label: string;
  title?: string;
  description?: string;
}) {
  const contentLang = useContentLang();
  return (
    <div>
      <h3 className="mb-3 text-[0.6875rem] font-medium tracking-[0.14em] text-surface-on-surface-variant uppercase">
        {label}
      </h3>
      <div className="border-l border-shell-ink pl-4">
        <div
          className="text-sm leading-relaxed text-surface-on-surface"
          lang={contentLang}
        >
          {title}
        </div>
        {description ? (
          <div className="mt-0.5 text-sm leading-relaxed text-surface-on-surface-variant">
            {description}
          </div>
        ) : null}
      </div>
    </div>
  );
}
