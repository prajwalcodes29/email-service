import React, { useState } from 'react';
import {
  ActivityIcon,
  CheckCircle2Icon,
  RefreshCcwIcon,
  ServerIcon,
  TrashIcon,
  ZapIcon } from
'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../components/layout/AppShell';
import { Panel, PanelHeader } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { MetricTile } from '../components/ui/MetricTile';
import { EmptyState } from '../components/ui/EmptyState';
import { EventStream } from '../components/campaigns/EventStream';
import { usePlatform } from '../contexts/PlatformContext';
import { providers, services, topics } from '../data/platform';
import { formatCompact, formatNumber, formatPercent, relativeTime } from '../utils/format';

export function Delivery() {
  const { deadLetters, replayDeadLetter, replayAllDeadLetters, live } = usePlatform();
  const [selected, setSelected] = useState<string[]>([]);

  const totalLag = topics.reduce((s, t) => s + t.lag, 0);
  const throughput = providers.reduce((s, p) => s + p.used, 0);

  const toggle = (id: string) =>
  setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  return (
    <div className="pb-10">
      <PageHeader
        title="Delivery pipeline"
        description="Consumer lag, provider rate limits and failed jobs. This is where you find out why a campaign is slow before anyone else notices."
        actions={
        <Button
          icon={RefreshCcwIcon}
          onClick={() => toast.success('Metrics refreshed from Prometheus')}>
          
            Refresh metrics
          </Button>
        } />
      

      <div className="space-y-4 px-6 py-5">
        <Panel>
          <div className="grid grid-cols-2 divide-x divide-y divide-line md:grid-cols-4 md:divide-y-0">
            <MetricTile
              label="Current throughput"
              emphasis
              value={`${formatNumber(throughput)}/min`}
              sub="across all healthy providers" />
            
            <MetricTile
              label="Total consumer lag"
              emphasis
              value={formatCompact(totalLag)}
              sub="messages awaiting processing" />
            
            <MetricTile
              label="Dead letters"
              emphasis
              value={formatNumber(deadLetters.length)}
              sub="retry budget exhausted" />
            
            <MetricTile
              label="Sender replicas"
              emphasis
              value="12"
              sub="auto-scaled on lag > 50k" />
            
          </div>
        </Panel>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Panel className="xl:col-span-2">
            <PanelHeader
              title="Kafka topics"
              subtitle="Partition count, consumer group and current lag" />
            
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.06em] text-ink-subtle">
                  <th className="px-4 py-2 font-medium">Topic</th>
                  <th className="px-4 py-2 font-medium">Consumer group</th>
                  <th className="px-4 py-2 text-right font-medium">Partitions</th>
                  <th className="px-4 py-2 text-right font-medium">Throughput</th>
                  <th className="w-40 px-4 py-2 text-right font-medium">Lag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {topics.map((t) => {
                  const severity = t.lag > 50000 ? 'danger' : t.lag > 1000 ? 'warn' : 'ok';
                  return (
                    <tr key={t.name} className="transition-colors duration-150 ease-swift hover:bg-raised">
                      <td className="px-4 py-2.5 font-mono text-[13px] text-ink">{t.name}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-ink-muted">
                        {t.consumerGroup}
                      </td>
                      <td className="tabular px-4 py-2.5 text-right text-[13px] text-ink-muted">
                        {t.partitions}
                      </td>
                      <td className="tabular px-4 py-2.5 text-right text-[13px] text-ink-muted">
                        {formatNumber(t.throughput)}/s
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center justify-end gap-2">
                          <div className="h-1 w-16 overflow-hidden rounded-full bg-line">
                            <div
                              className={[
                              'h-full rounded-full',
                              severity === 'danger' ?
                              'bg-danger' :
                              severity === 'warn' ?
                              'bg-warn' :
                              'bg-ok'].
                              join(' ')}
                              style={{ width: `${Math.min(100, t.lag / 80000 * 100 + 4)}%` }} />
                            
                          </div>
                          <span className="tabular w-14 text-right text-[13px] font-medium text-ink">
                            {formatCompact(t.lag)}
                          </span>
                        </div>
                      </td>
                    </tr>);

                })}
              </tbody>
            </table>
          </Panel>

          <Panel>
            <PanelHeader title="Provider routing" subtitle="Weighted dispatch with circuit breakers" />
            <ul className="divide-y divide-line">
              {providers.map((p) =>
              <li key={p.id} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-ink">{p.name}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                      <div
                      className={[
                      'h-full rounded-full transition-[width] duration-300 ease-swift',
                      p.status === 'circuit-open' ?
                      'bg-danger' :
                      p.used / p.rateLimit > 0.9 ?
                      'bg-warn' :
                      'bg-ink'].
                      join(' ')}
                      style={{ width: `${p.used / p.rateLimit * 100}%` }} />
                    
                    </div>
                    <span className="tabular text-2xs text-ink-subtle">
                      {formatPercent(p.used / p.rateLimit * 100, 0)}
                    </span>
                  </div>
                  <dl className="mt-2 flex gap-4">
                    <Kv label="Weight" value={`${p.weight}%`} />
                    <Kv label="Limit" value={`${formatNumber(p.rateLimit)}/min`} />
                    <Kv label="Bounce" value={formatPercent(p.bounceRate)} />
                  </dl>
                </li>
              )}
            </ul>
            <div className="border-t border-line bg-raised px-4 py-2.5 text-xs leading-relaxed text-ink-muted">
              Mailgun's breaker opened after 12 consecutive 5xx responses. Traffic is shifted to SES
              until the half-open probe succeeds.
            </div>
          </Panel>
        </div>

        <Panel>
          <PanelHeader
            title="Dead letter queue"
            subtitle="email.jobs.dlq — inspect the failure, then replay individually or in bulk"
            actions={
            <>
                <Button
                size="sm"
                disabled={selected.length === 0}
                onClick={() => {
                  selected.forEach(replayDeadLetter);
                  toast.success(`${selected.length} messages replayed`);
                  setSelected([]);
                }}>
                
                  Replay selected
                </Button>
                <Button
                size="sm"
                variant="primary"
                icon={ZapIcon}
                disabled={deadLetters.length === 0}
                onClick={() => {
                  replayAllDeadLetters();
                  setSelected([]);
                  toast.success('All dead letters requeued', {
                    description: 'Republished to email.jobs with fresh idempotency keys.'
                  });
                }}>
                
                  Replay all
                </Button>
              </>
            } />
          
          {deadLetters.length === 0 ?
          <EmptyState
            icon={CheckCircle2Icon}
            title="Dead letter queue is empty"
            description="Every job in the last window either delivered or is still within its retry budget." /> :


          <table className="w-full text-left">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.06em] text-ink-subtle">
                  <th className="w-10 px-4 py-2">
                    <span className="sr-only">Select</span>
                  </th>
                  <th className="px-4 py-2 font-medium">Recipient</th>
                  <th className="px-4 py-2 font-medium">Campaign</th>
                  <th className="px-4 py-2 font-medium">Failure reason</th>
                  <th className="px-4 py-2 text-right font-medium">Attempts</th>
                  <th className="px-4 py-2 font-medium">Failed</th>
                  <th className="w-24 px-4 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {deadLetters.map((d) =>
              <tr key={d.id} className="transition-colors duration-150 ease-swift hover:bg-raised">
                    <td className="px-4 py-2.5">
                      <input
                    type="checkbox"
                    aria-label={`Select ${d.recipient}`}
                    checked={selected.includes(d.id)}
                    onChange={() => toggle(d.id)}
                    className="h-4 w-4 rounded border-line-strong text-ink focus:ring-0" />
                  
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-ink">{d.recipient}</td>
                    <td className="max-w-[220px] truncate px-4 py-2.5 text-[13px] text-ink-muted">
                      {d.campaign}
                    </td>
                    <td className="px-4 py-2.5 text-[13px] text-ink">{d.reason}</td>
                    <td className="tabular px-4 py-2.5 text-right text-[13px] text-ink-muted">
                      {d.attempts}
                    </td>
                    <td className="px-4 py-2.5 text-[13px] text-ink-muted">
                      {relativeTime(d.failedAt)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        replayDeadLetter(d.id);
                        toast.success('Message replayed');
                      }}>
                      
                          Replay
                        </Button>
                        <button
                      type="button"
                      aria-label="Discard message"
                      onClick={() => {
                        replayDeadLetter(d.id);
                        toast.success('Message discarded');
                      }}
                      className="rounded p-1 text-ink-subtle transition-colors duration-150 ease-swift hover:bg-danger-soft hover:text-danger">
                      
                          <TrashIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
              )}
              </tbody>
            </table>
          }
        </Panel>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <Panel>
            <PanelHeader title="Services" subtitle="Health, latency and error budget per deployment" />
            <ul className="divide-y divide-line">
              {services.map((s) =>
              <li key={s.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
                  <ServerIcon
                  className={[
                  'h-4 w-4 shrink-0',
                  s.health === 'healthy' ? 'text-ink-subtle' : 'text-warn'].
                  join(' ')} />
                
                  <div className="min-w-[200px] flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-mono text-[13px] font-medium text-ink">{s.name}</p>
                      <StatusBadge status={s.health} />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-ink-subtle">{s.description}</p>
                  </div>
                  <Kv label="Instances" value={String(s.instances)} />
                  <Kv label="p99" value={`${s.p99}ms`} warn={s.p99 > 250} />
                  <Kv label="Errors" value={formatPercent(s.errorRate, 2)} warn={s.errorRate > 1} />
                  <Kv label="RPS" value={formatNumber(s.rps)} />
                </li>
              )}
            </ul>
          </Panel>

          <Panel>
            <PanelHeader
              title="Live results stream"
              subtitle="email.results consumer"
              actions={
              <span className="inline-flex items-center gap-1.5 text-2xs text-ink-subtle">
                  <ActivityIcon className="h-3 w-3" />
                  {live ? 'streaming' : 'paused'}
                </span>
              } />
            
            <EventStream active={live} rows={10} dense />
          </Panel>
        </div>
      </div>
    </div>);

}

function Kv({ label, value, warn }: {label: string;value: string;warn?: boolean;}) {
  return (
    <div className="min-w-[64px]">
      <dt className="text-2xs uppercase tracking-[0.06em] text-ink-subtle">{label}</dt>
      <dd
        className={[
        'tabular mt-0.5 text-[13px] font-medium',
        warn ? 'text-warn' : 'text-ink'].
        join(' ')}>
        
        {value}
      </dd>
    </div>);

}