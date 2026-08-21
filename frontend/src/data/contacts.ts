import type { AudienceList, Contact, ContactStatus } from '../types/contact';

export const audienceLists: AudienceList[] = [
{
  id: 'lst_all_subscribers',
  name: 'All subscribers',
  description: 'Every opted-in contact across the tenant',
  count: 964203,
  type: 'list',
  updatedAt: '2026-08-21T09:12:00.000Z'
},
{
  id: 'seg_active_90',
  name: 'Active — opened in 90d',
  description: 'Engagement score above 40 with a recent open',
  count: 184320,
  type: 'segment',
  rule: 'last_open < 90d AND status = subscribed',
  updatedAt: '2026-08-21T08:40:00.000Z'
},
{
  id: 'seg_enterprise',
  name: 'Enterprise accounts',
  description: 'Contacts at accounts above 500 seats',
  count: 42100,
  type: 'segment',
  rule: 'account.seats >= 500',
  updatedAt: '2026-08-20T17:02:00.000Z'
},
{
  id: 'seg_trial_day12',
  name: 'Trial — day 12',
  description: 'In-trial contacts approaching expiry',
  count: 12840,
  type: 'segment',
  rule: 'trial_day = 12 AND plan = trial',
  updatedAt: '2026-08-21T06:00:00.000Z'
},
{
  id: 'lst_product_news',
  name: 'Product news opt-in',
  description: 'Explicit opt-in to release announcements',
  count: 331400,
  type: 'list',
  updatedAt: '2026-08-19T11:24:00.000Z'
},
{
  id: 'seg_dormant_180',
  name: 'Dormant 180d',
  description: 'No open or click in six months',
  count: 58400,
  type: 'segment',
  rule: 'last_activity > 180d',
  updatedAt: '2026-08-18T14:45:00.000Z'
}];


const first = [
'Amara', 'Ravi', 'Tomás', 'Lena', 'Kwame', 'Sofia', 'Jonas', 'Mei', 'Elena', 'Yusuf',
'Clara', 'Diego', 'Ingrid', 'Nadia', 'Oliver', 'Priya', 'Sanne', 'Théo', 'Aiko', 'Marco'];

const last = [
'Okafor', 'Menon', 'Ferreira', 'Sundqvist', 'Mensah', 'Duarte', 'Weiss', 'Chen', 'Petrova', 'Demir',
'Novak', 'Alvarez', 'Lindqvist', 'Haddad', 'Whitfield', 'Raman', 'de Vries', 'Laurent', 'Tanaka', 'Bianchi'];

const companies = [
'Northwind Labs', 'Globex', 'Acme Systems', 'Initech', 'Umbra Cloud', 'Vertex Health',
'Lumen Retail', 'Solstice Bank', 'Kepler Robotics', 'Harbor Freight Co'];

const countries = ['US', 'DE', 'IN', 'BR', 'SE', 'NG', 'JP', 'FR', 'NL', 'AU'];
const statuses: ContactStatus[] = [
'subscribed', 'subscribed', 'subscribed', 'subscribed', 'subscribed',
'subscribed', 'unsubscribed', 'bounced', 'subscribed', 'complained'];


export const contacts: Contact[] = Array.from({ length: 148 }, (_, i) => {
  const f = first[i % first.length];
  const l = last[i * 7 % last.length];
  const company = companies[i * 3 % companies.length];
  return {
    id: `cnt_${(100000 + i * 37).toString(36)}`,
    email: `${f.toLowerCase().replace(/[^a-z]/g, '')}.${l.
    toLowerCase().
    replace(/[^a-z]/g, '')}@${company.toLowerCase().split(' ')[0]}.com`,
    firstName: f,
    lastName: l,
    company,
    country: countries[i * 5 % countries.length],
    status: statuses[i % statuses.length],
    listIds: [
    'lst_all_subscribers',
    i % 3 === 0 ? 'seg_active_90' : 'lst_product_news',
    i % 7 === 0 ? 'seg_enterprise' : 'seg_dormant_180'],

    engagementScore: i * 13 % 100,
    createdAt: new Date(Date.now() - (i + 3) * 86400000 * 1.7).toISOString(),
    lastActivity: new Date(Date.now() - i * 11 % 340 * 3600000).toISOString()
  };
});

export const growthByWeek = Array.from({ length: 12 }, (_, i) => ({
  week: `W${i + 1}`,
  added: 4200 + Math.round(Math.sin(i / 2) * 1400) + i * 180,
  churned: 900 + Math.round(Math.cos(i / 3) * 260)
}));