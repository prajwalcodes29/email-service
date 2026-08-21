import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis } from
'recharts';
import { DownloadIcon } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../components/layout/AppShell';
import { Panel, PanelHeader } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';
import { MetricTile } from '../components/ui/MetricTile';
import { ChartTooltip } from '../components/charts/SendRateChart';
import { usePlatform } from '../contexts/PlatformContext';
import { dailyPerformance, deviceSplit, engagementByHour } from '../data/campaigns';
import { formatCompact, formatNumber, formatPercent, rate } from '../utils/format';

const ranges = ['7d', '30d', '90d'] as const;
const deviceColors = ['#15171B', '#CE402A', '#D3D2CB'];

const domains = [
{ domain: 'gmail.com', sent: 412300, delivered: 99.4, open: 41.2, bounce: 0.6 },
{ domain: 'outlook.com', sent: 214800, delivered: 98.1, open: 33.8, bounce: 1.9 },
{ domain: 'yahoo.com', sent: 88200, delivered: 97.2, open: 28.4, bounce: 2.8 },
{ domain: 'icloud.com', sent: 64100, delivered: 99.1, open: 36.9, bounce: 0.9 },
{ domain: 'corporate (other)', sent: 184900, delivered: 96.4, open: 44.7, bounce: 3.6 }];


export function Analytics() {
  const { campaigns } = usePlatform();
  const [range, setRange] = useState<(typeof ranges)[number]>('30d');

  const days = range === '7d' ? 7 : range === '30d' ? 30 : 30;
  const series = dailyPerformance.slice(-days).map((d) => ({
    ...d,
    label: new Date(d.day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    openRate: Number(rate(d.opened, d.delivered).toFixed(2)),
    clickRate: Number(rate(d.clicked, d.delivered).toFixed(2)),
    bounceRate: Number(rate(d.bounced, d.sent).toFixed(2))
  }));

  const totals = series.reduce(
    (a, d) => ({
      sent: a.sent + d.sent,
      delivered: a.delivered + d.delivered,
      opened: a.opened + d.opened,
      clicked: a.clicked + d.clicked,
      bounced: a.bounced + d.bounced
    }),
    { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0 }
  );

  const ranked = [...campaigns].
  filter((c) => c.metrics.sent > 0).
  sort((a, b) => rate(b.metrics.opened, b.metrics.delivered) - rate(a.metrics.opened, a.metrics.delivered));

  return (
    <div className="pb-10">
      <PageHeader
        title="Analytics"
        description="Aggregated from the tracking service event stream, rolled up every 60 seconds."
        actions={
        <>
            <div className="flex items-center gap-1 rounded-md border border-line bg-surface p-1">
              {ranges.map((r) =>
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              aria-pressed={range === r}
              className={[
              'h-7 rounded px-2.5 text-xs font-medium transition-colors duration-150 ease-swift',
              range === r ? 'bg-ink text-white' : 'text-ink-muted hover:bg-line/60'].
              join(' ')}>
              
                  {r}
                </button>
            )}
            </div>
            <Button icon={DownloadIcon} onClick={() => toast.success('Report export queued')}>
              Export report
            </Button>
          </>
        } />
      

      <div className="space-y-4 px-6 py-5">
        <Panel>
          <div className="grid grid-cols-2 divide-x divide-y divide-line md:grid-cols-3 xl:grid-cols-6 xl:divide-y-0">
            <MetricTile label="Emails sent" value={formatCompact(totals.sent)} delta={8.4} />
            <MetricTile
              label="Delivery rate"
              value={formatPercent(rate(totals.delivered, totals.sent))}
              delta={0.2} />
            
            <MetricTile
              label="Open rate"
              value={formatPercent(rate(totals.opened, totals.delivered))}
              delta={2.1} />
            
            <MetricTile
              label="Click rate"
              value={formatPercent(rate(totals.clicked, totals.delivered))}
              delta={-0.6} />
            
            <MetricTile
              label="Bounce rate"
              value={formatPercent(rate(totals.bounced, totals.sent))}
              delta={-0.3}
              deltaGoodWhenNegative />
            
            <MetricTile label="Unsubscribe rate" value="0.09%" delta={-0.02} deltaGoodWhenNegative />
          </div>
        </Panel>

        <Panel>
          <PanelHeader
            title="Volume and engagement"
            subtitle={`Daily sends with open and click rate overlay · last ${days} days`} />
          
          <div className="px-4 py-4">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
                <CartesianGrid stroke="#EDECE8" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#8B909A', fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: '#E5E4DF' }}
                  minTickGap={24} />
                
                <YAxis
                  yAxisId="left"
                  tick={{ fill: '#8B909A', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => formatCompact(v)}
                  width={48} />
                
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: '#8B909A', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => `${v}%`}
                  width={40} />
                
                <Tooltip content={<ChartTooltip />} cursor={{ fill: '#F5F5F3' }} />
                <Bar yAxisId="left" dataKey="delivered" name="Delivered" fill="#D3D2CB" radius={[2, 2, 0, 0]} />
                <Bar yAxisId="left" dataKey="opened" name="Opened" fill="#15171B" radius={[2, 2, 0, 0]} />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="openRate"
                  name="Open rate %"
                  stroke="#CE402A"
                  strokeWidth={1.75}
                  dot={false} />
                
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Panel className="xl:col-span-2">
            <PanelHeader
              title="Deliverability by recipient domain"
              subtitle="Watch corporate domains — highest engagement, highest bounce" />
            
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.06em] text-ink-subtle">
                  <th className="px-4 py-2 font-medium">Domain</th>
                  <th className="px-4 py-2 text-right font-medium">Sent</th>
                  <th className="px-4 py-2 text-right font-medium">Delivered</th>
                  <th className="px-4 py-2 text-right font-medium">Open</th>
                  <th className="px-4 py-2 text-right font-medium">Bounce</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {domains.map((d) =>
                <tr key={d.domain} className="transition-colors duration-150 ease-swift hover:bg-raised">
                    <td className="px-4 py-2.5 font-mono text-[13px] text-ink">{d.domain}</td>
                    <td className="tabular px-4 py-2.5 text-right text-[13px] text-ink">
                      {formatNumber(d.sent)}
                    </td>
                    <td className="tabular px-4 py-2.5 text-right text-[13px] text-ink-muted">
                      {formatPercent(d.delivered)}
                    </td>
                    <td className="tabular px-4 py-2.5 text-right text-[13px] text-ink-muted">
                      {formatPercent(d.open)}
                    </td>
                    <td
                    className={[
                    'tabular px-4 py-2.5 text-right text-[13px]',
                    d.bounce > 2.5 ? 'font-medium text-danger' : 'text-ink-muted'].
                    join(' ')}>
                    
                      {formatPercent(d.bounce)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Panel>

          <Panel>
            <PanelHeader title="Where opens happen" subtitle="Client mix across all sends" />
            <div className="px-4 py-2">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={deviceSplit}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={72}
                    paddingAngle={2}
                    stroke="none">
                    
                    {deviceSplit.map((entry, i) =>
                    <Cell key={entry.name} fill={deviceColors[i]} />
                    )}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <ul className="mt-2 space-y-2 pb-2">
                {deviceSplit.map((d, i) =>
                <li key={d.name} className="flex items-center gap-2 text-[13px]">
                    <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: deviceColors[i] }} />
                  
                    <span className="flex-1 text-ink-muted">{d.name}</span>
                    <span className="tabular font-medium text-ink">{formatPercent(d.value)}</span>
                  </li>
                )}
              </ul>
            </div>
          </Panel>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Panel>
            <PanelHeader
              title="Opens by hour of day"
              subtitle="Recipient local time — drives send-time optimization" />
            
            <div className="px-4 py-4">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={engagementByHour} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
                  <CartesianGrid stroke="#EDECE8" vertical={false} />
                  <XAxis
                    dataKey="hour"
                    tick={{ fill: '#8B909A', fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: '#E5E4DF' }}
                    tickFormatter={(h: number) => `${h}:00`}
                    minTickGap={16} />
                  
                  <YAxis
                    tick={{ fill: '#8B909A', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: number) => formatCompact(v)}
                    width={48} />
                  
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: '#F5F5F3' }} />
                  <Bar dataKey="opens" name="Opens" radius={[2, 2, 0, 0]}>
                    {engagementByHour.map((e) =>
                    <Cell key={e.hour} fill={e.hour >= 8 && e.hour <= 17 ? '#15171B' : '#D3D2CB'} />
                    )}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Campaign leaderboard" subtitle="Ranked by open rate" />
            <ul className="divide-y divide-line">
              {ranked.map((c, i) =>
              <li key={c.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="tabular w-4 text-xs text-ink-subtle">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-ink">{c.name}</p>
                    <p className="tabular text-2xs text-ink-subtle">
                      {formatCompact(c.metrics.sent)} sent ·{' '}
                      {formatPercent(rate(c.metrics.clicked, c.metrics.delivered))} click
                    </p>
                  </div>
                  <div className="w-24">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
                      <div
                      className="h-full rounded-full bg-ink"
                      style={{
                        width: `${Math.min(100, rate(c.metrics.opened, c.metrics.delivered) * 1.8)}%`
                      }} />
                    
                    </div>
                  </div>
                  <span className="tabular w-12 text-right text-[13px] font-medium text-ink">
                    {formatPercent(rate(c.metrics.opened, c.metrics.delivered))}
                  </span>
                </li>
              )}
            </ul>
          </Panel>
        </div>

        <Panel>
          <PanelHeader title="Rate trends" subtitle="Open, click and bounce rate over the period" />
          <div className="px-4 py-4">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid stroke="#EDECE8" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#8B909A', fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: '#E5E4DF' }}
                  minTickGap={24} />
                
                <YAxis
                  tick={{ fill: '#8B909A', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => `${v}%`}
                  width={44} />
                
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#D3D2CB' }} />
                <Line type="monotone" dataKey="openRate" name="Open rate" stroke="#15171B" strokeWidth={1.75} dot={false} />
                <Line type="monotone" dataKey="clickRate" name="Click rate" stroke="#2C5CB8" strokeWidth={1.5} dot={false} />
                <Line type="monotone" dataKey="bounceRate" name="Bounce rate" stroke="#CE402A" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
    </div>);

}