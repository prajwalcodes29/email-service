import React from 'react';
import { twMerge } from 'tailwind-merge';

const base =
'w-full rounded border border-line-strong bg-surface px-2.5 text-[13px] text-ink placeholder:text-ink-subtle transition-colors duration-150 ease-swift focus:border-ink focus:outline-none focus:ring-0 disabled:bg-raised disabled:text-ink-subtle';

export function Label({
  children,
  hint,
  htmlFor




}: {children: React.ReactNode;hint?: string;htmlFor?: string;}) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between gap-3">
      <span className="text-xs font-medium text-ink">{children}</span>
      {hint ? <span className="text-2xs text-ink-subtle">{hint}</span> : null}
    </label>);

}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return <input ref={ref} {...props} className={twMerge(base, 'h-9', className)} />;
  }
);

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={twMerge(base, 'py-2 leading-relaxed', className)} />;
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={twMerge(base, 'h-9 pr-8 appearance-none bg-surface', className)}>
      {children}
    </select>);

}

export function FieldRow({
  label,
  hint,
  children,
  className





}: {label: string;hint?: string;children: React.ReactNode;className?: string;}) {
  return (
    <div className={className}>
      <Label hint={hint}>{label}</Label>
      {children}
    </div>);

}