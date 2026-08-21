import React, { useState } from 'react';
import {
  CheckCircle2Icon,
  CopyIcon,
  KeyIcon,
  PlusIcon,
  ShieldCheckIcon,
  Trash2Icon,
  WebhookIcon } from
'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../components/layout/AppShell';
import { Panel, PanelHeader } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';
import { StatusBadge, Tag } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { FieldRow, Input, Select } from '../components/ui/Field';
import { usePlatform } from '../contexts/PlatformContext';
import { webhooks } from '../data/platform';
import type { PlatformUser } from '../types/platform';
import { formatDate, formatNumber, initials, relativeTime } from '../utils/format';

const scopeOptions = [
'campaigns:read',
'campaigns:write',
'contacts:read',
'contacts:write',
'events:read',
'templates:write'];


const tabs = ['Team', 'API keys', 'Webhooks', 'Sending domains'] as const;
type Tab = (typeof tabs)[number];

export function Settings() {
  const { users, keys, createKey, revokeKey, updateUserRole } = usePlatform();
  const [tab, setTab] = useState<Tab>('Team');
  const [keyModal, setKeyModal] = useState(false);
  const [label, setLabel] = useState('');
  const [scopes, setScopes] = useState<string[]>(['campaigns:read']);
  const [issued, setIssued] = useState<string | null>(null);

  return (
    <div className="pb-10">
      <PageHeader
        title="Settings"
        description="Team access, machine credentials and the outbound integrations that consume platform events." />
      

      <div className="px-6 pt-4">
        <nav aria-label="Settings sections" className="flex gap-1 border-b border-line">
          {tabs.map((t) =>
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            aria-current={tab === t}
            className={[
            '-mb-px border-b-2 px-3 py-2 text-[13px] font-medium transition-colors duration-150 ease-swift',
            tab === t ? 'border-ink text-ink' : 'border-transparent text-ink-muted hover:text-ink'].
            join(' ')}>
            
              {t}
            </button>
          )}
        </nav>
      </div>

      <div className="space-y-4 px-6 py-5">
        {tab === 'Team' ?
        <Panel>
            <PanelHeader
            title="Team members"
            subtitle="Roles are enforced at the gateway — marketers cannot rotate credentials or replay the DLQ"
            actions={
            <Button
              size="sm"
              variant="primary"
              icon={PlusIcon}
              onClick={() => toast.success('Invitation sent')}>
              
                  Invite member
                </Button>
            } />
          
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-line text-2xs uppercase tracking-[0.06em] text-ink-subtle">
                  <th className="px-4 py-2 font-medium">Member</th>
                  <th className="px-4 py-2 font-medium">Tenant</th>
                  <th className="px-4 py-2 font-medium">Role</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium">Last active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((u) =>
              <tr key={u.id} className="transition-colors duration-150 ease-swift hover:bg-raised">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-line text-2xs font-semibold text-ink-muted">
                          {initials(u.name)}
                        </span>
                        <div>
                          <p className="text-[13px] font-medium text-ink">{u.name}</p>
                          <p className="text-2xs text-ink-subtle">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-[13px] text-ink-muted">{u.tenant}</td>
                    <td className="px-4 py-2.5">
                      <Select
                    value={u.role}
                    aria-label={`Role for ${u.name}`}
                    onChange={(e) => {
                      updateUserRole(u.id, e.target.value as PlatformUser['role']);
                      toast.success(`${u.name} is now ${e.target.value}`);
                    }}
                    className="h-8 w-32">
                    
                        {['Admin', 'Marketer', 'Analyst'].map((r) =>
                    <option key={r}>{r}</option>
                    )}
                      </Select>
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={u.status} />
                    </td>
                    <td className="px-4 py-2.5 text-[13px] text-ink-muted">
                      {relativeTime(u.lastActive)}
                    </td>
                  </tr>
              )}
              </tbody>
            </table>
          </Panel> :
        null}

        {tab === 'API keys' ?
        <>
            <Panel>
              <PanelHeader
              title="API keys"
              subtitle="Scoped machine credentials. Secrets are shown once at creation and never stored in plaintext."
              actions={
              <Button size="sm" variant="primary" icon={KeyIcon} onClick={() => setKeyModal(true)}>
                    Create key
                  </Button>
              } />
            
              <ul className="divide-y divide-line">
                {keys.map((k) =>
              <li key={k.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
                    <div className="min-w-[220px] flex-1">
                      <p className="text-[13px] font-medium text-ink">{k.label}</p>
                      <p className="mt-0.5 font-mono text-xs text-ink-subtle">{k.prefix}••••••••</p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {k.scopes.map((s) =>
                  <Tag key={s}>{s}</Tag>
                  )}
                    </div>
                    <div className="min-w-[110px]">
                      <p className="text-2xs uppercase tracking-[0.06em] text-ink-subtle">
                        Requests today
                      </p>
                      <p className="tabular text-[13px] font-medium text-ink">
                        {formatNumber(k.requestsToday)}
                      </p>
                    </div>
                    <div className="min-w-[110px]">
                      <p className="text-2xs uppercase tracking-[0.06em] text-ink-subtle">
                        Last used
                      </p>
                      <p className="text-[13px] text-ink">
                        {k.lastUsed ? relativeTime(k.lastUsed) : 'Never'}
                      </p>
                    </div>
                    <div className="min-w-[100px]">
                      <p className="text-2xs uppercase tracking-[0.06em] text-ink-subtle">Created</p>
                      <p className="text-[13px] text-ink">{formatDate(k.createdAt)}</p>
                    </div>
                    <button
                  type="button"
                  aria-label={`Revoke ${k.label}`}
                  onClick={() => {
                    revokeKey(k.id);
                    toast.success('Key revoked');
                  }}
                  className="rounded p-1.5 text-ink-subtle transition-colors duration-150 ease-swift hover:bg-danger-soft hover:text-danger">
                  
                      <Trash2Icon className="h-4 w-4" />
                    </button>
                  </li>
              )}
              </ul>
            </Panel>
            <Panel>
              <PanelHeader title="Rate limits" subtitle="Enforced per key at the gateway via Redis" />
              <ul className="divide-y divide-line">
                <Limit label="REST requests" value="1,000 / minute" used={64} />
                <Limit label="Campaign launches" value="20 / hour" used={15} />
                <Limit label="Contact imports" value="5 concurrent jobs" used={20} />
                <Limit label="Event webhook deliveries" value="10,000 / minute" used={38} />
              </ul>
            </Panel>
          </> :
        null}

        {tab === 'Webhooks' ?
        <Panel>
            <PanelHeader
            title="Outbound webhooks"
            subtitle="Signed with HMAC-SHA256, retried with exponential backoff for 24 hours"
            actions={
            <Button
              size="sm"
              variant="primary"
              icon={WebhookIcon}
              onClick={() => toast.success('Webhook endpoint added')}>
              
                  Add endpoint
                </Button>
            } />
          
            <ul className="divide-y divide-line">
              {webhooks.map((w) =>
            <li key={w.id} className="flex flex-wrap items-center gap-4 px-4 py-3">
                  <div className="min-w-[260px] flex-1">
                    <p className="truncate font-mono text-[13px] text-ink">{w.url}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {w.events.map((e) =>
                  <Tag key={e}>{e}</Tag>
                  )}
                    </div>
                  </div>
                  <div className="min-w-[120px]">
                    <p className="text-2xs uppercase tracking-[0.06em] text-ink-subtle">
                      Success rate
                    </p>
                    <p
                  className={[
                  'tabular text-[13px] font-medium',
                  w.successRate < 95 ? 'text-danger' : 'text-ink'].
                  join(' ')}>
                  
                      {w.successRate.toFixed(2)}%
                    </p>
                  </div>
                  <StatusBadge status={w.status} />
                  <Button size="sm" onClick={() => toast.success('Test event delivered')}>
                    Send test
                  </Button>
                </li>
            )}
            </ul>
          </Panel> :
        null}

        {tab === 'Sending domains' ?
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel>
              <PanelHeader title="Verified domains" />
              <ul className="divide-y divide-line">
                {[
              { domain: 'relay.io', spf: true, dkim: true, dmarc: true },
              { domain: 'mail.acme.io', spf: true, dkim: true, dmarc: false },
              { domain: 'news.globex.com', spf: true, dkim: false, dmarc: false }].
              map((d) =>
              <li key={d.domain} className="flex items-center gap-4 px-4 py-3">
                    <ShieldCheckIcon
                  className={[
                  'h-4 w-4 shrink-0',
                  d.spf && d.dkim && d.dmarc ? 'text-ok' : 'text-warn'].
                  join(' ')} />
                
                    <span className="flex-1 font-mono text-[13px] text-ink">{d.domain}</span>
                    <div className="flex gap-1.5">
                      {(['spf', 'dkim', 'dmarc'] as const).map((rec) =>
                  <Tag key={rec} tone={d[rec] ? 'ok' : 'warn'}>
                          {rec.toUpperCase()}
                        </Tag>
                  )}
                    </div>
                  </li>
              )}
              </ul>
            </Panel>
            <Panel>
              <PanelHeader title="Compliance" subtitle="Applied to every send automatically" />
              <ul className="divide-y divide-line">
                {[
              'One-click List-Unsubscribe header (RFC 8058)',
              'Physical mailing address in the footer',
              'Global suppression list across all tenants',
              'Double opt-in enforced for EU recipients',
              'Open tracking disabled for transactional templates'].
              map((c) =>
              <li key={c} className="flex items-center gap-2.5 px-4 py-2.5">
                    <CheckCircle2Icon className="h-3.5 w-3.5 shrink-0 text-ok" />
                    <span className="text-[13px] text-ink">{c}</span>
                  </li>
              )}
              </ul>
            </Panel>
          </div> :
        null}
      </div>

      <Modal
        open={keyModal}
        onClose={() => {
          setKeyModal(false);
          setIssued(null);
          setLabel('');
        }}
        title={issued ? 'Key created' : 'Create API key'}
        description={
        issued ?
        'Copy this secret now — it will not be shown again.' :
        'Scope the key to the minimum set of permissions it needs.'
        }
        footer={
        issued ?
        <Button
          variant="primary"
          onClick={() => {
            setKeyModal(false);
            setIssued(null);
            setLabel('');
          }}>
          
              Done
            </Button> :

        <>
              <Button onClick={() => setKeyModal(false)}>Cancel</Button>
              <Button
            variant="primary"
            disabled={label.trim().length < 3 || scopes.length === 0}
            onClick={() => {
              const key = createKey(label, scopes);
              setIssued(`${key.prefix}_${Math.random().toString(36).slice(2, 18)}`);
            }}>
            
                Create key
              </Button>
            </>

        }>
        
        {issued ?
        <div className="flex items-center gap-2 rounded-md border border-line bg-raised px-3 py-2.5">
            <code className="min-w-0 flex-1 truncate font-mono text-xs text-ink">{issued}</code>
            <Button
            size="sm"
            icon={CopyIcon}
            onClick={() => {
              navigator.clipboard?.writeText(issued);
              toast.success('Secret copied to clipboard');
            }}>
            
              Copy
            </Button>
          </div> :

        <div className="space-y-4">
            <FieldRow label="Label">
              <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Production — backend" />
            
            </FieldRow>
            <div>
              <p className="mb-2 text-xs font-medium text-ink">Scopes</p>
              <div className="grid grid-cols-2 gap-2">
                {scopeOptions.map((s) =>
              <label
                key={s}
                className="flex cursor-pointer items-center gap-2 rounded border border-line px-2.5 py-1.5 transition-colors duration-150 ease-swift hover:bg-raised">
                
                    <input
                  type="checkbox"
                  checked={scopes.includes(s)}
                  onChange={() =>
                  setScopes((prev) =>
                  prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
                  )
                  }
                  className="h-3.5 w-3.5 rounded border-line-strong text-ink focus:ring-0" />
                
                    <span className="font-mono text-2xs text-ink">{s}</span>
                  </label>
              )}
              </div>
            </div>
          </div>
        }
      </Modal>
    </div>);

}

function Limit({ label, value, used }: {label: string;value: string;used: number;}) {
  return (
    <li className="flex items-center gap-4 px-4 py-2.5">
      <span className="min-w-[200px] flex-1 text-[13px] text-ink">{label}</span>
      <div className="h-1 w-32 overflow-hidden rounded-full bg-line">
        <div
          className={['h-full rounded-full', used > 80 ? 'bg-warn' : 'bg-ink'].join(' ')}
          style={{ width: `${used}%` }} />
        
      </div>
      <span className="tabular w-40 text-right text-[13px] text-ink-muted">{value}</span>
    </li>);

}