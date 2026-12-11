"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";

import { useCmsActions } from "../../actions/CmsActionsContext";
import type {
  CmsActionResult,
  CmsActions,
} from "../../actions/CmsActionsContext";
import { cx } from "../../helpers/cx";
import { SpinnerIcon } from "../icons";
import { notifyActionError, notifyActionFailure } from "./actionNotifications";
import type { SwFormSalutation } from "./formSalutations";
import { fieldAria, fieldErrorId } from "./formValidation";
import type { FormField } from "./useFormValidation";

const INPUT_CLASS =
  "appearance-none relative block w-full min-h-12 px-4 py-3 border bg-surface-surface placeholder-surface-on-surface-variant text-surface-on-surface rounded-sm text-sm transition-colors duration-300 ease-editorial hover:border-surface-on-surface focus:outline-hidden focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 focus:z-10";
const INPUT_ERROR_CLASS = "border-states-error focus:border-states-error";
const INPUT_VALID_CLASS = "border-outline-outline focus:border-brand-primary";
export const FORM_SELECT_CLASS = `${INPUT_CLASS} ${INPUT_VALID_CLASS}`;
export const FORM_SELECT_ERROR_CLASS = `${INPUT_CLASS} ${INPUT_ERROR_CLASS}`;
export const FORM_LABEL_CLASS =
  "mb-2 block text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-surface-on-surface";
export const FORM_TITLE_CLASS =
  "mb-10 border-b border-outline-outline-variant pb-5 font-serif text-[clamp(2rem,4vw,3rem)] font-normal leading-none tracking-[-0.02em] text-surface-on-surface";
export const FORM_BUSY_CLASS =
  "absolute inset-0 z-10 flex items-center justify-center bg-surface-surface/60";
export const FORM_SPINNER_CLASS =
  "h-8 w-8 animate-spin text-surface-on-surface-variant";
export const FORM_ALERT_CLASS =
  "mt-6 rounded-sm border border-states-error p-4";
export const FORM_SUBMIT_CLASS =
  "inline-flex min-h-12 items-center justify-center rounded-sm bg-brand-primary px-10 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-brand-on-primary transition-colors duration-300 ease-editorial hover:bg-brand-primary-hover focus:outline-hidden focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 disabled:opacity-75";
export const FORM_SUCCESS_CLASS =
  "py-12 text-center font-serif text-3xl leading-tight text-surface-on-surface";
const ERROR_MESSAGE_CLASS = "pt-2 text-xs text-states-error";

export function useFormSubmit(
  validateAll: () => boolean,
  submit: (actions: CmsActions) => Promise<CmsActionResult>,
  messages?: Record<string, string>,
) {
  const actions = useCmsActions();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function invokeSubmit() {
    if (loading || !validateAll()) return;
    setLoading(true);
    try {
      const result = await submit(actions);
      if (result.ok) setSent(true);
      else notifyActionFailure(actions, result, { messages });
    } catch (error) {
      notifyActionError(actions, error, { messages });
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,
    sent,
    onSubmit: (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void invokeSubmit();
    },
  };
}

type FormShellProps = ReturnType<typeof useFormSubmit> & {
  title: string;
  confirmation: string;
  submitLabel: string;
  children: ReactNode;
};

export function FormShell({
  title,
  confirmation,
  submitLabel,
  loading,
  sent,
  onSubmit,
  children,
}: FormShellProps) {
  return (
    <form className="w-full relative" onSubmit={onSubmit}>
      {loading && (
        <div className={FORM_BUSY_CLASS}>
          <SpinnerIcon className={FORM_SPINNER_CLASS} />
        </div>
      )}
      <h3 className={FORM_TITLE_CLASS}>{title}</h3>
      {!sent && (
        <>
          <div className="grid grid-cols-12 gap-x-5 gap-y-6">{children}</div>
          <div className="flex justify-end mt-10">
            <button
              className={FORM_SUBMIT_CLASS}
              type="submit"
              disabled={loading}
            >
              {submitLabel}
            </button>
          </div>
        </>
      )}
      <div role="status">
        {sent && <p className={FORM_SUCCESS_CLASS}>{confirmation}</p>}
      </div>
    </form>
  );
}

export function FormError({
  id,
  error,
  className = ERROR_MESSAGE_CLASS,
}: {
  id: string;
  error: string | undefined;
  className?: string;
}) {
  return error ? (
    <span id={fieldErrorId(id)} className={className}>
      {error}
    </span>
  ) : null;
}

type FormTextFieldProps = FormField & {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  className: string;
  placeholder: string;
  type?: string;
  autoComplete?: string;
  rows?: number;
};

export function FormTextField({
  id,
  label,
  className,
  error,
  required,
  onChange,
  type = "text",
  rows,
  ...control
}: FormTextFieldProps) {
  const props = {
    ...control,
    ...fieldAria(id, { error, required }),
    id,
    className: cx(INPUT_CLASS, error ? INPUT_ERROR_CLASS : INPUT_VALID_CLASS),
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
  };
  return (
    <div className={className}>
      <label htmlFor={id} className={FORM_LABEL_CLASS}>
        {required ? `${label} *` : label}
      </label>
      {rows ? (
        <textarea {...props} rows={rows} />
      ) : (
        <input {...props} type={type} />
      )}
      <FormError id={id} error={error} />
    </div>
  );
}

type FormSalutationSelectProps = {
  id: string;
  label: string;
  placeholder: string;
  salutations: SwFormSalutation[];
  value: string;
  onChange: (value: string) => void;
};

export function FormSalutationSelect({
  id,
  label,
  placeholder,
  salutations,
  value,
  onChange,
}: FormSalutationSelectProps) {
  return (
    <div className="col-span-12 md:col-span-4">
      <label htmlFor={id} className={FORM_LABEL_CLASS}>
        {label}
      </label>
      <select
        id={id}
        name="salutation"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={FORM_SELECT_CLASS}
      >
        <option disabled value="">
          {placeholder}
        </option>
        {salutations.map((salutation) => (
          <option key={salutation.id} value={salutation.id}>
            {salutation.displayName}
          </option>
        ))}
      </select>
    </div>
  );
}

type FormPrivacyCheckboxProps = Omit<FormField, "onBlur"> & {
  id: string;
  legend: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function FormPrivacyCheckbox({
  id,
  legend,
  label,
  checked,
  onChange,
  ref,
  error,
  required,
}: FormPrivacyCheckboxProps) {
  return (
    <fieldset className="col-span-12">
      <legend className={FORM_LABEL_CLASS}>{`${legend} *`}</legend>
      <div className="flex gap-3 items-start">
        <input
          {...fieldAria(id, { error, required })}
          id={id}
          ref={ref}
          name="privacy"
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className={cx(
            "mt-1 h-4 w-4 shrink-0 rounded-none border accent-brand-primary focus:ring-2 focus:ring-brand-primary focus:ring-offset-2",
            error ? "border-states-error" : "border-outline-outline",
          )}
        />
        <div>
          <label
            className={cx(
              "text-sm",
              error ? "text-states-error" : "text-surface-on-surface",
            )}
            htmlFor={id}
          >
            {label}
          </label>
          <FormError
            id={id}
            error={error}
            className={cx("block", ERROR_MESSAGE_CLASS)}
          />
        </div>
      </div>
    </fieldset>
  );
}
