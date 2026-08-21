import React from 'react';
import type { EmailTemplate } from '../../types/template';

const sample: Record<string, string> = {
  first_name: 'Amara',
  company: 'Northwind Labs',
  plan: 'Scale',
  open_rate: '38.2%',
  top_segment: 'Enterprise accounts',
  trial_end_date: 'August 23',
  event_date: 'September 4',
  invoice_id: 'INV-20418',
  amount: '$1,240.00'
};

export function renderTags(text: string, personalize: boolean): string {
  if (!personalize) return text;
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, tag: string) => sample[tag] ?? match);
}

export function EmailPreview({
  template,
  subject,
  preheader,
  fromName,
  fromEmail,
  personalize = true,
  device = 'desktop'








}: {template: EmailTemplate;subject?: string;preheader?: string;fromName?: string;fromEmail?: string;personalize?: boolean;device?: 'desktop' | 'mobile';}) {
  return (
    <div className="flex justify-center bg-raised px-4 py-6">
      <div
        className={[
        'w-full overflow-hidden rounded-lg border border-line bg-white shadow-card transition-[max-width] duration-200 ease-swift',
        device === 'mobile' ? 'max-w-[380px]' : 'max-w-[620px]'].
        join(' ')}>
        
        <div className="border-b border-line px-5 py-3">
          <p className="text-[13px] font-semibold text-ink">
            {renderTags(subject ?? template.subject, personalize)}
          </p>
          <p className="mt-0.5 truncate text-xs text-ink-subtle">
            {renderTags(preheader ?? template.preheader, personalize)}
          </p>
          <p className="mt-2 text-2xs text-ink-subtle">
            {fromName ?? 'Relay'} &lt;{fromEmail ?? 'hello@relay.io'}&gt; · to{' '}
            {personalize ? 'amara.okafor@northwind.com' : '{{email}}'}
          </p>
        </div>
        <div className="px-7 py-7">
          {template.blocks.map((b) => {
            if (b.type === 'heading')
            return (
              <h2
                key={b.id}
                className="mb-3 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                
                  {renderTags(b.content, personalize)}
                </h2>);

            if (b.type === 'text')
            return (
              <p key={b.id} className="mb-4 text-[14px] leading-relaxed text-ink-muted">
                  {renderTags(b.content, personalize)}
                </p>);

            if (b.type === 'button')
            return (
              <p key={b.id} className="mb-5">
                  <span className="inline-flex h-9 items-center rounded bg-accent px-4 text-[13px] font-medium text-white">
                    {renderTags(b.content, personalize)}
                  </span>
                </p>);

            if (b.type === 'divider')
            return <hr key={b.id} className="my-5 border-t border-line" />;
            return (
              <div
                key={b.id}
                className="mb-4 flex h-32 items-center justify-center rounded border border-dashed border-line text-2xs text-ink-subtle">
                
                {b.content || 'Image block'}
              </div>);

          })}
          <footer className="mt-6 border-t border-line pt-4 text-2xs leading-relaxed text-ink-subtle">
            Relay Inc · 400 Harbor Way, San Francisco CA
            <br />
            <span className="underline">Unsubscribe</span> ·{' '}
            <span className="underline">Manage preferences</span>
          </footer>
        </div>
      </div>
    </div>);

}