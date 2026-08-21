import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

const mobileNav = [
{ to: '/', label: 'Overview' },
{ to: '/campaigns', label: 'Campaigns' },
{ to: '/contacts', label: 'Audience' },
{ to: '/templates', label: 'Templates' },
{ to: '/analytics', label: 'Analytics' },
{ to: '/delivery', label: 'Pipeline' },
{ to: '/settings', label: 'Settings' }];


export function AppShell() {
  return (
    <div className="flex h-full w-full overflow-hidden bg-canvas">
      <div className="hidden lg:block">
        <Sidebar />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <nav
          aria-label="Sections"
          className="flex gap-1 overflow-x-auto border-b border-line bg-surface px-3 py-1.5 lg:hidden">
          
          {mobileNav.map((item) =>
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
            [
            'shrink-0 rounded px-2.5 py-1 text-xs font-medium transition-colors duration-150 ease-swift',
            isActive ? 'bg-ink text-white' : 'text-ink-muted hover:bg-line/60'].
            join(' ')
            }>
            
              {item.label}
            </NavLink>
          )}
        </nav>
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>);

}

export function PageHeader({
  title,
  description,
  actions,
  meta





}: {title: string;description?: string;actions?: React.ReactNode;meta?: React.ReactNode;}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line bg-surface px-6 py-5">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-[-0.02em] text-ink">{title}</h1>
        {description ?
        <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{description}</p> :
        null}
        {meta ? <div className="mt-2.5 flex flex-wrap items-center gap-3">{meta}</div> : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>);

}