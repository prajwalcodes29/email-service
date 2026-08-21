export type ContactStatus = 'subscribed' | 'unsubscribed' | 'bounced' | 'complained';

export interface Contact {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  company: string;
  country: string;
  status: ContactStatus;
  listIds: string[];
  engagementScore: number;
  createdAt: string;
  lastActivity: string;
}

export interface AudienceList {
  id: string;
  name: string;
  description: string;
  count: number;
  type: 'list' | 'segment';
  rule?: string;
  updatedAt: string;
}

export interface ImportRow {
  email: string;
  firstName: string;
  lastName: string;
  company: string;
  valid: boolean;
  reason?: string;
}