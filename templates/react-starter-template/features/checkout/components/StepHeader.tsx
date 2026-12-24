import type { ReactNode } from "react";

export type StepHeaderProps = {
  step: number;
  label: string;
  children: ReactNode;
};

export function StepHeader({ step, label, children }: StepHeaderProps) {
  const headingId = `checkout-step-${step}-heading`;
  return (
    <section className="mb-14 md:mb-16" aria-labelledby={headingId}>
      <div className="mb-8 flex items-baseline gap-5 border-b border-shell-line pb-4">
        <span
          aria-hidden="true"
          className="text-[0.6875rem] font-medium tracking-[0.14em] text-surface-on-surface-variant tabular-nums"
        >
          {String(step).padStart(2, "0")}
        </span>
        <h2
          id={headingId}
          tabIndex={-1}
          className="font-serif text-[2rem] leading-none text-surface-on-surface focus:outline-hidden"
        >
          {label}
        </h2>
      </div>
      <div>{children}</div>
    </section>
  );
}
