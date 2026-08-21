export type CampaignStatus =
'draft' |
'scheduled' |
'sending' |
'paused' |
'completed' |
'failed';

export interface CampaignMetrics {
  audience: number;
  queued: number;
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  bounced: number;
  complained: number;
  unsubscribed: number;
}

export interface CampaignVariant {
  id: string;
  label: string;
  subject: string;
  templateId: string;
  weight: number;
  sent: number;
  opened: number;
  clicked: number;
}

export interface Campaign {
  id: string;
  name: string;
  subject: string;
  preheader: string;
  fromName: string;
  fromEmail: string;
  status: CampaignStatus;
  templateId: string;
  segmentIds: string[];
  tenantId: string;
  owner: string;
  createdAt: string;
  scheduledFor: string | null;
  startedAt: string | null;
  completedAt: string | null;
  throughput: number;
  metrics: CampaignMetrics;
  abTest: CampaignVariant[] | null;
}

export interface TimePoint {
  t: string;
  sent: number;
  opened: number;
  clicked: number;
  bounced: number;
}