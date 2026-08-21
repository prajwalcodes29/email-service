import type { Campaign, TimePoint } from '../types/campaign';

const now = Date.now();
const iso = (minutesAgo: number) => new Date(now - minutesAgo * 60000).toISOString();

export const campaigns: Campaign[] = [
{
  id: 'cmp_8f21a',
  name: 'Spring Product Launch — Wave 2',
  subject: 'Introducing Relay 3.0 — built for scale',
  preheader: 'Faster sends, smarter segments, and a brand new editor.',
  fromName: 'Relay Product',
  fromEmail: 'product@relay.io',
  status: 'sending',
  templateId: 'tpl_launch',
  segmentIds: ['seg_active_90', 'lst_product_news'],
  tenantId: 'acme',
  owner: 'Priya Raman',
  createdAt: iso(320),
  scheduledFor: iso(44),
  startedAt: iso(42),
  completedAt: null,
  throughput: 1840,
  metrics: {
    audience: 184320,
    queued: 71204,
    sent: 113116,
    delivered: 111388,
    opened: 42561,
    clicked: 9834,
    bounced: 1728,
    complained: 41,
    unsubscribed: 289
  },
  abTest: [
  {
    id: 'var_a',
    label: 'A',
    subject: 'Introducing Relay 3.0 — built for scale',
    templateId: 'tpl_launch',
    weight: 50,
    sent: 56610,
    opened: 20134,
    clicked: 4402
  },
  {
    id: 'var_b',
    label: 'B',
    subject: 'Relay 3.0 is here. Send 10x faster.',
    templateId: 'tpl_launch',
    weight: 50,
    sent: 56506,
    opened: 22427,
    clicked: 5432
  }]

},
{
  id: 'cmp_71c04',
  name: 'Weekly Digest — Aug 21',
  subject: 'Your week in deliverability',
  preheader: 'Open rates, bounces and the one segment to watch.',
  fromName: 'Relay Insights',
  fromEmail: 'insights@relay.io',
  status: 'scheduled',
  templateId: 'tpl_digest',
  segmentIds: ['lst_all_subscribers'],
  tenantId: 'acme',
  owner: 'Marcus Lee',
  createdAt: iso(600),
  scheduledFor: new Date(now + 1000 * 60 * 190).toISOString(),
  startedAt: null,
  completedAt: null,
  throughput: 0,
  metrics: {
    audience: 96420,
    queued: 0,
    sent: 0,
    delivered: 0,
    opened: 0,
    clicked: 0,
    bounced: 0,
    complained: 0,
    unsubscribed: 0
  },
  abTest: null
},
{
  id: 'cmp_5ab90',
  name: 'Trial Expiry Nudge — Day 12',
  subject: 'Your trial ends in 2 days, {{first_name}}',
  preheader: 'Keep your campaigns running without interruption.',
  fromName: 'Relay',
  fromEmail: 'lifecycle@relay.io',
  status: 'completed',
  templateId: 'tpl_lifecycle',
  segmentIds: ['seg_trial_day12'],
  tenantId: 'northwind',
  owner: 'Priya Raman',
  createdAt: iso(4320),
  scheduledFor: iso(2900),
  startedAt: iso(2880),
  completedAt: iso(2790),
  throughput: 0,
  metrics: {
    audience: 12840,
    queued: 0,
    sent: 12840,
    delivered: 12611,
    opened: 7203,
    clicked: 2914,
    bounced: 229,
    complained: 6,
    unsubscribed: 61
  },
  abTest: null
},
{
  id: 'cmp_3de77',
  name: 'Enterprise Webinar Invite',
  subject: 'Scaling to 10M sends/day — live teardown',
  preheader: 'A 40-minute architecture walkthrough with our SRE team.',
  fromName: 'Relay Events',
  fromEmail: 'events@relay.io',
  status: 'paused',
  templateId: 'tpl_event',
  segmentIds: ['seg_enterprise'],
  tenantId: 'globex',
  owner: 'Dana Whitfield',
  createdAt: iso(1500),
  scheduledFor: iso(720),
  startedAt: iso(700),
  completedAt: null,
  throughput: 0,
  metrics: {
    audience: 42100,
    queued: 18640,
    sent: 23460,
    delivered: 22902,
    opened: 8104,
    clicked: 2211,
    bounced: 558,
    complained: 12,
    unsubscribed: 74
  },
  abTest: null
},
{
  id: 'cmp_9ff12',
  name: 'Win-back — Dormant 180d',
  subject: 'We rebuilt the thing you asked for',
  preheader: 'Two years of feedback, shipped.',
  fromName: 'Relay',
  fromEmail: 'hello@relay.io',
  status: 'failed',
  templateId: 'tpl_winback',
  segmentIds: ['seg_dormant_180'],
  tenantId: 'acme',
  owner: 'Marcus Lee',
  createdAt: iso(9000),
  scheduledFor: iso(8700),
  startedAt: iso(8690),
  completedAt: iso(8640),
  throughput: 0,
  metrics: {
    audience: 58400,
    queued: 41200,
    sent: 17200,
    delivered: 15980,
    opened: 3120,
    clicked: 402,
    bounced: 1220,
    complained: 88,
    unsubscribed: 340
  },
  abTest: null
},
{
  id: 'cmp_2b449',
  name: 'Changelog — July Release',
  subject: 'Outbox pattern, DLQ replay, and 12 fixes',
  preheader: 'Everything we shipped in July.',
  fromName: 'Relay Engineering',
  fromEmail: 'changelog@relay.io',
  status: 'draft',
  templateId: 'tpl_digest',
  segmentIds: [],
  tenantId: 'acme',
  owner: 'Dana Whitfield',
  createdAt: iso(180),
  scheduledFor: null,
  startedAt: null,
  completedAt: null,
  throughput: 0,
  metrics: {
    audience: 0,
    queued: 0,
    sent: 0,
    delivered: 0,
    opened: 0,
    clicked: 0,
    bounced: 0,
    complained: 0,
    unsubscribed: 0
  },
  abTest: null
}];


export const sendTimeline: TimePoint[] = Array.from({ length: 42 }, (_, i) => {
  const ramp = Math.min(1, (i + 1) / 8);
  const decay = i > 30 ? 1 - (i - 30) / 24 : 1;
  const sent = Math.round(3200 * ramp * decay + Math.sin(i / 2.4) * 240);
  return {
    t: new Date(now - (41 - i) * 60000).toISOString(),
    sent,
    opened: Math.round(sent * (0.36 + Math.sin(i / 5) * 0.04)),
    clicked: Math.round(sent * (0.086 + Math.cos(i / 6) * 0.012)),
    bounced: Math.round(sent * 0.015)
  };
});

export const dailyPerformance = Array.from({ length: 30 }, (_, i) => {
  const base = 210000 + Math.sin(i / 3) * 46000 + i * 2400;
  const delivered = Math.round(base * 0.981);
  return {
    day: new Date(now - (29 - i) * 86400000).toISOString(),
    sent: Math.round(base),
    delivered,
    opened: Math.round(delivered * (0.372 + Math.sin(i / 4) * 0.03)),
    clicked: Math.round(delivered * (0.089 + Math.cos(i / 5) * 0.011)),
    bounced: Math.round(base * (0.0154 + Math.sin(i / 7) * 0.003))
  };
});

export const engagementByHour = Array.from({ length: 24 }, (_, h) => ({
  hour: h,
  opens: Math.round(
    1200 + Math.max(0, Math.sin((h - 6) / 24 * Math.PI * 2)) * 5400 + (h > 8 && h < 18 ? 2200 : 0)
  )
}));

export const deviceSplit = [
{ name: 'Mobile', value: 58.4 },
{ name: 'Desktop', value: 33.1 },
{ name: 'Webmail', value: 8.5 }];


export const linkPerformance = [
{ label: 'Primary CTA — Start free trial', clicks: 4821, ctr: 4.2 },
{ label: 'Docs — Architecture overview', clicks: 2140, ctr: 1.9 },
{ label: 'Changelog — Relay 3.0', clicks: 1655, ctr: 1.4 },
{ label: 'Pricing page', clicks: 903, ctr: 0.8 },
{ label: 'Unsubscribe', clicks: 289, ctr: 0.3 }];