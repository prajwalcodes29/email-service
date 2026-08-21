import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeftIcon,
  BeakerIcon,
  MousePointerClickIcon,
  PauseIcon,
  PlayIcon,
  SendIcon,
  ShieldAlertIcon } from
'lucide-react';
import { toast } from 'sonner';
import { Panel, PanelHeader } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { MetricTile } from '../components/ui/MetricTile';
import { SegmentedBar } from '../components/ui/ProgressBar';
import { SendRateChart } from '../components/charts/SendRateChart';
import { PipelineFlow } from '../components/campaigns/PipelineFlow';
import { EventStream } from '../components/campaigns/EventStream';
import { usePlatform } from '../contexts/PlatformContext';
import { deviceSplit, linkPerformance, sendTimeline } from '../data/campaigns';
import {
  formatCompact,
  formatDateTime,
  formatNumber,
  formatPercent,
  rate,
  relativeTime } from
'../utils/format';

const tabs = ['Performance', 'Pipeline', 'Engagement', 'Configuration'] as const;
type Tab = (typeof tabs)[number];

export function CampaignDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { campaigns, templates, lists, setCampaignStatus } = usePlatform();
  const [tab, setTab] = useState<Tab>('Performance');
  const campaign = campaigns.find((c) => c.id === id);

  if (!campaign) {
    return (
      <div className="px-6 py-10">
        <p className="text-[13px] text-ink-muted">
          That campaign no longer exists.{' '}
          <Link to="/campaigns" className="font-medium text-ink underline">
            Back to campaigns
          </Link>
        </p>
      </div>);

  }

  const m = campaign.metrics;
  const template = templates.find((t) => t.id === campaign.templateId);
  const audiences = lists.filter((l) => campaign.segmentIds.includes(l.id));
  const sending = campaign.status === 'sending';

  return (
    <div className="pb-10">
      <div className="border-b border-line bg-surface px-6 pt-4">
        <button
          type="button"
          onClick={() => navigate('/campaigns')}
          className="inline-flex items-center gap-1.5 text-xs text-ink-muted transition-colors duration-150 ease-swift hover:text-ink">
          
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          Campaigns
        </button>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4 pb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <StatusBadge status={campaign.status} />
              <span className="font-mono text-2xs text-ink-subtle">{campaign.id}</span>
              {campaign.abTest ?
              <span className="inline-flex items-center gap-1 rounded-sm bg-info-soft px-1.5 py-0.5 text-2xs font-medium text-info">
                  <BeakerIcon className="h-3 w-3" />
                  A/B test
                </span> :
              null}
            </div>
            <h1 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-ink">
              {campaign.name}
            </h1>
            <p className="mt-1 text-[13px] text-ink-muted">
              {campaign.fromName} &lt;{campaign.fromEmail}&gt; · subject “{campaign.subject}”
            </p>
          </div>
          <div className="flex items-center gap-2">
            {sending ?
            <Button
              icon={PauseIcon}
              onClick={() => {
                setCampaignStatus(campaign.id, 'paused');
                toast.success('Send paused');
              }}>
              
                Pause
              </Button> :
            campaign.status !== 'completed' ?
            <Button
              icon={PlayIcon}
              onClick={() => {
                setCampaignStatus(campaign.id, 'sending');
                toast.success('Send resumed', { description: 'Consumers picking up queued jobs' });
              }}>
              
                {campaign.status === 'paused' ? 'Resume' : 'Start send'}
              </Button> :
            null}
            <Button
              variant="primary"
              icon={SendIcon}
              onClick={() => toast.success('Test email sent to priya@acme.io')}>
              
              Send test
            </Button>
          </div>
        </div>
        <nav aria-label="Campaign sections" className="flex gap-1">
          {tabs.map((t) =>
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            aria-current={tab === t}
            className={[
            'relative -mb-px border-b-2 px-3 py-2 text-[13px] font-medium transition-colors duration-150 ease-swift',
            tab === t ?
            'border-ink text-ink' :
            'border-transparent text-ink-muted hover:text-ink'].
            join(' ')}>
            
              {t}
            </button>
          )}
        </nav>
      </div>

      <div className="space-y-4 px-6 py-5">
        <Panel>
          <div className="grid grid-cols-2 divide-x divide-y divide-line md:grid-cols-3 xl:grid-cols-6 xl:divide-y-0">
            <MetricTile label="Audience" value={formatNumber(m.audience)} />
            <MetricTile label="Sent" value={formatNumber(m.sent)} />
            <MetricTile
              label="Delivered"
              value={formatPercent(rate(m.delivered, m.sent))}
              sub={formatCompact(m.delivered)} />
            
            <MetricTile
              label="Opened"
              value={formatPercent(rate(m.opened, m.delivered))}
              sub={formatCompact(m.opened)} />
            
            <MetricTile
              label="Clicked"
              value={formatPercent(rate(m.clicked, m.delivered))}
              sub={formatCompact(m.clicked)} />
            
            <MetricTile
              label="Bounced"
              value={formatPercent(rate(m.bounced, m.sent))}
              sub={formatCompact(m.bounced)} />
            
          </div>
        </Panel>

        {tab === 'Performance' ?
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-4">
              <Panel>
                <PanelHeader
                title="Throughput"
                subtitle={
                sending ?
                `${formatNumber(campaign.throughput)} emails/min · ${formatCompact(
                  m.queued
                )} still queued` :
                'Final send curve for this campaign'
                } />
              
                <div className="px-4 py-4">
                  <SendRateChart data={sendTimeline} height={260} />
                </div>
              </Panel>

              {campaign.abTest ?
            <Panel>
                  <PanelHeader
                title="A/B test — subject line"
                subtitle="50/50 split, winner promoted automatically after 20% of the audience" />
              
                  <div className="grid grid-cols-1 divide-y divide-line md:grid-cols-2 md:divide-x md:divide-y-0">
                    {campaign.abTest.map((v) => {
                  const openRate = rate(v.opened, v.sent);
                  const other = campaign.abTest!.find((x) => x.id !== v.id)!;
                  const winning = openRate > rate(other.opened, other.sent);
                  return (
                    <div key={v.id} className="p-4">
                          <div className="flex items-center justify-between">
                            <span className="flex h-5 w-5 items-center justify-center rounded-sm bg-ink text-2xs font-semibold text-white">
                              {v.label}
                            </span>
                            {winning ?
                        <span className="rounded-sm bg-ok-soft px-1.5 py-0.5 text-2xs font-medium text-ok">
                                Leading
                              </span> :
                        null}
                          </div>
                          <p className="mt-2 text-[13px] font-medium text-ink">“{v.subject}”</p>
                          <dl className="mt-3 grid grid-cols-3 gap-3">
                            <Mini label="Sent" value={formatCompact(v.sent)} />
                            <Mini label="Open" value={formatPercent(openRate)} />
                            <Mini label="Click" value={formatPercent(rate(v.clicked, v.sent))} />
                          </dl>
                          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-line">
                            <div
                          className="h-full rounded-full bg-accent transition-[width] duration-300 ease-swift"
                          style={{ width: `${Math.min(100, openRate * 2)}%` }} />
                        
                          </div>
                        </div>);

                })}
                  </div>
                </Panel> :
            null}

              <Panel>
                <PanelHeader title="Top links" subtitle="Click-through by tracked URL" />
                <ul className="divide-y divide-line">
                  {linkPerformance.map((l) =>
                <li key={l.label} className="flex items-center gap-4 px-4 py-2.5">
                      <MousePointerClickIcon className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
                      <span className="min-w-0 flex-1 truncate text-[13px] text-ink">
                        {l.label}
                      </span>
                      <div className="hidden w-40 sm:block">
                        <div className="h-1 w-full overflow-hidden rounded-full bg-line">
                          <div
                        className="h-full rounded-full bg-ink"
                        style={{ width: `${l.clicks / linkPerformance[0].clicks * 100}%` }} />
                      
                        </div>
                      </div>
                      <span className="tabular w-16 text-right text-[13px] font-medium text-ink">
                        {formatNumber(l.clicks)}
                      </span>
                      <span className="tabular w-12 text-right text-xs text-ink-subtle">
                        {formatPercent(l.ctr)}
                      </span>
                    </li>
                )}
                </ul>
              </Panel>
            </div>

            <div className="space-y-4">
              <Panel>
                <PanelHeader title="Live event stream" subtitle="tracking.events consumer" />
                <EventStream active={sending} />
              </Panel>
              <Panel>
                <PanelHeader title="Reader devices" />
                <ul className="space-y-3 px-4 py-4">
                  {deviceSplit.map((d) =>
                <li key={d.name}>
                      <div className="flex items-baseline justify-between">
                        <span className="text-[13px] text-ink">{d.name}</span>
                        <span className="tabular text-[13px] font-medium text-ink">
                          {formatPercent(d.value)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-line">
                        <div className="h-full rounded-full bg-ink" style={{ width: `${d.value}%` }} />
                      </div>
                    </li>
                )}
                </ul>
              </Panel>
            </div>
          </div> :
        null}

        {tab === 'Pipeline' ?
        <div className="space-y-4">
            <Panel>
              <PanelHeader
              title="Send pipeline"
              subtitle="Choreographed across campaign-service, audience-service and email-sender via Kafka" />
            
              <PipelineFlow total={m.audience} />
            </Panel>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Panel>
                <PanelHeader title="Reliability controls" />
                <ul className="divide-y divide-line">
                  <Control
                  label="Idempotency key"
                  value={`campaign:${campaign.id}:{recipient_id}`}
                  mono />
                
                  <Control label="Retry policy" value="4 attempts, exponential backoff 2s → 30s" />
                  <Control label="Rate limit" value="2,400 emails/min per tenant" />
                  <Control label="Circuit breaker" value="Resilience4j — 50% failure over 20 calls" />
                  <Control label="Outbox flush" value="every 500ms, batch of 512" />
                </ul>
              </Panel>
              <Panel>
                <PanelHeader
                title="Failures"
                subtitle="Routed to email.jobs.dlq after the retry budget is exhausted"
                actions={
                <Link
                  to="/delivery"
                  className="text-xs font-medium text-ink-muted transition-colors duration-150 ease-swift hover:text-ink">
                  
                      Open DLQ
                    </Link>
                } />
              
                <div className="px-4 py-4">
                  <SegmentedBar
                  segments={[
                  { label: 'Delivered', value: m.delivered, color: '#15171B' },
                  { label: 'Soft bounce', value: Math.round(m.bounced * 0.6), color: '#9A6412' },
                  { label: 'Hard bounce', value: Math.round(m.bounced * 0.4), color: '#B3261E' }]
                  } />
                
                  <dl className="mt-4 grid grid-cols-2 gap-4">
                    <Mini label="Soft bounces" value={formatNumber(Math.round(m.bounced * 0.6))} />
                    <Mini label="Hard bounces" value={formatNumber(Math.round(m.bounced * 0.4))} />
                    <Mini label="Complaints" value={formatNumber(m.complained)} />
                    <Mini label="Unsubscribes" value={formatNumber(m.unsubscribed)} />
                  </dl>
                  <div className="mt-4 flex items-start gap-2 rounded-md border border-line bg-raised px-3 py-2.5">
                    <ShieldAlertIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-subtle" />
                    <p className="text-xs leading-relaxed text-ink-muted">
                      Hard bounces are suppressed globally — those addresses are excluded from every
                      future send for this tenant.
                    </p>
                  </div>
                </div>
              </Panel>
            </div>
          </div> :
        null}

        {tab === 'Engagement' ?
        <Panel>
            <PanelHeader
            title="Recipient activity"
            subtitle="Most recent tracked interactions for this campaign" />
          
            <EventStream active={sending} rows={14} dense />
          </Panel> :
        null}

        {tab === 'Configuration' ?
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel>
              <PanelHeader title="Delivery settings" />
              <ul className="divide-y divide-line">
                <Control label="From" value={`${campaign.fromName} <${campaign.fromEmail}>`} />
                <Control label="Subject" value={campaign.subject} />
                <Control label="Preheader" value={campaign.preheader} />
                <Control label="Template" value={template ? `${template.name} · v${template.version}` : '—'} />
                <Control label="Tenant" value={campaign.tenantId} mono />
                <Control label="Owner" value={campaign.owner} />
              </ul>
            </Panel>
            <Panel>
              <PanelHeader title="Audience & schedule" />
              <ul className="divide-y divide-line">
                {audiences.map((a) =>
              <li key={a.id} className="flex items-center justify-between gap-4 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-ink">{a.name}</p>
                      <p className="truncate font-mono text-2xs text-ink-subtle">
                        {a.rule ?? 'static list'}
                      </p>
                    </div>
                    <span className="tabular shrink-0 text-[13px] text-ink">
                      {formatNumber(a.count)}
                    </span>
                  </li>
              )}
                <Control label="Created" value={formatDateTime(campaign.createdAt)} />
                <Control label="Scheduled" value={formatDateTime(campaign.scheduledFor)} />
                <Control
                label="Started"
                value={
                campaign.startedAt ?
                `${formatDateTime(campaign.startedAt)} (${relativeTime(campaign.startedAt)})` :
                '—'
                } />
              
                <Control label="Completed" value={formatDateTime(campaign.completedAt)} />
              </ul>
            </Panel>
          </div> :
        null}
      </div>
    </div>);

}

function Mini({ label, value }: {label: string;value: string;}) {
  return (
    <div>
      <dt className="text-2xs uppercase tracking-[0.06em] text-ink-subtle">{label}</dt>
      <dd className="tabular mt-0.5 text-[15px] font-semibold text-ink">{value}</dd>
    </div>);

}

function Control({ label, value, mono }: {label: string;value: string;mono?: boolean;}) {
  return (
    <li className="flex items-start justify-between gap-6 px-4 py-2.5">
      <span className="shrink-0 text-xs text-ink-muted">{label}</span>
      <span
        className={[
        'text-right text-[13px] text-ink',
        mono ? 'font-mono text-xs' : ''].
        join(' ')}>
        
        {value}
      </span>
    </li>);

}