import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  GaugeIcon,
  PauseIcon,
  PlayIcon,
  SendIcon } from
'lucide-react';
import { PageHeader } from '../components/layout/AppShell';
import { Panel, PanelHeader } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { MetricTile } from '../components/ui/MetricTile';
import { SegmentedBar } from '../components/ui/ProgressBar';
import { SendRateChart } from '../components/charts/SendRateChart';
import { EmptyState } from '../components/ui/EmptyState';
import { usePlatform } from '../contexts/PlatformContext';
import { sendTimeline } from '../data/campaigns';
import { providers, services, topics } from '../data/platform';
import {
  formatCompact,
  formatNumber,
  formatPercent,
  rate,
  relativeTime } from
'../utils/format';

export function Dashboard() {
  const { campaigns, deadLetters, setCampaignStatus } = usePlatform();
  const navigate = useNavigate();
  const liveCampaign =
  campaigns.find((c) => c.status === 'sending') ?? campaigns.find((c) => c.status === 'paused');

  const totals = campaigns.reduce(
    (acc, c) => ({
      sent: acc.sent + c.metrics.sent,
      delivered: acc.delivered + c.metrics.delivered,
      opened: acc.opened + c.metrics.opened,
      clicked: acc.clicked + c.metrics.clicked,
      bounced: acc.bounced + c.metrics.bounced
    }),
    { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0 }
  );

  const degraded = services.filter((s) => s.health !== 'healthy');

  return (
    <div className="pb-10">
      <PageHeader
        title="Overview"
        description="Live state of the sending pipeline across every tenant campaign."
        actions={
        <>
            <Button onClick={() => navigate('/delivery')} icon={GaugeIcon}>
              Pipeline health
            </Button>
            <Button variant="primary" icon={SendIcon} onClick={() => navigate('/campaigns/new')}>
              New campaign
            </Button>
          </>
        } />
      

      <div className="space-y-4 px-6 py-5">
        {degraded.length || deadLetters.length ?
        <Alerts degraded={degraded.length} dlq={deadLetters.length} /> :
        null}

        {liveCampaign ?
        <Panel>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <StatusBadge status={liveCampaign.status} />
                  <span className="font-mono text-2xs text-ink-subtle">{liveCampaign.id}</span>
                </div>
                <Link
                to={`/campaigns/${liveCampaign.id}`}
                className="mt-1.5 block text-lg font-semibold tracking-[-0.02em] text-ink hover:underline">
                
                  {liveCampaign.name}
                </Link>
                <p className="mt-0.5 text-[13px] text-ink-muted">
                  {liveCampaign.subject} · started {relativeTime(liveCampaign.startedAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {liveCampaign.status === 'sending' ?
              <Button
                icon={PauseIcon}
                onClick={() => setCampaignStatus(liveCampaign.id, 'paused')}>
                
                    Pause send
                  </Button> :

              <Button
                icon={PlayIcon}
                onClick={() => setCampaignStatus(liveCampaign.id, 'sending')}>
                
                    Resume send
                  </Button>
              }
                <Button
                variant="primary"
                icon={ArrowRightIcon}
                onClick={() => navigate(`/campaigns/${liveCampaign.id}`)}>
                
                  Open campaign
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px]">
              <div className="border-b border-line xl:border-b-0 xl:border-r">
                <div className="grid grid-cols-2 divide-x divide-line border-b border-line md:grid-cols-4">
                  <MetricTile
                  label="Sent"
                  emphasis
                  value={formatNumber(liveCampaign.metrics.sent)}
                  sub={`of ${formatNumber(liveCampaign.metrics.audience)} recipients`} />
                
                  <MetricTile
                  label="In queue"
                  emphasis
                  value={formatNumber(liveCampaign.metrics.queued)}
                  sub={`${formatNumber(liveCampaign.throughput)}/min throughput`} />
                
                  <MetricTile
                  label="Open rate"
                  emphasis
                  value={formatPercent(
                    rate(liveCampaign.metrics.opened, liveCampaign.metrics.delivered)
                  )}
                  sub={`${formatCompact(liveCampaign.metrics.opened)} unique opens`} />
                
                  <MetricTile
                  label="Bounce rate"
                  emphasis
                  value={formatPercent(
                    rate(liveCampaign.metrics.bounced, liveCampaign.metrics.sent)
                  )}
                  sub={`${formatNumber(liveCampaign.metrics.bounced)} bounced`} />
                
                </div>
                <div className="px-4 pb-3 pt-4">
                  <div className="mb-3 flex items-center justify-between px-1">
                    <h3 className="text-xs font-medium text-ink">Send rate — last 40 minutes</h3>
                    <Legend />
                  </div>
                  <SendRateChart data={sendTimeline} />
                </div>
              </div>

              <aside className="p-4">
                <h3 className="text-xs font-medium text-ink">Delivery breakdown</h3>
                <SegmentedBar
                className="mt-3"
                segments={[
                { label: 'Delivered', value: liveCampaign.metrics.delivered, color: '#15171B' },
                { label: 'Bounced', value: liveCampaign.metrics.bounced, color: '#B3261E' },
                { label: 'Queued', value: liveCampaign.metrics.queued, color: '#E5E4DF' }]
                } />
              
                <dl className="mt-4 space-y-2.5">
                  <Stat label="Delivered" value={formatNumber(liveCampaign.metrics.delivered)} />
                  <Stat label="Clicked" value={formatNumber(liveCampaign.metrics.clicked)} />
                  <Stat
                  label="Click-to-open"
                  value={formatPercent(
                    rate(liveCampaign.metrics.clicked, liveCampaign.metrics.opened)
                  )} />
                
                  <Stat label="Complaints" value={formatNumber(liveCampaign.metrics.complained)} />
                  <Stat
                  label="Unsubscribes"
                  value={formatNumber(liveCampaign.metrics.unsubscribed)} />
                
                </dl>

                <h3 className="mt-6 text-xs font-medium text-ink">Provider allocation</h3>
                <ul className="mt-3 space-y-3">
                  {providers.map((p) =>
                <li key={p.id}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-ink">{p.name}</span>
                        <StatusBadge status={p.status} />
                      </div>
                      <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-line">
                        <div
                      className="h-full rounded-full bg-ink"
                      style={{ width: `${p.used / p.rateLimit * 100}%` }} />
                    
                      </div>
                      <p className="tabular mt-1 text-2xs text-ink-subtle">
                        {formatNumber(p.used)} / {formatNumber(p.rateLimit)} per min
                      </p>
                    </li>
                )}
                </ul>
              </aside>
            </div>
          </Panel> :

        <Panel>
            <EmptyState
            icon={SendIcon}
            title="No campaign is sending"
            description="Start a campaign to watch the queue drain in real time, with per-provider throughput and bounce tracking."
            action={
            <Button variant="primary" onClick={() => navigate('/campaigns/new')}>
                  Create a campaign
                </Button>
            } />
          
          </Panel>
        }

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Panel className="xl:col-span-2">
            <PanelHeader
              title="Recent campaigns"
              subtitle="Across all tenants you have access to"
              actions={
              <Link
                to="/campaigns"
                className="text-xs font-medium text-ink-muted transition-colors duration-150 ease-swift hover:text-ink">
                
                  View all
                </Link>
              } />
            
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.06em] text-ink-subtle">
                  <th className="px-4 py-2 font-medium">Campaign</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 text-right font-medium">Sent</th>
                  <th className="px-4 py-2 text-right font-medium">Open</th>
                  <th className="px-4 py-2 text-right font-medium">Click</th>
                  <th className="px-4 py-2 text-right font-medium">Bounce</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {campaigns.slice(0, 6).map((c) =>
                <tr key={c.id} className="transition-colors duration-150 ease-swift hover:bg-raised">
                    <td className="max-w-[260px] px-4 py-2.5">
                      <Link
                      to={`/campaigns/${c.id}`}
                      className="block truncate text-[13px] font-medium text-ink hover:underline">
                      
                        {c.name}
                      </Link>
                      <span className="text-2xs text-ink-subtle">{c.owner}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="tabular px-4 py-2.5 text-right text-[13px] text-ink">
                      {formatCompact(c.metrics.sent)}
                    </td>
                    <td className="tabular px-4 py-2.5 text-right text-[13px] text-ink-muted">
                      {formatPercent(rate(c.metrics.opened, c.metrics.delivered))}
                    </td>
                    <td className="tabular px-4 py-2.5 text-right text-[13px] text-ink-muted">
                      {formatPercent(rate(c.metrics.clicked, c.metrics.delivered))}
                    </td>
                    <td className="tabular px-4 py-2.5 text-right text-[13px] text-ink-muted">
                      {formatPercent(rate(c.metrics.bounced, c.metrics.sent))}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Panel>

          <div className="space-y-4">
            <Panel>
              <PanelHeader title="30-day totals" subtitle="All campaigns, this tenant" />
              <div className="grid grid-cols-2 divide-x divide-y divide-line">
                <MetricTile label="Sent" value={formatCompact(totals.sent)} delta={8.4} />
                <MetricTile
                  label="Delivered"
                  value={formatPercent(rate(totals.delivered, totals.sent))}
                  delta={0.3} />
                
                <MetricTile
                  label="Open rate"
                  value={formatPercent(rate(totals.opened, totals.delivered))}
                  delta={2.1} />
                
                <MetricTile
                  label="Bounce rate"
                  value={formatPercent(rate(totals.bounced, totals.sent))}
                  delta={-0.4}
                  deltaGoodWhenNegative />
                
              </div>
            </Panel>

            <Panel>
              <PanelHeader
                title="Queue depth"
                subtitle="Kafka consumer lag by topic"
                actions={
                <Link
                  to="/delivery"
                  className="text-xs font-medium text-ink-muted transition-colors duration-150 ease-swift hover:text-ink">
                  
                    Details
                  </Link>
                } />
              
              <ul className="divide-y divide-line">
                {topics.map((t) =>
                <li key={t.name} className="flex items-center gap-3 px-4 py-2.5">
                    <span className="min-w-0 flex-1 truncate font-mono text-xs text-ink">
                      {t.name}
                    </span>
                    <span className="tabular text-2xs text-ink-subtle">{t.partitions}p</span>
                    <span
                    className={[
                    'tabular w-20 text-right text-[13px] font-medium',
                    t.lag > 10000 ? 'text-warn' : 'text-ink'].
                    join(' ')}>
                    
                      {formatCompact(t.lag)}
                    </span>
                  </li>
                )}
              </ul>
            </Panel>
          </div>
        </div>
      </div>
    </div>);

}

function Legend() {
  const items = [
  { label: 'Sent', color: '#CE402A' },
  { label: 'Opened', color: '#15171B' },
  { label: 'Clicked', color: '#2C5CB8' }];

  return (
    <ul className="flex items-center gap-3">
      {items.map((i) =>
      <li key={i.label} className="flex items-center gap-1.5 text-2xs text-ink-muted">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: i.color }} />
          {i.label}
        </li>
      )}
    </ul>);

}

function Stat({ label, value }: {label: string;value: string;}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="tabular text-[13px] font-medium text-ink">{value}</dd>
    </div>);

}

function Alerts({ degraded, dlq }: {degraded: number;dlq: number;}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-warn/25 bg-warn-soft px-4 py-2.5">
      <AlertTriangleIcon className="h-4 w-4 shrink-0 text-warn" />
      <p className="text-[13px] text-ink">
        {degraded ?
        <>
            <span className="font-medium">{degraded} service degraded</span> — campaign-service p99
            is above SLO.
          </> :
        null}
        {degraded && dlq ? ' ' : null}
        {dlq ?
        <>
            <span className="font-medium">{dlq} messages</span> waiting in the dead-letter queue.
          </> :
        null}
      </p>
      <Link
        to="/delivery"
        className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-warn transition-colors duration-150 ease-swift hover:text-ink">
        
        Investigate
        <ArrowRightIcon className="h-3 w-3" />
      </Link>
    </div>);

}