import React from "react";
import { NavLink } from "react-router-dom";
import { ActivityIcon, BarChart3Icon, LayoutDashboardIcon, MailIcon, SendIcon, SettingsIcon, UsersIcon, BoxIcon } from "lucide-react";
import { usePlatform } from "../../contexts/PlatformContext";
import { formatCompact } from "../../utils/format";
interface NavItem {
  to: string;
  label: string;
  icon: BoxIcon;
  badge?: string;
}
export function Sidebar() {
  const {
    campaigns,
    deadLetters
  } = usePlatform();
  const sending = campaigns.filter((c) => c.status === 'sending').length;
  const primary: NavItem[] = [{
    to: '/',
    label: 'Overview',
    icon: LayoutDashboardIcon
  }, {
    to: '/campaigns',
    label: 'Campaigns',
    icon: SendIcon,
    badge: sending ? `${sending} live` : undefined
  }, {
    to: '/contacts',
    label: 'Audience',
    icon: UsersIcon
  }, {
    to: '/templates',
    label: 'Templates',
    icon: MailIcon
  }, {
    to: '/analytics',
    label: 'Analytics',
    icon: BarChart3Icon
  }];
  const ops: NavItem[] = [{
    to: '/delivery',
    label: 'Delivery pipeline',
    icon: ActivityIcon,
    badge: deadLetters.length ? `${deadLetters.length} DLQ` : undefined
  }, {
    to: '/settings',
    label: 'Settings',
    icon: SettingsIcon
  }];
  return <nav aria-label="Primary" className="flex h-full w-56 shrink-0 flex-col border-r border-line bg-raised">
      <div className="flex h-14 items-center gap-2.5 border-b border-line px-4">
        <span className="flex h-6 w-6 items-center justify-center rounded bg-accent">
          <SendIcon className="h-3.5 w-3.5 text-white" />
        </span>
        <div className="leading-tight">
          <p className="text-[13px] font-semibold tracking-[-0.01em] text-ink">Relay</p>
          <p className="text-2xs text-ink-subtle">Email platform</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-3">
        <NavGroup items={primary} />
        <p className="mb-1 mt-5 px-2 text-2xs font-medium uppercase tracking-[0.08em] text-ink-subtle">
          Operations
        </p>
        <NavGroup items={ops} />
      </div>

      <QuotaFooter />
    </nav>;
}
function NavGroup({
  items


}: {items: NavItem[];}) {
  return <ul className="space-y-0.5">
      {items.map((item) => <li key={item.to}>
          <NavLink to={item.to} end={item.to === '/'} className={({
        isActive
      }) => ['group flex h-8 items-center gap-2.5 rounded px-2 text-[13px] transition-colors duration-150 ease-swift', isActive ? 'bg-surface font-medium text-ink shadow-card' : 'text-ink-muted hover:bg-line/50 hover:text-ink'].join(' ')}>
            <item.icon className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate">{item.label}</span>
            {item.badge ? <span className="tabular rounded-sm bg-accent-soft px-1 py-0.5 text-2xs font-medium text-accent-strong">
                {item.badge}
              </span> : null}
          </NavLink>
        </li>)}
    </ul>;
}
function QuotaFooter() {
  const {
    campaigns
  } = usePlatform();
  const sentToday = campaigns.reduce((s, c) => s + c.metrics.sent, 0);
  const quota = 500000;
  const pct = Math.min(100, sentToday / quota * 100);
  return <div className="border-t border-line px-4 py-3">
      <div className="flex items-baseline justify-between">
        <span className="text-2xs font-medium text-ink-muted">Daily send quota</span>
        <span className="tabular text-2xs text-ink-subtle">{pct.toFixed(0)}%</span>
      </div>
      <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-ink transition-[width] duration-300 ease-swift" style={{
        width: `${pct}%`
      }} />
      </div>
      <p className="tabular mt-1.5 text-2xs text-ink-subtle">
        {formatCompact(sentToday)} of {formatCompact(quota)} sends
      </p>
    </div>;
}