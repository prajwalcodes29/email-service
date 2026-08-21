import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CopyIcon, MailIcon, PlusIcon } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../components/layout/AppShell';
import { Panel } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';
import { Tag } from '../components/ui/StatusBadge';
import { usePlatform } from '../contexts/PlatformContext';
import { formatNumber, relativeTime } from '../utils/format';

const categories = ['All', 'Announcement', 'Newsletter', 'Lifecycle', 'Transactional'] as const;

export function Templates() {
  const { templates, duplicateTemplate } = usePlatform();
  const navigate = useNavigate();
  const [category, setCategory] = useState<(typeof categories)[number]>('All');

  const rows = templates.filter((t) => category === 'All' || t.category === category);

  return (
    <div className="pb-10">
      <PageHeader
        title="Templates"
        description="Versioned email templates with merge tags. Campaigns pin a specific version, so editing a template never changes a send already in flight."
        actions={
        <Button
          variant="primary"
          icon={PlusIcon}
          onClick={() => navigate('/templates/tpl_launch')}>
          
            New template
          </Button>
        } />
      

      <div className="px-6 py-5">
        <div className="mb-4 flex flex-wrap items-center gap-1 rounded-md border border-line bg-surface p-1">
          {categories.map((c) =>
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={[
            'h-7 rounded px-2.5 text-xs font-medium transition-colors duration-150 ease-swift',
            category === c ? 'bg-ink text-white' : 'text-ink-muted hover:bg-line/60 hover:text-ink'].
            join(' ')}>
            
              {c}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((t) =>
          <Panel key={t.id} className="flex flex-col">
              <button
              type="button"
              onClick={() => navigate(`/templates/${t.id}`)}
              className="group block h-40 w-full overflow-hidden border-b border-line bg-raised px-6 pt-5 text-left"
              aria-label={`Edit ${t.name}`}>
              
                <div className="mx-auto h-full w-full max-w-[240px] rounded-t border border-line bg-white px-4 pt-4 shadow-card transition-transform duration-200 ease-swift group-hover:-translate-y-0.5">
                  <p className="truncate text-[11px] font-semibold text-ink">
                    {t.blocks.find((b) => b.type === 'heading')?.content ?? t.subject}
                  </p>
                  <p className="mt-1.5 line-clamp-3 text-[9px] leading-relaxed text-ink-subtle">
                    {t.blocks.find((b) => b.type === 'text')?.content}
                  </p>
                  {t.blocks.some((b) => b.type === 'button') ?
                <span className="mt-2 inline-block rounded-sm bg-accent px-2 py-1 text-[8px] font-medium text-white">
                      {t.blocks.find((b) => b.type === 'button')?.content}
                    </span> :
                null}
                </div>
              </button>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[13px] font-semibold text-ink">{t.name}</h3>
                  <Tag>v{t.version}</Tag>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{t.subject}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {t.mergeTags.slice(0, 3).map((tag) =>
                <span
                  key={tag}
                  className="rounded-sm border border-line bg-raised px-1.5 py-0.5 font-mono text-2xs text-ink-subtle">
                  
                      {`{{${tag}}}`}
                    </span>
                )}
                </div>
                <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                  <p className="text-2xs text-ink-subtle">
                    {formatNumber(t.usedByCampaigns)} campaigns · {relativeTime(t.updatedAt)}
                  </p>
                  <div className="flex gap-1.5">
                    <Button
                    size="sm"
                    variant="ghost"
                    icon={CopyIcon}
                    aria-label={`Duplicate ${t.name}`}
                    onClick={() => {
                      duplicateTemplate(t.id);
                      toast.success('Template duplicated');
                    }}>
                    
                      Duplicate
                    </Button>
                    <Button size="sm" onClick={() => navigate(`/templates/${t.id}`)}>
                      Edit
                    </Button>
                  </div>
                </div>
              </div>
            </Panel>
          )}

          <button
            type="button"
            onClick={() => navigate('/templates/tpl_digest')}
            className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border border-dashed border-line-strong bg-surface/50 text-center transition-colors duration-150 ease-swift hover:border-ink hover:bg-surface">
            
            <MailIcon className="h-5 w-5 text-ink-subtle" />
            <span className="mt-2 text-[13px] font-medium text-ink">Start from blank</span>
            <span className="mt-0.5 max-w-[200px] text-xs text-ink-subtle">
              Compose blocks and merge tags from scratch
            </span>
          </button>
        </div>
      </div>
    </div>);

}