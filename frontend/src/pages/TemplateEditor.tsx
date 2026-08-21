import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeftIcon,
  GripVerticalIcon,
  HistoryIcon,
  MonitorIcon,
  PlusIcon,
  SaveIcon,
  SmartphoneIcon,
  Trash2Icon,
  UserIcon } from
'lucide-react';
import { toast } from 'sonner';
import { Panel, PanelHeader } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';
import { FieldRow, Input, Select, Textarea } from '../components/ui/Field';
import { Tag } from '../components/ui/StatusBadge';
import { EmailPreview } from '../components/templates/EmailPreview';
import { usePlatform } from '../contexts/PlatformContext';
import type { EmailTemplate, TemplateBlock } from '../types/template';
import { formatDateTime, relativeTime } from '../utils/format';

const blockTypes: TemplateBlock['type'][] = ['heading', 'text', 'button', 'image', 'divider'];

export function TemplateEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { templates, saveTemplate } = usePlatform();
  const source = templates.find((t) => t.id === id);
  const [draft, setDraft] = useState<EmailTemplate | null>(source ?? null);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [personalize, setPersonalize] = useState(true);

  if (!draft) {
    return (
      <div className="px-6 py-10">
        <p className="text-[13px] text-ink-muted">
          Template not found.{' '}
          <Link to="/templates" className="font-medium text-ink underline">
            Back to templates
          </Link>
        </p>
      </div>);

  }

  const update = (patch: Partial<EmailTemplate>) => setDraft({ ...draft, ...patch });

  const updateBlock = (blockId: string, patch: Partial<TemplateBlock>) =>
  update({ blocks: draft.blocks.map((b) => b.id === blockId ? { ...b, ...patch } : b) });

  const addBlock = (type: TemplateBlock['type']) =>
  update({
    blocks: [
    ...draft.blocks,
    {
      id: `b_${Math.random().toString(36).slice(2, 7)}`,
      type,
      content:
      type === 'heading' ?
      'New heading' :
      type === 'text' ?
      'Write your copy here.' :
      type === 'button' ?
      'Click here' :
      '',
      href: type === 'button' ? 'https://relay.io' : undefined
    }]

  });

  const removeBlock = (blockId: string) =>
  update({ blocks: draft.blocks.filter((b) => b.id !== blockId) });

  const move = (index: number, dir: -1 | 1) => {
    const next = [...draft.blocks];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    update({ blocks: next });
  };

  return (
    <div className="pb-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line bg-surface px-6 py-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('/templates')}
            className="inline-flex items-center gap-1.5 text-xs text-ink-muted transition-colors duration-150 ease-swift hover:text-ink">
            
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Templates
          </button>
          <div className="mt-2 flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-[-0.02em] text-ink">{draft.name}</h1>
            <Tag>v{draft.version}</Tag>
            <Tag tone="info">{draft.category}</Tag>
          </div>
          <p className="mt-1 text-xs text-ink-subtle">
            Last edited by {draft.updatedBy} · {relativeTime(draft.updatedAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            icon={UserIcon}
            onClick={() => setPersonalize((v) => !v)}
            aria-pressed={personalize}>
            
            {personalize ? 'Showing sample data' : 'Showing raw tags'}
          </Button>
          <Button
            variant="primary"
            icon={SaveIcon}
            onClick={() => {
              saveTemplate(draft);
              toast.success(`Saved as v${draft.version + 1}`, {
                description: 'Existing campaigns stay pinned to their current version.'
              });
              navigate('/templates');
            }}>
            
            Save version
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 px-6 py-5 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Panel>
            <PanelHeader title="Inbox metadata" />
            <div className="space-y-4 p-4">
              <FieldRow label="Template name">
                <Input value={draft.name} onChange={(e) => update({ name: e.target.value })} />
              </FieldRow>
              <FieldRow label="Category">
                <Select
                  value={draft.category}
                  onChange={(e) => update({ category: e.target.value as EmailTemplate['category'] })}>
                  
                  {['Announcement', 'Newsletter', 'Lifecycle', 'Transactional'].map((c) =>
                  <option key={c}>{c}</option>
                  )}
                </Select>
              </FieldRow>
              <FieldRow label="Subject" hint="Merge tags supported">
                <Input value={draft.subject} onChange={(e) => update({ subject: e.target.value })} />
              </FieldRow>
              <FieldRow label="Preheader">
                <Input
                  value={draft.preheader}
                  onChange={(e) => update({ preheader: e.target.value })} />
                
              </FieldRow>
            </div>
          </Panel>

          <Panel>
            <PanelHeader
              title="Blocks"
              subtitle="Reorder, edit or remove content blocks"
              actions={
              <div className="flex items-center gap-1">
                  {blockTypes.map((t) =>
                <button
                  key={t}
                  type="button"
                  onClick={() => addBlock(t)}
                  className="rounded border border-line px-1.5 py-0.5 text-2xs capitalize text-ink-muted transition-colors duration-150 ease-swift hover:border-ink hover:text-ink">
                  
                      + {t}
                    </button>
                )}
                </div>
              } />
            
            <ul className="divide-y divide-line">
              {draft.blocks.map((b, i) =>
              <li key={b.id} className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <GripVerticalIcon className="h-3.5 w-3.5 text-ink-subtle" />
                    <span className="text-2xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
                      {b.type}
                    </span>
                    <div className="ml-auto flex items-center gap-1">
                      <IconButton label="Move up" onClick={() => move(i, -1)}>
                        ↑
                      </IconButton>
                      <IconButton label="Move down" onClick={() => move(i, 1)}>
                        ↓
                      </IconButton>
                      <button
                      type="button"
                      aria-label="Remove block"
                      onClick={() => removeBlock(b.id)}
                      className="rounded p-1 text-ink-subtle transition-colors duration-150 ease-swift hover:bg-danger-soft hover:text-danger">
                      
                        <Trash2Icon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {b.type === 'divider' ?
                <p className="mt-2 text-xs text-ink-subtle">Horizontal rule</p> :
                b.type === 'text' ?
                <Textarea
                  className="mt-2"
                  rows={3}
                  value={b.content}
                  onChange={(e) => updateBlock(b.id, { content: e.target.value })} /> :


                <div className="mt-2 space-y-2">
                      <Input
                    value={b.content}
                    onChange={(e) => updateBlock(b.id, { content: e.target.value })} />
                  
                      {b.type === 'button' ?
                  <Input
                    value={b.href ?? ''}
                    placeholder="https://"
                    onChange={(e) => updateBlock(b.id, { href: e.target.value })}
                    className="font-mono text-xs" /> :

                  null}
                    </div>
                }
                </li>
              )}
            </ul>
            <div className="border-t border-line px-4 py-3">
              <Button size="sm" icon={PlusIcon} onClick={() => addBlock('text')}>
                Add text block
              </Button>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Version history" />
            <ul className="divide-y divide-line">
              {[0, 1, 2].map((offset) =>
              <li key={offset} className="flex items-center gap-3 px-4 py-2.5">
                  <HistoryIcon className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] text-ink">
                      v{draft.version - offset}
                      {offset === 0 ? ' — current' : ''}
                    </p>
                    <p className="text-2xs text-ink-subtle">
                      {draft.updatedBy} ·{' '}
                      {formatDateTime(
                      new Date(
                        new Date(draft.updatedAt).getTime() - offset * 86400000 * 3
                      ).toISOString()
                    )}
                    </p>
                  </div>
                  {offset > 0 ?
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => toast.success(`Restored v${draft.version - offset} as a draft`)}>
                  
                      Restore
                    </Button> :
                null}
                </li>
              )}
            </ul>
          </Panel>
        </div>

        <Panel className="h-fit xl:sticky xl:top-5">
          <PanelHeader
            title="Preview"
            subtitle={personalize ? 'Amara Okafor · Northwind Labs' : 'Raw merge tags'}
            actions={
            <div className="flex items-center gap-1 rounded border border-line p-0.5">
                <button
                type="button"
                aria-label="Desktop preview"
                aria-pressed={device === 'desktop'}
                onClick={() => setDevice('desktop')}
                className={[
                'rounded-sm p-1 transition-colors duration-150 ease-swift',
                device === 'desktop' ? 'bg-ink text-white' : 'text-ink-subtle hover:text-ink'].
                join(' ')}>
                
                  <MonitorIcon className="h-3.5 w-3.5" />
                </button>
                <button
                type="button"
                aria-label="Mobile preview"
                aria-pressed={device === 'mobile'}
                onClick={() => setDevice('mobile')}
                className={[
                'rounded-sm p-1 transition-colors duration-150 ease-swift',
                device === 'mobile' ? 'bg-ink text-white' : 'text-ink-subtle hover:text-ink'].
                join(' ')}>
                
                  <SmartphoneIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            } />
          
          <EmailPreview template={draft} device={device} personalize={personalize} />
        </Panel>
      </div>
    </div>);

}

function IconButton({
  children,
  label,
  onClick




}: {children: React.ReactNode;label: string;onClick: () => void;}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="h-6 w-6 rounded text-xs text-ink-subtle transition-colors duration-150 ease-swift hover:bg-line/60 hover:text-ink">
      
      {children}
    </button>);

}