import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis } from
'recharts';
import type { TimePoint } from '../../types/campaign';
import { formatCompact } from '../../utils/format';

const axis = {
  stroke: '#D3D2CB',
  tick: { fill: '#8B909A', fontSize: 11 },
  tickLine: false
};

export function ChartTooltip({
  active,
  payload,
  label




}: {active?: boolean;payload?: {name: string;value: number;color: string;}[];label?: string;}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-line bg-surface px-2.5 py-2 shadow-pop">
      <p className="mb-1 text-2xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
        {label}
      </p>
      <ul className="space-y-0.5">
        {payload.map((p) =>
        <li key={p.name} className="flex items-center gap-2 text-xs">
            <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: p.color }}
            aria-hidden />
          
            <span className="text-ink-muted">{p.name}</span>
            <span className="tabular ml-auto font-medium text-ink">
              {p.value.toLocaleString()}
            </span>
          </li>
        )}
      </ul>
    </div>);

}

export function SendRateChart({ data, height = 220 }: {data: TimePoint[];height?: number;}) {
  const shaped = data.map((d) => ({
    ...d,
    time: new Date(d.t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={shaped} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
        <defs>
          <linearGradient id="sentFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#CE402A" stopOpacity={0.16} />
            <stop offset="100%" stopColor="#CE402A" stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#EDECE8" vertical={false} />
        <XAxis dataKey="time" {...axis} minTickGap={40} axisLine={{ stroke: '#E5E4DF' }} />
        <YAxis {...axis} axisLine={false} tickFormatter={(v: number) => formatCompact(v)} width={48} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#D3D2CB' }} />
        <Area
          type="monotone"
          dataKey="sent"
          name="Sent"
          stroke="#CE402A"
          strokeWidth={1.75}
          fill="url(#sentFill)" />
        
        <Line
          type="monotone"
          dataKey="opened"
          name="Opened"
          stroke="#15171B"
          strokeWidth={1.5}
          dot={false} />
        
        <Line
          type="monotone"
          dataKey="clicked"
          name="Clicked"
          stroke="#2C5CB8"
          strokeWidth={1.5}
          dot={false} />
        
      </AreaChart>
    </ResponsiveContainer>);

}