import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  MonitorIcon,
  SendIcon,
  SmartphoneIcon } from
'lucide-react';
import { toast } from 'sonner';
import { Panel, PanelHeader } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';
import { FieldRow, Input, Select, Textarea } from '../components/ui/Field';
import { EmailPreview } from '../components/templates/EmailPreview';
import { usePlatform } from '../contexts/PlatformContext';
import { formatCompact, formatNumber } from '../utils/format';

const steps = ['Details', 'Audience', 'Content', 'Review'] as const;
type Step = (typeof steps)[number];

export function CampaignWizard() {
  const navigate = useNavigate();
  const { lists, templates, createCampaign } = usePlatform();
  const [step, setStep] = useState(0);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');

  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [preheader, setPreheader] = useState('');
  const [fromName, setFromName] = useState('Relay Product');
  const [fromEmail, setFromEmail] = useState('product@relay.io');
  const [segmentIds, setSegmentIds] = useState<string[]>([]);
  const [templateId, setTemplateId] = useState(templates[0]?.id ?? '');
  const [abEnabled, setAbEnabled] = useState(false);
  const [abSubject, setAbSubject] = useState('');
  const [schedule, setSchedule] = useState<'now' | 'later'>('now');
  const [scheduledFor, setScheduledFor] = useState('');

  const template = templates.find((t) => t.id === templateId) ?? templates[0];
  const audience = useMemo(
    () => segmentIds.reduce((s, id) => s + (lists.find((l) => l.id === id)?.count ?? 0), 0),
    [segmentIds, lists]
  );

  const canAdvance = [
  name.trim().length > 2 && subject.trim().length > 2,
  segmentIds.length > 0,
  Boolean(templateId),
  true][
  step];

  const launch = () => {
    const campaign = createCampaign({
      name,
      subject,
      preheader,
      fromName,
      fromEmail,
      templateId,
      segmentIds,
      scheduledFor: schedule === 'later' && scheduledFor ? new Date(scheduledFor).toISOString() : null,
      abVariantSubject: abEnabled && abSubject ? abSubject : null,
      sendNow: schedule === 'now'
    });
    toast.success(
      schedule === 'now' ? 'Campaign started' : 'Campaign scheduled',
      {
        description:
        schedule === 'now' ?
        `${formatNumber(audience)} jobs published to email.jobs` :
        'Jobs will be published at the scheduled time'
      }
    );
    navigate(`/campaigns/${campaign.id}`);
  };

  return (
    <div className="pb-10">
      <div className="border-b border-line bg-surface px-6 pt-4">
        <button
          type="button"
          onClick={() => navigate('/campaigns')}
          className="inline-flex items-center gap-1.5 text-xs text-ink-muted transition-colors duration-150 ease-swift hover:text-ink">
          
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          Campaigns
        </button>
        <h1 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-ink">New campaign</h1>
        <ol className="mt-4 flex items-center gap-1 pb-4">
          {steps.map((s, i) => {
            const done = i < step;
            const current = i === step;
            return (
              <li key={s} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => i <= step && setStep(i)}
                  disabled={i > step}
                  className={[
                  'inline-flex h-7 items-center gap-2 rounded px-2.5 text-[13px] transition-colors duration-150 ease-swift',
                  current ?
                  'bg-ink font-medium text-white' :
                  done ?
                  'text-ink hover:bg-line/60' :
                  'cursor-not-allowed text-ink-subtle'].
                  join(' ')}>
                  
                  <span
                    className={[
                    'flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold',
                    current ?
                    'bg-white text-ink' :
                    done ?
                    'bg-ok text-white' :
                    'bg-line text-ink-subtle'].
                    join(' ')}>
                    
                    {done ? <CheckIcon className="h-2.5 w-2.5" /> : i + 1}
                  </span>
                  {s}
                </button>
                {i < steps.length - 1 ?
                <span className="h-px w-6 bg-line-strong" aria-hidden /> :
                null}
              </li>);

          })}
        </ol>
      </div>

      <div className="grid grid-cols-1 gap-4 px-6 py-5 xl:grid-cols-[minmax(0,1fr)_minmax(380px,520px)]">
        <div className="space-y-4">
          {step === 0 ?
          <Panel>
              <PanelHeader
              title="Campaign details"
              subtitle="How this send is identified internally and in the inbox" />
            
              <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2">
                <FieldRow label="Campaign name" className="md:col-span-2">
                  <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Autumn release announcement" />
                
                </FieldRow>
                <FieldRow
                label="Subject line"
                hint="Merge tags supported"
                className="md:col-span-2">
                
                  <Input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Something new for {{first_name}}" />
                
                </FieldRow>
                <FieldRow label="Preheader" className="md:col-span-2">
                  <Input
                  value={preheader}
                  onChange={(e) => setPreheader(e.target.value)}
                  placeholder="The one-line summary shown after the subject" />
                
                </FieldRow>
                <FieldRow label="From name">
                  <Input value={fromName} onChange={(e) => setFromName(e.target.value)} />
                </FieldRow>
                <FieldRow label="From address" hint="Domain must be verified">
                  <Input value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} />
                </FieldRow>
              </div>
              <div className="border-t border-line px-4 py-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                  type="checkbox"
                  checked={abEnabled}
                  onChange={(e) => setAbEnabled(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-line-strong text-ink focus:ring-0" />
                
                  <span>
                    <span className="block text-[13px] font-medium text-ink">
                      Run an A/B test on the subject line
                    </span>
                    <span className="block text-xs text-ink-muted">
                      Split 50/50; the winning variant is promoted after 20% of the audience is sent.
                    </span>
                  </span>
                </label>
                {abEnabled ?
              <div className="mt-3 pl-7">
                    <FieldRow label="Variant B subject">
                      <Input
                    value={abSubject}
                    onChange={(e) => setAbSubject(e.target.value)}
                    placeholder="An alternative subject line" />
                  
                    </FieldRow>
                  </div> :
              null}
              </div>
            </Panel> :
          null}

          {step === 1 ?
          <Panel>
              <PanelHeader
              title="Audience"
              subtitle="Lists and segments are expanded into individual jobs at send time"
              actions={
              <span className="tabular text-xs text-ink-muted">
                    {formatNumber(audience)} recipients
                  </span>
              } />
            
              <ul className="divide-y divide-line">
                {lists.map((l) => {
                const checked = segmentIds.includes(l.id);
                return (
                  <li key={l.id}>
                      <label className="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors duration-150 ease-swift hover:bg-raised">
                        <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                        setSegmentIds((prev) =>
                        checked ? prev.filter((x) => x !== l.id) : [...prev, l.id]
                        )
                        }
                        className="h-4 w-4 rounded border-line-strong text-ink focus:ring-0" />
                      
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-[13px] font-medium text-ink">
                              {l.name}
                            </span>
                            <span className="rounded-sm bg-line/60 px-1.5 py-0.5 text-2xs text-ink-muted">
                              {l.type}
                            </span>
                          </span>
                          <span className="block truncate text-xs text-ink-subtle">
                            {l.rule ?? l.description}
                          </span>
                        </span>
                        <span className="tabular shrink-0 text-[13px] text-ink">
                          {formatNumber(l.count)}
                        </span>
                      </label>
                    </li>);

              })}
              </ul>
              <div className="border-t border-line bg-raised px-4 py-3 text-xs text-ink-muted">
                Suppressed addresses (hard bounces, complaints, unsubscribes) are removed
                automatically during expansion. Overlapping segments are de-duplicated by contact id.
              </div>
            </Panel> :
          null}

          {step === 2 ?
          <Panel>
              <PanelHeader title="Content" subtitle="Pick a template version to render for this send" />
              <div className="p-4">
                <FieldRow label="Template">
                  <Select value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
                    {templates.map((t) =>
                  <option key={t.id} value={t.id}>
                        {t.name} — v{t.version}
                      </option>
                  )}
                  </Select>
                </FieldRow>
                <div className="mt-4 rounded-md border border-line bg-raised px-3 py-3">
                  <p className="text-xs font-medium text-ink">Merge tags in this template</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {template?.mergeTags.map((tag) =>
                  <span
                    key={tag}
                    className="rounded-sm border border-line bg-surface px-1.5 py-0.5 font-mono text-2xs text-ink-muted">
                    
                        {`{{${tag}}}`}
                      </span>
                  )}
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
                    Any recipient missing a value falls back to the tag default. Renders happen in
                    the sender worker, not at enqueue time.
                  </p>
                </div>
                <FieldRow label="Plain-text fallback" className="mt-4">
                  <Textarea
                  rows={5}
                  defaultValue={`${template?.blocks.find((b) => b.type === 'heading')?.content ?? ''}\n\n${
                  template?.blocks.find((b) => b.type === 'text')?.content ?? ''}`
                  } />
                
                </FieldRow>
              </div>
            </Panel> :
          null}

          {step === 3 ?
          <div className="space-y-4">
              <Panel>
                <PanelHeader title="Schedule" />
                <div className="space-y-3 p-4">
                  <ScheduleOption
                  checked={schedule === 'now'}
                  onSelect={() => setSchedule('now')}
                  title="Send immediately"
                  description={`Publishes ${formatNumber(audience)} jobs to email.jobs and starts draining the queue at 2,400/min.`} />
                
                  <ScheduleOption
                  checked={schedule === 'later'}
                  onSelect={() => setSchedule('later')}
                  title="Schedule for later"
                  description="Held by the scheduler service and released as a delayed Kafka message.">
                  
                    <Input
                    type="datetime-local"
                    value={scheduledFor}
                    onChange={(e) => setScheduledFor(e.target.value)}
                    className="mt-3 max-w-xs"
                    aria-label="Scheduled send time" />
                  
                  </ScheduleOption>
                </div>
              </Panel>
              <Panel>
                <PanelHeader title="Pre-flight checks" />
                <ul className="divide-y divide-line">
                  <Check ok label="Sending domain relay.io verified (SPF, DKIM, DMARC)" />
                  <Check ok label={`Audience expanded — ${formatNumber(audience)} unique recipients`} />
                  <Check ok label="Suppression list applied (14,208 addresses excluded)" />
                  <Check
                  ok={Boolean(template)}
                  label={`Template renders without missing tags — ${template?.name ?? 'none selected'}`} />
                
                  <Check
                  ok={audience < 500000}
                  label={`Daily quota headroom — ${formatCompact(500000 - audience)} sends remaining`} />
                
                </ul>
              </Panel>
              <Panel>
                <PanelHeader title="Summary" />
                <dl className="divide-y divide-line">
                  <Row label="Name" value={name || '—'} />
                  <Row label="Subject" value={subject || '—'} />
                  {abEnabled ? <Row label="Variant B" value={abSubject || '—'} /> : null}
                  <Row label="From" value={`${fromName} <${fromEmail}>`} />
                  <Row
                  label="Audience"
                  value={`${formatNumber(audience)} across ${segmentIds.length} source${
                  segmentIds.length === 1 ? '' : 's'}`
                  } />
                
                  <Row label="Template" value={template ? `${template.name} v${template.version}` : '—'} />
                </dl>
              </Panel>
            </div> :
          null}

          <div className="flex items-center justify-between">
            <Button
              onClick={() => step === 0 ? navigate('/campaigns') : setStep(step - 1)}
              icon={ArrowLeftIcon}>
              
              {step === 0 ? 'Cancel' : 'Back'}
            </Button>
            {step < steps.length - 1 ?
            <Button
              variant="primary"
              icon={ArrowRightIcon}
              disabled={!canAdvance}
              onClick={() => setStep(step + 1)}>
              
                Continue
              </Button> :

            <Button variant="accent" icon={SendIcon} onClick={launch}>
                {schedule === 'now' ? 'Launch campaign' : 'Schedule campaign'}
              </Button>
            }
          </div>
        </div>

        <Panel className="h-fit xl:sticky xl:top-5">
          <PanelHeader
            title="Preview"
            subtitle="Rendered with sample recipient data"
            actions={
            <div className="flex items-center gap-1 rounded border border-line p-0.5">
                <PreviewToggle
                active={device === 'desktop'}
                onClick={() => setDevice('desktop')}
                icon={MonitorIcon}
                label="Desktop preview" />
              
                <PreviewToggle
                active={device === 'mobile'}
                onClick={() => setDevice('mobile')}
                icon={SmartphoneIcon}
                label="Mobile preview" />
              
              </div>
            } />
          
          {template ?
          <EmailPreview
            template={template}
            subject={subject || template.subject}
            preheader={preheader || template.preheader}
            fromName={fromName}
            fromEmail={fromEmail}
            device={device} /> :

          null}
        </Panel>
      </div>
    </div>);

}

function PreviewToggle({
  active,
  onClick,
  icon: Icon,
  label





}: {active: boolean;onClick: () => void;icon: React.ComponentType<{className?: string;}>;label: string;}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={[
      'rounded-sm p-1 transition-colors duration-150 ease-swift',
      active ? 'bg-ink text-white' : 'text-ink-subtle hover:text-ink'].
      join(' ')}>
      
      <Icon className="h-3.5 w-3.5" />
    </button>);

}

function ScheduleOption({
  checked,
  onSelect,
  title,
  description,
  children






}: {checked: boolean;onSelect: () => void;title: string;description: string;children?: React.ReactNode;}) {
  return (
    <label
      className={[
      'block cursor-pointer rounded-md border px-3.5 py-3 transition-colors duration-150 ease-swift',
      checked ? 'border-ink bg-raised' : 'border-line hover:bg-raised'].
      join(' ')}>
      
      <span className="flex items-start gap-3">
        <input
          type="radio"
          name="schedule"
          checked={checked}
          onChange={onSelect}
          className="mt-0.5 h-4 w-4 border-line-strong text-ink focus:ring-0" />
        
        <span>
          <span className="block text-[13px] font-medium text-ink">{title}</span>
          <span className="block text-xs leading-relaxed text-ink-muted">{description}</span>
        </span>
      </span>
      {checked ? children : null}
    </label>);

}

function Check({ ok, label }: {ok: boolean;label: string;}) {
  return (
    <li className="flex items-center gap-2.5 px-4 py-2.5">
      <span
        className={[
        'flex h-4 w-4 shrink-0 items-center justify-center rounded-full',
        ok ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-warn'].
        join(' ')}>
        
        <CheckIcon className="h-2.5 w-2.5" />
      </span>
      <span className="text-[13px] text-ink">{label}</span>
    </li>);

}

function Row({ label, value }: {label: string;value: string;}) {
  return (
    <div className="flex items-start justify-between gap-6 px-4 py-2.5">
      <dt className="shrink-0 text-xs text-ink-muted">{label}</dt>
      <dd className="text-right text-[13px] text-ink">{value}</dd>
    </div>);

}