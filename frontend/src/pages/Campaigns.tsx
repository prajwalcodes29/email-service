import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CopyIcon,
  MoreHorizontalIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  Trash2Icon } from
'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../components/layout/AppShell';
import { Panel } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { SegmentedBar } from '../components/ui/ProgressBar';
import { usePlatform } from '../contexts/PlatformContext';
import type { CampaignStatus } from '../types/campaign';
import {
  formatCompact,
  formatDateTime,
  formatNumber,
  formatPercent,
  rate } from
'../utils/format';

const filters: {id: CampaignStatus | 'all';label: string;}[] = [
{ id: 'all', label: 'All' },
{ id: 'sending', label: 'Sending' },
{ id: 'scheduled', label: 'Scheduled' },
{ id: 'paused', label: 'Paused' },
{ id: 'completed', label: 'Completed' },
{ id: 'draft', label: 'Drafts' },
{ id: 'failed', label: 'Failed' }];


export function Campaigns() {
  const { campaigns, setCampaignStatus, deleteCampaign } = usePlatform();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<CampaignStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState<string | null>(null);

  const rows = useMemo(
    () =>
    campaigns.filter(
      (c) =>
      (filter === 'all' || c.status === filter) && (
      query.trim() === '' ||
      `${c.name} ${c.subject} ${c.owner} ${c.id}`.
      toLowerCase().
      includes(query.toLowerCase()))
    ),
    [campaigns, filter, query]
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: campaigns.length };
    campaigns.forEach((c) => {
      map[c.status] = (map[c.status] ?? 0) + 1;
    });
    return map;
  }, [campaigns]);

  return (
    <div className="pb-10">
      <PageHeader
        title="Campaigns"
        description="Every send, from draft through delivery. Pause or resume a running campaign at any time — jobs already in flight finish, the rest stay queued."
        actions={
        <Button variant="primary" icon={PlusIcon} onClick={() => navigate('/campaigns/new')}>
            New campaign
          </Button>
        } />
      

      <div className="px-6 py-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-md border border-line bg-surface p-1">
            {filters.map((f) =>
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className={[
              'inline-flex h-7 items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors duration-150 ease-swift',
              filter === f.id ?
              'bg-ink text-white' :
              'text-ink-muted hover:bg-line/60 hover:text-ink'].
              join(' ')}>
              
                {f.label}
                <span className="tabular opacity-60">{counts[f.id] ?? 0}</span>
              </button>
            )}
          </div>
          <div className="relative ml-auto w-full max-w-xs">
            <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="search"
              placeholder="Filter campaigns"
              aria-label="Filter campaigns"
              className="h-8 w-full rounded border border-line-strong bg-surface pl-8 pr-2.5 text-[13px] text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none" />
            
          </div>
        </div>

        <Panel>
          {rows.length === 0 ?
          <EmptyState
            icon={SendIcon}
            title="No campaigns match"
            description="Try a different status filter, or start a new campaign from a saved template."
            action={
            <Button variant="primary" onClick={() => navigate('/campaigns/new')}>
                  New campaign
                </Button>
            } /> :


          <table className="w-full text-left">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.06em] text-ink-subtle">
                  <th className="px-4 py-2.5 font-medium">Campaign</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="w-52 px-4 py-2.5 font-medium">Progress</th>
                  <th className="px-4 py-2.5 text-right font-medium">Audience</th>
                  <th className="px-4 py-2.5 text-right font-medium">Open</th>
                  <th className="px-4 py-2.5 text-right font-medium">Click</th>
                  <th className="px-4 py-2.5 font-medium">Schedule</th>
                  <th className="w-10 px-2 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((c) => {
                const progress = c.metrics.audience ?
                c.metrics.sent / c.metrics.audience * 100 :
                0;
                return (
                  <tr
                    key={c.id}
                    className="group transition-colors duration-150 ease-swift hover:bg-raised">
                    
                      <td className="max-w-[320px] px-4 py-3">
                        <Link
                        to={`/campaigns/${c.id}`}
                        className="block truncate text-[13px] font-medium text-ink hover:underline">
                        
                          {c.name}
                        </Link>
                        <p className="truncate text-2xs text-ink-subtle">
                          <span className="font-mono">{c.id}</span> · {c.owner}
                          {c.abTest ? ' · A/B' : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-4 py-3">
                        {c.metrics.audience ?
                      <>
                            <SegmentedBar
                          segments={[
                          { label: 'Sent', value: c.metrics.sent, color: '#15171B' },
                          { label: 'Queued', value: c.metrics.queued, color: '#D3D2CB' },
                          {
                            label: 'Remaining',
                            value: Math.max(
                              0,
                              c.metrics.audience - c.metrics.sent - c.metrics.queued
                            ),
                            color: '#EDECE8'
                          }]
                          } />
                        
                            <p className="tabular mt-1 text-2xs text-ink-subtle">
                              {formatPercent(progress, 0)} sent ·{' '}
                              {formatCompact(c.metrics.queued)} queued
                            </p>
                          </> :

                      <span className="text-2xs text-ink-subtle">Not started</span>
                      }
                      </td>
                      <td className="tabular px-4 py-3 text-right text-[13px] text-ink">
                        {formatNumber(c.metrics.audience)}
                      </td>
                      <td className="tabular px-4 py-3 text-right text-[13px] text-ink-muted">
                        {formatPercent(rate(c.metrics.opened, c.metrics.delivered))}
                      </td>
                      <td className="tabular px-4 py-3 text-right text-[13px] text-ink-muted">
                        {formatPercent(rate(c.metrics.clicked, c.metrics.delivered))}
                      </td>
                      <td className="px-4 py-3 text-[13px] text-ink-muted">
                        {formatDateTime(c.scheduledFor ?? c.startedAt)}
                      </td>
                      <td className="relative px-2 py-3">
                        <button
                        type="button"
                        aria-label={`Actions for ${c.name}`}
                        onClick={() => setMenu(menu === c.id ? null : c.id)}
                        className="rounded p-1 text-ink-subtle transition-colors duration-150 ease-swift hover:bg-line/60 hover:text-ink">
                        
                          <MoreHorizontalIcon className="h-4 w-4" />
                        </button>
                        {menu === c.id ?
                      <div className="absolute right-2 top-10 z-20 w-44 overflow-hidden rounded-md border border-line bg-surface py-1 shadow-pop">
                            {c.status === 'sending' ?
                        <MenuItem
                          icon={PauseIcon}
                          onClick={() => {
                            setCampaignStatus(c.id, 'paused');
                            setMenu(null);
                            toast.success('Campaign paused', {
                              description: 'Queued jobs are held; in-flight sends complete.'
                            });
                          }}>
                          
                                Pause send
                              </MenuItem> :

                        <MenuItem
                          icon={PlayIcon}
                          onClick={() => {
                            setCampaignStatus(c.id, 'sending');
                            setMenu(null);
                            toast.success('Campaign started', {
                              description: 'Jobs published to email.jobs'
                            });
                          }}>
                          
                                {c.status === 'paused' ? 'Resume send' : 'Start send'}
                              </MenuItem>
                        }
                            <MenuItem
                          icon={CopyIcon}
                          onClick={() => {
                            setMenu(null);
                            toast.success('Campaign duplicated as draft');
                          }}>
                          
                              Duplicate
                            </MenuItem>
                            <MenuItem
                          icon={Trash2Icon}
                          destructive
                          onClick={() => {
                            deleteCampaign(c.id);
                            setMenu(null);
                            toast.success('Campaign deleted');
                          }}>
                          
                              Delete
                            </MenuItem>
                          </div> :
                      null}
                      </td>
                    </tr>);

              })}
              </tbody>
            </table>
          }
        </Panel>
      </div>
    </div>);

}

function MenuItem({
  icon: Icon,
  children,
  onClick,
  destructive





}: {icon: React.ComponentType<{className?: string;}>;children: React.ReactNode;onClick: () => void;destructive?: boolean;}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
      'flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] transition-colors duration-150 ease-swift',
      destructive ? 'text-danger hover:bg-danger-soft' : 'text-ink hover:bg-raised'].
      join(' ')}>
      
      <Icon className="h-3.5 w-3.5" />
      {children}
    </button>);

}