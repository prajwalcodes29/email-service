import React from 'react';

export function EmptyState({
  icon: Icon,
  title,
  description,
  action





}: {icon: React.ComponentType<{className?: string;}>;title: string;description: string;action?: React.ReactNode;}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-raised">
        <Icon className="h-4 w-4 text-ink-subtle" />
      </span>
      <h3 className="mt-3 text-[13px] font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>);

}