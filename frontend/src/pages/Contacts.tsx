import React, { useMemo, useState } from 'react';
import {
  DownloadIcon,
  FilterIcon,
  ListFilterIcon,
  SearchIcon,
  UploadIcon,
  UsersIcon } from
'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../components/layout/AppShell';
import { Panel, PanelHeader } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { Drawer } from '../components/ui/Modal';
import { ImportDrawer } from '../components/contacts/ImportDrawer';
import { usePlatform } from '../contexts/PlatformContext';
import { growthByWeek } from '../data/contacts';
import type { Contact, ContactStatus } from '../types/contact';
import { formatCompact, formatDate, formatNumber, initials, relativeTime } from '../utils/format';

const statusFilters: (ContactStatus | 'all')[] = [
'all',
'subscribed',
'unsubscribed',
'bounced',
'complained'];


const PAGE_SIZE = 15;

export function Contacts() {
  const { contacts, lists, updateContactStatus } = usePlatform();
  const [listId, setListId] = useState<string>('lst_all_subscribers');
  const [status, setStatus] = useState<ContactStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [importOpen, setImportOpen] = useState(false);
  const [selected, setSelected] = useState<Contact | null>(null);

  const filtered = useMemo(() => {
    return contacts.filter(
      (c) =>
      (listId === 'lst_all_subscribers' || c.listIds.includes(listId)) && (
      status === 'all' || c.status === status) && (
      query.trim() === '' ||
      `${c.email} ${c.firstName} ${c.lastName} ${c.company}`.
      toLowerCase().
      includes(query.toLowerCase()))
    );
  }, [contacts, listId, status, query]);

  const pageRows = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const activeList = lists.find((l) => l.id === listId);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    contacts.forEach((c) => {
      map[c.status] = (map[c.status] ?? 0) + 1;
    });
    return map;
  }, [contacts]);

  return (
    <div className="pb-10">
      <PageHeader
        title="Audience"
        description="Contacts, static lists and rule-based segments. Segments are re-evaluated by the audience service at send time, never cached."
        actions={
        <>
            <Button
            icon={DownloadIcon}
            onClick={() => toast.success('Export queued', { description: 'CSV will be emailed when ready.' })}>
            
              Export
            </Button>
            <Button variant="primary" icon={UploadIcon} onClick={() => setImportOpen(true)}>
              Import CSV
            </Button>
          </>
        }
        meta={
        <>
            <Metric label="Total contacts" value={formatNumber(964203)} />
            <Metric label="Subscribed" value={`${formatCompact(921840)} (95.6%)`} />
            <Metric label="Suppressed" value={formatNumber(14208)} />
            <Metric label="Net growth 30d" value="+38,412" tone="ok" />
          </>
        } />
      

      <div className="grid grid-cols-1 gap-4 px-6 py-5 xl:grid-cols-[260px_minmax(0,1fr)]">
        <div className="space-y-4">
          <Panel>
            <PanelHeader title="Lists & segments" />
            <ul className="p-1.5">
              {lists.map((l) =>
              <li key={l.id}>
                  <button
                  type="button"
                  onClick={() => {
                    setListId(l.id);
                    setPage(0);
                  }}
                  className={[
                  'flex w-full items-center gap-2 rounded px-2 py-1.5 text-left transition-colors duration-150 ease-swift',
                  listId === l.id ? 'bg-ink text-white' : 'hover:bg-raised'].
                  join(' ')}>
                  
                    {l.type === 'segment' ?
                  <ListFilterIcon
                    className={[
                    'h-3.5 w-3.5 shrink-0',
                    listId === l.id ? 'text-white/70' : 'text-ink-subtle'].
                    join(' ')} /> :


                  <UsersIcon
                    className={[
                    'h-3.5 w-3.5 shrink-0',
                    listId === l.id ? 'text-white/70' : 'text-ink-subtle'].
                    join(' ')} />

                  }
                    <span className="min-w-0 flex-1 truncate text-[13px]">{l.name}</span>
                    <span
                    className={[
                    'tabular shrink-0 text-2xs',
                    listId === l.id ? 'text-white/70' : 'text-ink-subtle'].
                    join(' ')}>
                    
                      {formatCompact(l.count)}
                    </span>
                  </button>
                </li>
              )}
            </ul>
            {activeList?.rule ?
            <div className="border-t border-line bg-raised px-3 py-2.5">
                <p className="text-2xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
                  Segment rule
                </p>
                <p className="mt-1 break-words font-mono text-xs text-ink">{activeList.rule}</p>
                <p className="mt-1.5 text-2xs text-ink-subtle">
                  Updated {relativeTime(activeList.updatedAt)}
                </p>
              </div> :
            null}
          </Panel>

          <Panel>
            <PanelHeader title="List growth" subtitle="Added vs churned, last 12 weeks" />
            <ul className="space-y-2 px-4 py-4">
              {growthByWeek.slice(-6).map((w) => {
                const max = Math.max(...growthByWeek.map((x) => x.added));
                return (
                  <li key={w.week} className="flex items-center gap-2">
                    <span className="w-6 shrink-0 text-2xs text-ink-subtle">{w.week}</span>
                    <div className="flex h-2 flex-1 gap-0.5">
                      <div
                        className="h-full rounded-sm bg-ink"
                        style={{ width: `${w.added / max * 70}%` }}
                        title={`${w.added} added`} />
                      
                      <div
                        className="h-full rounded-sm bg-danger/50"
                        style={{ width: `${w.churned / max * 70}%` }}
                        title={`${w.churned} churned`} />
                      
                    </div>
                    <span className="tabular w-12 shrink-0 text-right text-2xs text-ink">
                      +{formatCompact(w.added - w.churned)}
                    </span>
                  </li>);

              })}
            </ul>
          </Panel>
        </div>

        <Panel>
          <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
            <div className="relative w-full max-w-xs">
              <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                type="search"
                aria-label="Search contacts"
                placeholder="Search by email, name or company"
                className="h-8 w-full rounded border border-line-strong bg-surface pl-8 pr-2.5 text-[13px] text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none" />
              
            </div>
            <div className="flex items-center gap-1">
              <FilterIcon className="h-3.5 w-3.5 text-ink-subtle" />
              {statusFilters.map((s) =>
              <button
                key={s}
                type="button"
                onClick={() => {
                  setStatus(s);
                  setPage(0);
                }}
                aria-pressed={status === s}
                className={[
                'h-7 rounded px-2 text-xs font-medium capitalize transition-colors duration-150 ease-swift',
                status === s ? 'bg-ink text-white' : 'text-ink-muted hover:bg-line/60'].
                join(' ')}>
                
                  {s}
                  {s !== 'all' ?
                <span className="tabular ml-1 opacity-60">{counts[s] ?? 0}</span> :
                null}
                </button>
              )}
            </div>
            <span className="tabular ml-auto text-xs text-ink-subtle">
              {formatNumber(filtered.length)} shown
            </span>
          </div>

          {pageRows.length === 0 ?
          <EmptyState
            icon={UsersIcon}
            title="No contacts match"
            description="Adjust the filters, or import a CSV to grow this list."
            action={
            <Button variant="primary" onClick={() => setImportOpen(true)}>
                  Import CSV
                </Button>
            } /> :


          <>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-line text-2xs uppercase tracking-[0.06em] text-ink-subtle">
                    <th className="px-4 py-2 font-medium">Contact</th>
                    <th className="px-4 py-2 font-medium">Company</th>
                    <th className="px-4 py-2 font-medium">Status</th>
                    <th className="px-4 py-2 font-medium">Engagement</th>
                    <th className="px-4 py-2 font-medium">Last activity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {pageRows.map((c) =>
                <tr
                  key={c.id}
                  onClick={() => setSelected(c)}
                  className="cursor-pointer transition-colors duration-150 ease-swift hover:bg-raised">
                  
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-line text-2xs font-semibold text-ink-muted">
                            {initials(`${c.firstName} ${c.lastName}`)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-medium text-ink">
                              {c.firstName} {c.lastName}
                            </p>
                            <p className="truncate text-2xs text-ink-subtle">{c.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-[13px] text-ink-muted">{c.company}</td>
                      <td className="px-4 py-2.5">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="h-1 w-16 overflow-hidden rounded-full bg-line">
                            <div
                          className="h-full rounded-full bg-ink"
                          style={{ width: `${c.engagementScore}%` }} />
                        
                          </div>
                          <span className="tabular text-2xs text-ink-subtle">
                            {c.engagementScore}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-[13px] text-ink-muted">
                        {relativeTime(c.lastActivity)}
                      </td>
                    </tr>
                )}
                </tbody>
              </table>
              <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
                <p className="tabular text-xs text-ink-subtle">
                  {page * PAGE_SIZE + 1}–{Math.min(filtered.length, (page + 1) * PAGE_SIZE)} of{' '}
                  {formatNumber(filtered.length)}
                </p>
                <div className="flex gap-2">
                  <Button size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
                    Previous
                  </Button>
                  <Button
                  size="sm"
                  disabled={(page + 1) * PAGE_SIZE >= filtered.length}
                  onClick={() => setPage(page + 1)}>
                  
                    Next
                  </Button>
                </div>
              </div>
            </>
          }
        </Panel>
      </div>

      <ImportDrawer open={importOpen} onClose={() => setImportOpen(false)} />

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.firstName} ${selected.lastName}` : ''}
        description={selected?.email}
        footer={
        selected ?
        <>
              <Button onClick={() => setSelected(null)}>Close</Button>
              <Button
            variant="danger"
            onClick={() => {
              updateContactStatus(selected.id, 'unsubscribed');
              toast.success('Contact unsubscribed and added to suppression list');
              setSelected(null);
            }}>
            
                Unsubscribe
              </Button>
            </> :
        null
        }>
        
        {selected ?
        <div className="space-y-5">
            <dl className="grid grid-cols-2 gap-4">
              <Detail label="Status">
                <StatusBadge status={selected.status} />
              </Detail>
              <Detail label="Engagement score">{selected.engagementScore}/100</Detail>
              <Detail label="Company">{selected.company}</Detail>
              <Detail label="Country">{selected.country}</Detail>
              <Detail label="Contact id">
                <span className="font-mono text-xs">{selected.id}</span>
              </Detail>
              <Detail label="Subscribed">{formatDate(selected.createdAt)}</Detail>
            </dl>
            <div>
              <p className="mb-2 text-xs font-medium text-ink">Memberships</p>
              <div className="flex flex-wrap gap-1.5">
                {selected.listIds.map((id) =>
              <span
                key={id}
                className="rounded-sm border border-line bg-raised px-2 py-0.5 text-2xs text-ink-muted">
                
                    {lists.find((l) => l.id === id)?.name ?? id}
                  </span>
              )}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-ink">Recent activity</p>
              <ul className="divide-y divide-line rounded-md border border-line">
                {[
              ['Opened', 'Spring Product Launch — Wave 2', '2h ago'],
              ['Clicked', 'Primary CTA — Start free trial', '2h ago'],
              ['Delivered', 'Spring Product Launch — Wave 2', '2h ago'],
              ['Opened', 'Weekly Digest — Aug 14', '6d ago']].
              map(([type, detail, when], i) =>
              <li key={i} className="flex items-center gap-3 px-3 py-2 text-xs">
                    <span className="w-16 font-medium text-ink">{type}</span>
                    <span className="min-w-0 flex-1 truncate text-ink-muted">{detail}</span>
                    <span className="shrink-0 text-ink-subtle">{when}</span>
                  </li>
              )}
              </ul>
            </div>
          </div> :
        null}
      </Drawer>
    </div>);

}

function Metric({ label, value, tone }: {label: string;value: string;tone?: 'ok';}) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="text-xs text-ink-subtle">{label}</span>
      <span
        className={[
        'tabular text-[13px] font-medium',
        tone === 'ok' ? 'text-ok' : 'text-ink'].
        join(' ')}>
        
        {value}
      </span>
    </div>);

}

function Detail({ label, children }: {label: string;children: React.ReactNode;}) {
  return (
    <div>
      <dt className="text-2xs uppercase tracking-[0.06em] text-ink-subtle">{label}</dt>
      <dd className="mt-1 text-[13px] text-ink">{children}</dd>
    </div>);

}