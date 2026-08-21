import React from 'react';
import { twMerge } from 'tailwind-merge';

export function Panel({
  children,
  className,
  as: Tag = 'section'




}: {children: React.ReactNode;className?: string;as?: 'section' | 'div' | 'article';}) {
  return (
    <Tag
      className={twMerge(
        'rounded-lg border border-line bg-surface shadow-card overflow-hidden',
        className
      )}>
      
      {children}
    </Tag>);

}

export function PanelHeader({
  title,
  subtitle,
  actions,
  className





}: {title: React.ReactNode;subtitle?: React.ReactNode;actions?: React.ReactNode;className?: string;}) {
  return (
    <header
      className={twMerge(
        'flex items-start justify-between gap-4 border-b border-line px-4 py-3',
        className
      )}>
      
      <div className="min-w-0">
        <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-xs text-ink-subtle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>);

}