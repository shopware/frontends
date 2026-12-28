import { cx } from "@/cms/client";

export function AccountSectionHeader({
  title,
  className,
}: {
  title: string;
  className?: string;
}) {
  return (
    <div className={cx("border-b border-shell-line pb-3", className)}>
      <h2 className="font-serif text-2xl leading-none text-surface-on-surface">
        {title}
      </h2>
    </div>
  );
}
