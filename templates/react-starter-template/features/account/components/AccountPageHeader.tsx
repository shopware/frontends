import type { Ref } from "react";

import { cx } from "@/cms/client";

const HEADING_CLASS =
  "font-serif text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.95] tracking-[-0.02em] text-surface-on-surface";

const FOCUSABLE_HEADING_CLASS = `${HEADING_CLASS} focus:outline-hidden`;

export function AccountPageHeader({
  title,
  subtitle,
  className,
  headingRef,
}: {
  title: string;
  subtitle?: string;
  className?: string;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  return (
    <div className={cx("flex flex-col gap-4", className)}>
      <h1
        ref={headingRef}
        tabIndex={headingRef ? -1 : undefined}
        className={headingRef ? FOCUSABLE_HEADING_CLASS : HEADING_CLASS}
      >
        {title}
      </h1>
      {subtitle ? (
        <p className="max-w-xl self-stretch text-surface-on-surface-variant">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
