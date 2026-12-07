export type FieldLabelProps = {
  htmlFor: string;
  label: string;
  required?: boolean;
};

export function FieldLabel({
  htmlFor,
  label,
  required = false,
}: FieldLabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 block text-[0.6875rem] font-medium tracking-[0.14em] text-surface-on-surface uppercase"
    >
      {label}
      {required ? (
        <span aria-hidden="true" className="ml-0.5 text-states-error">
          *
        </span>
      ) : null}
    </label>
  );
}
