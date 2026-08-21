import type { EmailTemplate } from '../types/template';

export const templates: EmailTemplate[] = [
{
  id: 'tpl_launch',
  name: 'Product launch — hero',
  category: 'Announcement',
  subject: 'Introducing Relay 3.0 — built for scale',
  preheader: 'Faster sends, smarter segments, and a brand new editor.',
  version: 7,
  updatedAt: '2026-08-20T15:22:00.000Z',
  updatedBy: 'Priya Raman',
  usedByCampaigns: 9,
  mergeTags: ['first_name', 'company', 'plan'],
  blocks: [
  { id: 'b1', type: 'heading', content: 'Relay 3.0 is here, {{first_name}}' },
  {
    id: 'b2',
    type: 'text',
    content:
    'We rebuilt the sending pipeline from the ground up. Campaigns that took four hours now finish in twenty minutes, with per-tenant rate limiting and automatic retries baked in.'
  },
  { id: 'b3', type: 'button', content: 'See what changed', href: 'https://relay.io/changelog' },
  { id: 'b4', type: 'divider', content: '' },
  {
    id: 'b5',
    type: 'text',
    content:
    'Your workspace {{company}} has been upgraded automatically. No migration required.'
  }]

},
{
  id: 'tpl_digest',
  name: 'Weekly digest',
  category: 'Newsletter',
  subject: 'Your week in deliverability',
  preheader: 'Open rates, bounces and the one segment to watch.',
  version: 23,
  updatedAt: '2026-08-21T07:05:00.000Z',
  updatedBy: 'Marcus Lee',
  usedByCampaigns: 46,
  mergeTags: ['first_name', 'open_rate', 'top_segment'],
  blocks: [
  { id: 'b1', type: 'heading', content: 'Your week at a glance' },
  {
    id: 'b2',
    type: 'text',
    content:
    'Open rate held at {{open_rate}} across all sends. {{top_segment}} outperformed every other audience for the third week running.'
  },
  { id: 'b3', type: 'button', content: 'Open the dashboard', href: 'https://relay.io/app' }]

},
{
  id: 'tpl_lifecycle',
  name: 'Trial expiry nudge',
  category: 'Lifecycle',
  subject: 'Your trial ends in 2 days, {{first_name}}',
  preheader: 'Keep your campaigns running without interruption.',
  version: 4,
  updatedAt: '2026-08-12T10:31:00.000Z',
  updatedBy: 'Dana Whitfield',
  usedByCampaigns: 3,
  mergeTags: ['first_name', 'trial_end_date'],
  blocks: [
  { id: 'b1', type: 'heading', content: 'Two days left on your trial' },
  {
    id: 'b2',
    type: 'text',
    content:
    'Your trial ends {{trial_end_date}}. Add a payment method to keep your scheduled campaigns from pausing.'
  },
  { id: 'b3', type: 'button', content: 'Add payment method', href: 'https://relay.io/billing' }]

},
{
  id: 'tpl_event',
  name: 'Webinar invite',
  category: 'Announcement',
  subject: 'Scaling to 10M sends/day — live teardown',
  preheader: 'A 40-minute architecture walkthrough with our SRE team.',
  version: 2,
  updatedAt: '2026-08-09T13:00:00.000Z',
  updatedBy: 'Dana Whitfield',
  usedByCampaigns: 2,
  mergeTags: ['first_name', 'event_date'],
  blocks: [
  { id: 'b1', type: 'heading', content: 'Live: scaling to 10M sends a day' },
  {
    id: 'b2',
    type: 'text',
    content:
    'Join our SRE team on {{event_date}} for a teardown of the Relay sending pipeline — Kafka partitioning, back-pressure, and how we replay a dead-letter queue safely.'
  },
  { id: 'b3', type: 'button', content: 'Save my seat', href: 'https://relay.io/events' }]

},
{
  id: 'tpl_winback',
  name: 'Win-back — dormant',
  category: 'Lifecycle',
  subject: 'We rebuilt the thing you asked for',
  preheader: 'Two years of feedback, shipped.',
  version: 11,
  updatedAt: '2026-07-28T16:47:00.000Z',
  updatedBy: 'Marcus Lee',
  usedByCampaigns: 5,
  mergeTags: ['first_name'],
  blocks: [
  { id: 'b1', type: 'heading', content: "It's been a while, {{first_name}}" },
  {
    id: 'b2',
    type: 'text',
    content:
    'The editor you found clunky is gone. So is the send queue that stalled. Come see what replaced them.'
  },
  { id: 'b3', type: 'button', content: 'Take another look', href: 'https://relay.io' }]

},
{
  id: 'tpl_receipt',
  name: 'Payment receipt',
  category: 'Transactional',
  subject: 'Receipt for {{invoice_id}}',
  preheader: 'Thanks for your payment.',
  version: 3,
  updatedAt: '2026-06-30T09:15:00.000Z',
  updatedBy: 'Priya Raman',
  usedByCampaigns: 0,
  mergeTags: ['invoice_id', 'amount', 'company'],
  blocks: [
  { id: 'b1', type: 'heading', content: 'Payment received' },
  {
    id: 'b2',
    type: 'text',
    content: 'We received {{amount}} for invoice {{invoice_id}} on behalf of {{company}}.'
  }]

}];