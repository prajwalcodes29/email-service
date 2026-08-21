import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState } from
'react';
import type { Campaign, CampaignStatus } from '../types/campaign';
import type { AudienceList, Contact } from '../types/contact';
import type { EmailTemplate } from '../types/template';
import type { ApiKey, DeadLetterItem, PlatformUser } from '../types/platform';
import { campaigns as seedCampaigns } from '../data/campaigns';
import { audienceLists as seedLists, contacts as seedContacts } from '../data/contacts';
import { templates as seedTemplates } from '../data/templates';
import {
  apiKeys as seedKeys,
  deadLetters as seedDlq,
  users as seedUsers } from
'../data/platform';

export interface CreateCampaignInput {
  name: string;
  subject: string;
  preheader: string;
  fromName: string;
  fromEmail: string;
  templateId: string;
  segmentIds: string[];
  scheduledFor: string | null;
  abVariantSubject: string | null;
  sendNow: boolean;
}

interface PlatformValue {
  campaigns: Campaign[];
  contacts: Contact[];
  lists: AudienceList[];
  templates: EmailTemplate[];
  users: PlatformUser[];
  keys: ApiKey[];
  deadLetters: DeadLetterItem[];
  live: boolean;
  tenant: string;
  setTenant: (t: string) => void;
  toggleLive: () => void;
  createCampaign: (input: CreateCampaignInput) => Campaign;
  setCampaignStatus: (id: string, status: CampaignStatus) => void;
  deleteCampaign: (id: string) => void;
  addContacts: (rows: Contact[]) => void;
  updateContactStatus: (id: string, status: Contact['status']) => void;
  saveTemplate: (template: EmailTemplate) => void;
  duplicateTemplate: (id: string) => void;
  createKey: (label: string, scopes: string[]) => ApiKey;
  revokeKey: (id: string) => void;
  replayDeadLetter: (id: string) => void;
  replayAllDeadLetters: () => void;
  updateUserRole: (id: string, role: PlatformUser['role']) => void;
}

const PlatformContext = createContext<PlatformValue | null>(null);

export function PlatformProvider({ children }: {children: React.ReactNode;}) {
  const [campaigns, setCampaigns] = useState<Campaign[]>(seedCampaigns);
  const [contacts, setContacts] = useState<Contact[]>(seedContacts);
  const [lists, setLists] = useState<AudienceList[]>(seedLists);
  const [templates, setTemplates] = useState<EmailTemplate[]>(seedTemplates);
  const [users, setUsers] = useState<PlatformUser[]>(seedUsers);
  const [keys, setKeys] = useState<ApiKey[]>(seedKeys);
  const [deadLetters, setDeadLetters] = useState<DeadLetterItem[]>(seedDlq);
  const [live, setLive] = useState(true);
  const [tenant, setTenant] = useState('Acme');
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!live) return;
    timer.current = window.setInterval(() => {
      setCampaigns((prev) =>
      prev.map((c) => {
        if (c.status !== 'sending') return c;
        const batch = Math.round(c.throughput / 2 + Math.random() * 180);
        const queued = Math.max(0, c.metrics.queued - batch);
        const actual = c.metrics.queued - queued;
        const delivered = Math.round(actual * 0.985);
        const m = {
          ...c.metrics,
          queued,
          sent: c.metrics.sent + actual,
          delivered: c.metrics.delivered + delivered,
          opened: c.metrics.opened + Math.round(delivered * 0.38),
          clicked: c.metrics.clicked + Math.round(delivered * 0.087),
          bounced: c.metrics.bounced + (actual - delivered),
          complained: c.metrics.complained + (Math.random() > 0.7 ? 1 : 0),
          unsubscribed: c.metrics.unsubscribed + (Math.random() > 0.5 ? 1 : 0)
        };
        const done = queued === 0;
        return {
          ...c,
          metrics: m,
          status: done ? 'completed' as CampaignStatus : c.status,
          completedAt: done ? new Date().toISOString() : null,
          throughput: done ? 0 : c.throughput
        };
      })
      );
    }, 2000);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [live]);

  const createCampaign = useCallback(
    (input: CreateCampaignInput) => {
      const audience = input.segmentIds.reduce(
        (sum, id) => sum + (lists.find((l) => l.id === id)?.count ?? 0),
        0
      );
      const campaign: Campaign = {
        id: `cmp_${Math.random().toString(36).slice(2, 7)}`,
        name: input.name,
        subject: input.subject,
        preheader: input.preheader,
        fromName: input.fromName,
        fromEmail: input.fromEmail,
        status: input.sendNow ? 'sending' : input.scheduledFor ? 'scheduled' : 'draft',
        templateId: input.templateId,
        segmentIds: input.segmentIds,
        tenantId: tenant.toLowerCase(),
        owner: 'Priya Raman',
        createdAt: new Date().toISOString(),
        scheduledFor: input.scheduledFor,
        startedAt: input.sendNow ? new Date().toISOString() : null,
        completedAt: null,
        throughput: input.sendNow ? 1600 : 0,
        metrics: {
          audience,
          queued: input.sendNow ? audience : 0,
          sent: 0,
          delivered: 0,
          opened: 0,
          clicked: 0,
          bounced: 0,
          complained: 0,
          unsubscribed: 0
        },
        abTest: input.abVariantSubject ?
        [
        {
          id: 'var_a',
          label: 'A',
          subject: input.subject,
          templateId: input.templateId,
          weight: 50,
          sent: 0,
          opened: 0,
          clicked: 0
        },
        {
          id: 'var_b',
          label: 'B',
          subject: input.abVariantSubject,
          templateId: input.templateId,
          weight: 50,
          sent: 0,
          opened: 0,
          clicked: 0
        }] :

        null
      };
      setCampaigns((prev) => [campaign, ...prev]);
      return campaign;
    },
    [lists, tenant]
  );

  const setCampaignStatus = useCallback((id: string, status: CampaignStatus) => {
    setCampaigns((prev) =>
    prev.map((c) =>
    c.id === id ?
    {
      ...c,
      status,
      throughput: status === 'sending' ? c.throughput || 1600 : 0,
      startedAt: status === 'sending' && !c.startedAt ? new Date().toISOString() : c.startedAt,
      metrics:
      status === 'sending' && c.metrics.queued === 0 && c.metrics.sent === 0 ?
      { ...c.metrics, queued: c.metrics.audience } :
      c.metrics
    } :
    c
    )
    );
  }, []);

  const deleteCampaign = useCallback((id: string) => {
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const addContacts = useCallback((rows: Contact[]) => {
    setContacts((prev) => [...rows, ...prev]);
    setLists((prev) =>
    prev.map((l) =>
    l.id === 'lst_all_subscribers' ? { ...l, count: l.count + rows.length } : l
    )
    );
  }, []);

  const updateContactStatus = useCallback((id: string, status: Contact['status']) => {
    setContacts((prev) => prev.map((c) => c.id === id ? { ...c, status } : c));
  }, []);

  const saveTemplate = useCallback((template: EmailTemplate) => {
    setTemplates((prev) =>
    prev.some((t) => t.id === template.id) ?
    prev.map((t) =>
    t.id === template.id ?
    {
      ...template,
      version: t.version + 1,
      updatedAt: new Date().toISOString(),
      updatedBy: 'Priya Raman'
    } :
    t
    ) :
    [template, ...prev]
    );
  }, []);

  const duplicateTemplate = useCallback((id: string) => {
    setTemplates((prev) => {
      const src = prev.find((t) => t.id === id);
      if (!src) return prev;
      return [
      {
        ...src,
        id: `tpl_${Math.random().toString(36).slice(2, 7)}`,
        name: `${src.name} (copy)`,
        version: 1,
        usedByCampaigns: 0,
        updatedAt: new Date().toISOString()
      },
      ...prev];

    });
  }, []);

  const createKey = useCallback((label: string, scopes: string[]) => {
    const key: ApiKey = {
      id: `key_${Math.random().toString(36).slice(2, 7)}`,
      label,
      prefix: `rly_live_${Math.random().toString(16).slice(2, 6)}`,
      scopes,
      createdAt: new Date().toISOString(),
      lastUsed: null,
      requestsToday: 0
    };
    setKeys((prev) => [key, ...prev]);
    return key;
  }, []);

  const revokeKey = useCallback((id: string) => {
    setKeys((prev) => prev.filter((k) => k.id !== id));
  }, []);

  const replayDeadLetter = useCallback((id: string) => {
    setDeadLetters((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const replayAllDeadLetters = useCallback(() => setDeadLetters([]), []);

  const updateUserRole = useCallback((id: string, role: PlatformUser['role']) => {
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, role } : u));
  }, []);

  const value = useMemo<PlatformValue>(
    () => ({
      campaigns,
      contacts,
      lists,
      templates,
      users,
      keys,
      deadLetters,
      live,
      tenant,
      setTenant,
      toggleLive: () => setLive((v) => !v),
      createCampaign,
      setCampaignStatus,
      deleteCampaign,
      addContacts,
      updateContactStatus,
      saveTemplate,
      duplicateTemplate,
      createKey,
      revokeKey,
      replayDeadLetter,
      replayAllDeadLetters,
      updateUserRole
    }),
    [
    campaigns,
    contacts,
    lists,
    templates,
    users,
    keys,
    deadLetters,
    live,
    tenant,
    createCampaign,
    setCampaignStatus,
    deleteCampaign,
    addContacts,
    updateContactStatus,
    saveTemplate,
    duplicateTemplate,
    createKey,
    revokeKey,
    replayDeadLetter,
    replayAllDeadLetters,
    updateUserRole]

  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform(): PlatformValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used inside PlatformProvider');
  return ctx;
}