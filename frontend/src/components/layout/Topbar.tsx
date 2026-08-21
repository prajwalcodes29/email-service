import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDownIcon, PlusIcon, RadioIcon, SearchIcon } from 'lucide-react';
import { usePlatform } from '../../contexts/PlatformContext';
import { Button } from '../ui/Button';
import { initials } from '../../utils/format';

const tenants = ['Acme', 'Globex', 'Northwind'];

export function Topbar() {
  const { tenant, setTenant, live, toggleLive } = usePlatform();
  const navigate = useNavigate();

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-surface px-4">
      <div className="relative">
        <select
          aria-label="Active tenant"
          value={tenant}
          onChange={(e) => setTenant(e.target.value)}
          className="h-8 appearance-none rounded border border-line-strong bg-surface pl-2.5 pr-7 text-[13px] font-medium text-ink transition-colors duration-150 ease-swift hover:bg-raised focus:border-ink focus:outline-none">
          
          {tenants.map((t) =>
          <option key={t} value={t}>
              {t}
            </option>
          )}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
      </div>

      <div className="relative hidden max-w-md flex-1 md:block">
        <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
        <input
          type="search"
          placeholder="Search campaigns, contacts, templates…"
          className="h-8 w-full rounded border border-line-strong bg-surface pl-8 pr-14 text-[13px] text-ink placeholder:text-ink-subtle transition-colors duration-150 ease-swift focus:border-ink focus:outline-none" />
        
        <kbd className="tabular pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-sm border border-line bg-raised px-1 py-0.5 font-mono text-2xs text-ink-subtle">
          ⌘K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={toggleLive}
          aria-pressed={live}
          className={[
          'inline-flex h-8 items-center gap-1.5 rounded border px-2.5 text-2xs font-medium transition-colors duration-150 ease-swift',
          live ?
          'border-ok/30 bg-ok-soft text-ok' :
          'border-line-strong bg-surface text-ink-muted hover:bg-raised'].
          join(' ')}>
          
          <RadioIcon className="h-3.5 w-3.5" />
          {live ? 'Live stream on' : 'Live stream paused'}
        </button>

        <Button variant="primary" size="sm" icon={PlusIcon} onClick={() => navigate('/campaigns/new')}>
          New campaign
        </Button>

        <div className="ml-1 flex items-center gap-2 border-l border-line pl-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-2xs font-semibold text-white">
            {initials('Priya Raman')}
          </span>
          <div className="hidden leading-tight lg:block">
            <p className="text-xs font-medium text-ink">Priya Raman</p>
            <p className="text-2xs text-ink-subtle">Admin</p>
          </div>
        </div>
      </div>
    </header>);

}