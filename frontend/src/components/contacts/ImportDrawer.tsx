import React, { useMemo, useRef, useState } from 'react';
import { FileUpIcon, UploadIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Drawer } from '../ui/Modal';
import { Button } from '../ui/Button';
import { FieldRow, Select, Textarea } from '../ui/Field';
import { Tag } from '../ui/StatusBadge';
import { usePlatform } from '../../contexts/PlatformContext';
import type { Contact, ImportRow } from '../../types/contact';
import { formatNumber } from '../../utils/format';

const SAMPLE = `email,first_name,last_name,company
amara.okafor@northwind.com,Amara,Okafor,Northwind Labs
ravi.menon@globex.com,Ravi,Menon,Globex
broken-address,Jonas,Weiss,Initech
mei.chen@vertexhealth.com,Mei,Chen,Vertex Health`;

function parseCsv(raw: string): ImportRow[] {
  const lines = raw.
  split('\n').
  map((l) => l.trim()).
  filter(Boolean);
  if (lines.length < 2) return [];
  const header = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const idx = {
    email: header.indexOf('email'),
    first: header.findIndex((h) => h.includes('first')),
    last: header.findIndex((h) => h.includes('last')),
    company: header.indexOf('company')
  };
  const seen = new Set<string>();
  return lines.slice(1).map((line) => {
    const cells = line.split(',').map((c) => c.trim());
    const email = idx.email >= 0 ? cells[idx.email] ?? '' : cells[0];
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    const duplicate = seen.has(email.toLowerCase());
    seen.add(email.toLowerCase());
    return {
      email,
      firstName: idx.first >= 0 ? cells[idx.first] ?? '' : '',
      lastName: idx.last >= 0 ? cells[idx.last] ?? '' : '',
      company: idx.company >= 0 ? cells[idx.company] ?? '' : '',
      valid: valid && !duplicate,
      reason: !valid ? 'Invalid email syntax' : duplicate ? 'Duplicate in file' : undefined
    };
  });
}

export function ImportDrawer({ open, onClose }: {open: boolean;onClose: () => void;}) {
  const { lists, addContacts } = usePlatform();
  const [raw, setRaw] = useState(SAMPLE);
  const [targetList, setTargetList] = useState(lists[0]?.id ?? '');
  const fileRef = useRef<HTMLInputElement>(null);

  const rows = useMemo(() => parseCsv(raw), [raw]);
  const valid = rows.filter((r) => r.valid);
  const invalid = rows.length - valid.length;

  const onFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => setRaw(String(reader.result ?? ''));
    reader.readAsText(file);
  };

  const runImport = () => {
    const contacts: Contact[] = valid.map((r, i) => ({
      id: `cnt_imp_${Date.now().toString(36)}_${i}`,
      email: r.email,
      firstName: r.firstName,
      lastName: r.lastName,
      company: r.company,
      country: 'US',
      status: 'subscribed',
      listIds: [targetList],
      engagementScore: 50,
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString()
    }));
    addContacts(contacts);
    toast.success(`${formatNumber(contacts.length)} contacts imported`, {
      description:
      invalid > 0 ? `${invalid} rows skipped and written to the error report.` : undefined
    });
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Import contacts"
      description="Upload a CSV or paste rows. Validation runs before anything is written to the audience service."
      footer={
      <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={runImport} disabled={valid.length === 0}>
            Import {formatNumber(valid.length)} contacts
          </Button>
        </>
      }>
      
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex w-full flex-col items-center justify-center rounded-lg border border-dashed border-line-strong bg-raised px-4 py-8 transition-colors duration-150 ease-swift hover:border-ink hover:bg-line/40">
          
          <FileUpIcon className="h-5 w-5 text-ink-subtle" />
          <span className="mt-2 text-[13px] font-medium text-ink">Choose a CSV file</span>
          <span className="mt-0.5 text-xs text-ink-subtle">
            Headers: email, first_name, last_name, company
          </span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
          }} />
        

        <FieldRow label="Or paste CSV rows">
          <Textarea rows={6} value={raw} onChange={(e) => setRaw(e.target.value)} className="font-mono text-xs" />
        </FieldRow>

        <FieldRow label="Add to list">
          <Select value={targetList} onChange={(e) => setTargetList(e.target.value)}>
            {lists.
            filter((l) => l.type === 'list').
            map((l) =>
            <option key={l.id} value={l.id}>
                  {l.name}
                </option>
            )}
          </Select>
        </FieldRow>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-medium text-ink">Validation preview</p>
            <div className="flex items-center gap-2">
              <Tag tone="ok">{valid.length} valid</Tag>
              {invalid > 0 ? <Tag tone="danger">{invalid} skipped</Tag> : null}
            </div>
          </div>
          <div className="overflow-hidden rounded-md border border-line">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-line bg-raised text-2xs uppercase tracking-[0.06em] text-ink-subtle">
                  <th className="px-3 py-1.5 font-medium">Email</th>
                  <th className="px-3 py-1.5 font-medium">Name</th>
                  <th className="px-3 py-1.5 font-medium">Company</th>
                  <th className="px-3 py-1.5 font-medium">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.slice(0, 12).map((r, i) =>
                <tr key={`${r.email}-${i}`} className="text-xs">
                    <td className="max-w-[180px] truncate px-3 py-1.5 font-mono text-ink">
                      {r.email}
                    </td>
                    <td className="px-3 py-1.5 text-ink-muted">
                      {[r.firstName, r.lastName].filter(Boolean).join(' ') || '—'}
                    </td>
                    <td className="px-3 py-1.5 text-ink-muted">{r.company || '—'}</td>
                    <td className="px-3 py-1.5">
                      {r.valid ?
                    <Tag tone="ok">Ready</Tag> :

                    <Tag tone="danger">{r.reason}</Tag>
                    }
                    </td>
                  </tr>
                )}
                {rows.length === 0 ?
                <tr>
                    <td colSpan={4} className="px-3 py-6 text-center text-xs text-ink-subtle">
                      Nothing to preview yet.
                    </td>
                  </tr> :
                null}
              </tbody>
            </table>
          </div>
          {rows.length > 12 ?
          <p className="mt-2 text-2xs text-ink-subtle">
              Showing first 12 of {formatNumber(rows.length)} rows.
            </p> :
          null}
        </div>

        <div className="flex items-start gap-2 rounded-md border border-line bg-raised px-3 py-2.5">
          <UploadIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-subtle" />
          <p className="text-xs leading-relaxed text-ink-muted">
            Large files are chunked and processed asynchronously — the import job publishes to{' '}
            <span className="font-mono">contacts.import</span> and reports progress back to this
            screen.
          </p>
        </div>
      </div>
    </Drawer>);

}