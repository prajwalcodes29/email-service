import React from 'react';
import { twMerge } from 'tailwind-merge';
import { ArrowDownRightIcon, ArrowUpRightIcon } from 'lucide-react';

interface MetricTileProps {
  label: string;
  value: string;
  sub?: string;
  delta?: number;
  deltaGoodWhenNegative?: boolean;
  emphasis?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function MetricTile({
  label,
  value,
  sub,
  delta,
  deltaGoodWhenNegative = false,
  emphasis = false,
  className,
  children
}: MetricTileProps) {
  const positive = (delta ?? 0) >= 0;
  const good = deltaGoodWhenNegative ? !positive : positive;
  const Arrow = positive ? ArrowUpRightIcon : ArrowDownRightIcon;
  return (
    <div className={twMerge('px-4 py-3.5', className)}>
      <p className="text-2xs font-medium uppercase tracking-[0.06em] text-ink-subtle">{label}</p>
      <div className="mt-1.5 flex items-baseline gap-2">
        <span
          className={twMerge(
            'tabular font-semibold tracking-[-0.02em] text-ink',
            emphasis ? 'text-[28px] leading-8' : 'text-[20px] leading-6'
          )}>
          
          {value}
        </span>
        {typeof delta === 'number' ?
        <span
          className={twMerge(
            'tabular inline-flex items-center gap-0.5 text-xs font-medium',
            good ? 'text-ok' : 'text-danger'
          )}>
          
            <Arrow className="h-3 w-3" />
            {Math.abs(delta).toFixed(1)}%
          </span> :
        null}
      </div>
      {sub ? <p className="mt-1 text-xs text-ink-muted">{sub}</p> : null}
      {children}
    </div>);

}