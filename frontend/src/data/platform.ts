import type {
  ApiKey,
  DeadLetterItem,
  KafkaTopic,
  MicroService,
  PlatformUser,
  Provider,
  Webhook } from
'../types/platform';

export const services: MicroService[] = [
{
  id: 'svc_gateway',
  name: 'api-gateway',
  description: 'Spring Cloud Gateway — routing, auth, per-tenant rate limits',
  health: 'healthy',
  instances: 3,
  p99: 42,
  errorRate: 0.04,
  rps: 1840
},
{
  id: 'svc_auth',
  name: 'auth-service',
  description: 'JWT issuance, roles, API keys',
  health: 'healthy',
  instances: 2,
  p99: 31,
  errorRate: 0.01,
  rps: 260
},
{
  id: 'svc_audience',
  name: 'audience-service',
  description: 'Contacts, lists, segment expansion',
  health: 'healthy',
  instances: 3,
  p99: 88,
  errorRate: 0.09,
  rps: 410
},
{
  id: 'svc_template',
  name: 'template-service',
  description: 'Template CRUD, versioning, asset storage',
  health: 'healthy',
  instances: 2,
  p99: 54,
  errorRate: 0.02,
  rps: 96
},
{
  id: 'svc_campaign',
  name: 'campaign-service',
  description: 'Campaign lifecycle orchestration + transactional outbox',
  health: 'degraded',
  instances: 3,
  p99: 312,
  errorRate: 1.42,
  rps: 180
},
{
  id: 'svc_sender',
  name: 'email-sender',
  description: 'Kafka consumers, provider dispatch, retry policy',
  health: 'healthy',
  instances: 12,
  p99: 118,
  errorRate: 0.31,
  rps: 1920
},
{
  id: 'svc_tracking',
  name: 'tracking-service',
  description: 'Pixel + link ingestion, analytics rollups',
  health: 'healthy',
  instances: 4,
  p99: 27,
  errorRate: 0.05,
  rps: 3260
}];


export const topics: KafkaTopic[] = [
{ name: 'campaign.events', partitions: 6, consumerGroup: 'campaign-orchestrator', lag: 12, throughput: 40 },
{ name: 'email.jobs', partitions: 24, consumerGroup: 'email-sender', lag: 71204, throughput: 1840 },
{ name: 'email.results', partitions: 12, consumerGroup: 'tracking-ingest', lag: 340, throughput: 1790 },
{ name: 'tracking.events', partitions: 12, consumerGroup: 'analytics-rollup', lag: 1820, throughput: 3260 },
{ name: 'email.jobs.dlq', partitions: 3, consumerGroup: 'dlq-inspector', lag: 418, throughput: 6 }];


export const deadLetters: DeadLetterItem[] = [
{
  id: 'dlq_9a12',
  campaign: 'Spring Product Launch — Wave 2',
  recipient: 'l.sundqvist@northwind.com',
  provider: 'SES',
  reason: 'Provider 5xx after 4 retries — Throttling',
  attempts: 4,
  failedAt: new Date(Date.now() - 8 * 60000).toISOString()
},
{
  id: 'dlq_7f03',
  campaign: 'Spring Product Launch — Wave 2',
  recipient: 'no-reply@globex.com',
  provider: 'SendGrid',
  reason: 'Hard bounce — mailbox does not exist',
  attempts: 1,
  failedAt: new Date(Date.now() - 19 * 60000).toISOString()
},
{
  id: 'dlq_4c88',
  campaign: 'Enterprise Webinar Invite',
  recipient: 'ops@umbra.cloud',
  provider: 'SES',
  reason: 'Template render failed — unknown merge tag {{seat_count}}',
  attempts: 2,
  failedAt: new Date(Date.now() - 54 * 60000).toISOString()
},
{
  id: 'dlq_2b17',
  campaign: 'Win-back — Dormant 180d',
  recipient: 'archive@initech.com',
  provider: 'Mailgun',
  reason: 'Circuit open — provider unavailable',
  attempts: 5,
  failedAt: new Date(Date.now() - 121 * 60000).toISOString()
},
{
  id: 'dlq_1d55',
  campaign: 'Win-back — Dormant 180d',
  recipient: 'marketing@lumenretail.com',
  provider: 'Mailgun',
  reason: 'Idempotency conflict — duplicate job key',
  attempts: 1,
  failedAt: new Date(Date.now() - 190 * 60000).toISOString()
}];


export const providers: Provider[] = [
{ id: 'prv_ses', name: 'Amazon SES', weight: 60, rateLimit: 2400, used: 1912, status: 'healthy', bounceRate: 1.2 },
{ id: 'prv_sg', name: 'SendGrid', weight: 30, rateLimit: 1200, used: 1164, status: 'throttled', bounceRate: 1.8 },
{ id: 'prv_mg', name: 'Mailgun', weight: 10, rateLimit: 600, used: 0, status: 'circuit-open', bounceRate: 3.4 }];


export const users: PlatformUser[] = [
{
  id: 'usr_1',
  name: 'Priya Raman',
  email: 'priya@acme.io',
  role: 'Admin',
  tenant: 'Acme',
  lastActive: new Date(Date.now() - 4 * 60000).toISOString(),
  status: 'active'
},
{
  id: 'usr_2',
  name: 'Marcus Lee',
  email: 'marcus@acme.io',
  role: 'Marketer',
  tenant: 'Acme',
  lastActive: new Date(Date.now() - 92 * 60000).toISOString(),
  status: 'active'
},
{
  id: 'usr_3',
  name: 'Dana Whitfield',
  email: 'dana@globex.com',
  role: 'Marketer',
  tenant: 'Globex',
  lastActive: new Date(Date.now() - 26 * 3600000).toISOString(),
  status: 'active'
},
{
  id: 'usr_4',
  name: 'Ines Duarte',
  email: 'ines@northwind.com',
  role: 'Analyst',
  tenant: 'Northwind',
  lastActive: new Date(Date.now() - 3 * 86400000).toISOString(),
  status: 'invited'
},
{
  id: 'usr_5',
  name: 'Tom Beckett',
  email: 'tom@acme.io',
  role: 'Analyst',
  tenant: 'Acme',
  lastActive: new Date(Date.now() - 21 * 86400000).toISOString(),
  status: 'suspended'
}];


export const apiKeys: ApiKey[] = [
{
  id: 'key_1',
  label: 'Production — backend',
  prefix: 'rly_live_8f21',
  scopes: ['campaigns:write', 'contacts:write', 'events:read'],
  createdAt: '2026-03-14T10:00:00.000Z',
  lastUsed: new Date(Date.now() - 60000).toISOString(),
  requestsToday: 148920
},
{
  id: 'key_2',
  label: 'Analytics warehouse sync',
  prefix: 'rly_live_2c07',
  scopes: ['events:read', 'campaigns:read'],
  createdAt: '2026-05-02T08:30:00.000Z',
  lastUsed: new Date(Date.now() - 41 * 60000).toISOString(),
  requestsToday: 2140
},
{
  id: 'key_3',
  label: 'Staging sandbox',
  prefix: 'rly_test_91ab',
  scopes: ['campaigns:write', 'contacts:write'],
  createdAt: '2026-07-19T14:12:00.000Z',
  lastUsed: null,
  requestsToday: 0
}];


export const webhooks: Webhook[] = [
{
  id: 'wh_1',
  url: 'https://hooks.acme.io/relay/events',
  events: ['email.delivered', 'email.bounced', 'email.complained'],
  status: 'active',
  successRate: 99.94
},
{
  id: 'wh_2',
  url: 'https://ops.globex.com/ingest/relay',
  events: ['campaign.completed', 'campaign.failed'],
  status: 'failing',
  successRate: 61.2
},
{
  id: 'wh_3',
  url: 'https://internal.northwind.com/mail-events',
  events: ['email.opened', 'email.clicked'],
  status: 'paused',
  successRate: 100
}];


export const pipelineStages = [
{ id: 'validate', label: 'Validate', service: 'campaign-service', count: 184320 },
{ id: 'expand', label: 'Expand audience', service: 'audience-service', count: 184320 },
{ id: 'enqueue', label: 'Enqueue jobs', service: 'email.jobs', count: 184320 },
{ id: 'render', label: 'Render + personalize', service: 'email-sender', count: 113534 },
{ id: 'dispatch', label: 'Dispatch to provider', service: 'email-sender', count: 113116 },
{ id: 'track', label: 'Track results', service: 'tracking-service', count: 111388 }];