export type ServiceHealth = 'healthy' | 'degraded' | 'down';

export interface MicroService {
  id: string;
  name: string;
  description: string;
  health: ServiceHealth;
  instances: number;
  p99: number;
  errorRate: number;
  rps: number;
}

export interface KafkaTopic {
  name: string;
  partitions: number;
  consumerGroup: string;
  lag: number;
  throughput: number;
}

export interface DeadLetterItem {
  id: string;
  campaign: string;
  recipient: string;
  provider: string;
  reason: string;
  attempts: number;
  failedAt: string;
}

export interface Provider {
  id: string;
  name: string;
  weight: number;
  rateLimit: number;
  used: number;
  status: 'healthy' | 'throttled' | 'circuit-open';
  bounceRate: number;
}

export type UserRole = 'Admin' | 'Marketer' | 'Analyst';

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tenant: string;
  lastActive: string;
  status: 'active' | 'invited' | 'suspended';
}

export interface ApiKey {
  id: string;
  label: string;
  prefix: string;
  scopes: string[];
  createdAt: string;
  lastUsed: string | null;
  requestsToday: number;
}

export interface Webhook {
  id: string;
  url: string;
  events: string[];
  status: 'active' | 'failing' | 'paused';
  successRate: number;
}