import React from 'react';
import { twMerge } from 'tailwind-merge';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';
type Size = 'sm' | 'md';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: React.ComponentType<{className?: string;}>;
}

const variants: Record<Variant, string> = {
  primary:
  'bg-ink text-white border border-ink hover:bg-[#2a2d34] active:bg-ink disabled:bg-ink/40 disabled:border-ink/10',
  secondary:
  'bg-surface text-ink border border-line-strong hover:bg-raised active:bg-line/60 disabled:text-ink-subtle',
  ghost: 'bg-transparent text-ink-muted border border-transparent hover:bg-line/50 hover:text-ink',
  danger: 'bg-danger text-white border border-danger hover:bg-[#8f1e17]',
  accent: 'bg-accent text-white border border-accent hover:bg-accent-strong'
};

const sizes: Record<Size, string> = {
  sm: 'h-8 px-2.5 text-[13px] gap-1.5',
  md: 'h-9 px-3.5 text-[13px] gap-2'
};

export function Button({
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={twMerge(
        'inline-flex items-center justify-center rounded font-medium tracking-[-0.005em] transition-colors duration-150 ease-swift disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        sizes[size],
        className
      )}>
      
      {Icon ? <Icon className="h-3.5 w-3.5 shrink-0" /> : null}
      {children}
    </button>);

}