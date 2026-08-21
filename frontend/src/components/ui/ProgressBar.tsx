import React from 'react';
import { twMerge } from 'tailwind-merge';

export function ProgressBar({
  value,
  tone = 'ink',
  className,
  label





}: {value: number;tone?: 'ink' | 'accent' | 'ok' | 'warn' | 'danger';className?: string;label?: string;}) {
  const tones = {
    ink: 'bg-ink',
    accent: 'bg-accent',
    ok: 'bg-ok',
    warn: 'bg-warn',
    danger: 'bg-danger'
  };
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={twMerge('h-1.5 w-full overflow-hidden rounded-full bg-line', className)}>
      
      <div
        className={twMerge('h-full rounded-full transition-[width] duration-300 ease-swift', tones[tone])}
        style={{ width: `${pct}%` }} />
      
    </div>);

}

export function SegmentedBar({
  segments,
  className



}: {segments: {label: string;value: number;color: string;}[];className?: string;}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <div className={twMerge('flex h-2 w-full overflow-hidden rounded-full bg-line', className)}>
      {segments.map((s) =>
      <div
        key={s.label}
        title={`${s.label}: ${s.value.toLocaleString()}`}
        style={{ width: `${s.value / total * 100}%`, backgroundColor: s.color }}
        className="h-full transition-[width] duration-300 ease-swift" />

      )}
    </div>);

}