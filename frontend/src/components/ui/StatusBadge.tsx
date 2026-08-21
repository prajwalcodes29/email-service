import React from 'react';
import { twMerge } from 'tailwind-merge';

type Tone = 'neutral' | 'ok' | 'warn' | 'danger' | 'info' | 'accent';

const tones: Record<Tone, string> = {
  neutral: 'bg-line/60 text-ink-muted',
  ok: 'bg-ok-soft text-ok',
  warn: 'bg-warn-soft text-warn',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
  accent: 'bg-accent-soft text-accent-strong'
};

const map: Record<string, {label: string;tone: Tone;pulse?: boolean;}> = {
  draft: { label: 'Draft', tone: 'neutral' },
  scheduled: { label: 'Scheduled', tone: 'info' },
  sending: { label: 'Sending', tone: 'accent', pulse: true },
  paused: { label: 'Paused', tone: 'warn' },
  completed: { label: 'Completed', tone: 'ok' },
  failed: { label: 'Failed', tone: 'danger' },
  healthy: { label: 'Healthy', tone: 'ok' },
  degraded: { label: 'Degraded', tone: 'warn' },
  down: { label: 'Down', tone: 'danger' },
  throttled: { label: 'Throttled', tone: 'warn' },
  'circuit-open': { label: 'Circuit open', tone: 'danger' },
  subscribed: { label: 'Subscribed', tone: 'ok' },
  unsubscribed: { label: 'Unsubscribed', tone: 'neutral' },
  bounced: { label: 'Bounced', tone: 'danger' },
  complained: { label: 'Complained', tone: 'warn' },
  active: { label: 'Active', tone: 'ok' },
  invited: { label: 'Invited', tone: 'info' },
  suspended: { label: 'Suspended', tone: 'neutral' },
  failing: { label: 'Failing', tone: 'danger' }
};

export function StatusBadge({ status, className }: {status: string;className?: string;}) {
  const cfg = map[status] ?? { label: status, tone: 'neutral' as Tone };
  return (
    <span
      className={twMerge(
        'inline-flex items-center gap-1.5 rounded-sm px-1.5 py-0.5 text-2xs font-medium',
        tones[cfg.tone],
        className
      )}>
      
      {cfg.pulse ?
      <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
        </span> :
      null}
      {cfg.label}
    </span>);

}

export function Tag({
  children,
  tone = 'neutral',
  className




}: {children: React.ReactNode;tone?: Tone;className?: string;}) {
  return (
    <span
      className={twMerge(
        'inline-flex items-center rounded-sm px-1.5 py-0.5 text-2xs font-medium',
        tones[tone],
        className
      )}>
      
      {children}
    </span>);

}