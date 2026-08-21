export interface TemplateBlock {
  id: string;
  type: 'heading' | 'text' | 'button' | 'image' | 'divider';
  content: string;
  href?: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  category: 'Announcement' | 'Newsletter' | 'Lifecycle' | 'Transactional';
  subject: string;
  preheader: string;
  version: number;
  updatedAt: string;
  updatedBy: string;
  usedByCampaigns: number;
  mergeTags: string[];
  blocks: TemplateBlock[];
}