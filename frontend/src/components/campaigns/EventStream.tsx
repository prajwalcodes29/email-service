import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Tag } from '../ui/StatusBadge';

type EventType = 'delivered' | 'opened' | 'clicked' | 'bounced' | 'unsubscribed';

interface StreamEvent {
  id: number;
  type: EventType;
  recipient: string;
  detail: string;
  at: string;
}

const recipients = [
'amara.okafor@northwind.com',
'ravi.menon@globex.com',
'lena.sundqvist@initech.com',
'diego.alvarez@umbra.cloud',
'mei.chen@vertexhealth.com',
'jonas.weiss@lumenretail.com',
'nadia.haddad@solsticebank.com',
'aiko.tanaka@kepler.io'];


const details: Record<EventType, string[]> = {
  delivered: ['SES · 214ms', 'SendGrid · 331ms', 'SES · 178ms'],
  opened: ['iOS Mail', 'Gmail Web', 'Outlook Desktop'],
  clicked: ['Primary CTA', 'Docs — Architecture', 'Pricing page'],
  bounced: ['550 mailbox unavailable', '451 temporary failure'],
  unsubscribed: ['One-click list-unsubscribe']
};

const tones: Record<EventType, 'ok' | 'info' | 'accent' | 'danger' | 'neutral'> = {
  delivered: 'ok',
  opened: 'info',
  clicked: 'accent',
  bounced: 'danger',
  unsubscribed: 'neutral'
};

const weighted: EventType[] = [
'delivered', 'delivered', 'delivered', 'opened', 'opened', 'clicked', 'bounced', 'unsubscribed'];


let counter = 0;
function makeEvent(): StreamEvent {
  const type = weighted[Math.floor(Math.random() * weighted.length)];
  const options = details[type];
  counter += 1;
  return {
    id: counter,
    type,
    recipient: recipients[Math.floor(Math.random() * recipients.length)],
    detail: options[Math.floor(Math.random() * options.length)],
    at: new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  };
}

export function EventStream({
  active,
  rows = 8,
  dense = false




}: {active: boolean;rows?: number;dense?: boolean;}) {
  const [events, setEvents] = useState<StreamEvent[]>(() =>
  Array.from({ length: rows }, makeEvent)
  );

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setEvents((prev) => [makeEvent(), ...prev].slice(0, rows));
    }, 1400);
    return () => window.clearInterval(id);
  }, [active, rows]);

  return (
    <ul className="divide-y divide-line">
      <AnimatePresence initial={false}>
        {events.map((e) =>
        <motion.li
          key={e.id}
          layout
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          className={[
          'flex items-center gap-3 px-4',
          dense ? 'py-2' : 'py-2.5'].
          join(' ')}>
          
            <Tag tone={tones[e.type]} className="w-[86px] justify-center">
              {e.type}
            </Tag>
            <span className="min-w-0 flex-1 truncate text-xs text-ink">{e.recipient}</span>
            <span className="hidden truncate text-2xs text-ink-subtle sm:block">{e.detail}</span>
            <span className="tabular shrink-0 font-mono text-2xs text-ink-subtle">{e.at}</span>
          </motion.li>
        )}
      </AnimatePresence>
    </ul>);

}