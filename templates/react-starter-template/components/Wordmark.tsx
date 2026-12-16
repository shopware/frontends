import { cx } from "@/cms/client";

export type WordmarkProps = {
  name: string;
  decorative?: boolean;
  className?: string;
};

export function Wordmark({ name, decorative, className }: WordmarkProps) {
  return (
    <span
      className={cx(
        "inline-flex flex-col items-start gap-1.5 leading-none whitespace-nowrap",
        className,
      )}
      aria-hidden={decorative || undefined}
    >
      <span
        aria-hidden="true"
        className="font-sans text-[0.625rem] font-semibold tracking-[0.16em] uppercase sm:tracking-[0.24em]"
      >
        Shopware <span className="font-normal opacity-70">Composable</span>
      </span>
      <span
        aria-hidden="true"
        className="font-serif font-normal tracking-[0.2em] uppercase [margin-right:-0.2em]"
      >
        {name}
      </span>
      {decorative ? null : (
        <span className="sr-only">{`Shopware Composable ${name}`}</span>
      )}
    </span>
  );
}
