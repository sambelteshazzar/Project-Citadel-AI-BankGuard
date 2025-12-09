

export type ThreatLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Transaction {
  id: string;
  user: string;
  email?: string; // New
  ip?: string;    // New
  amount: number;
  timestamp: string;
  status: 'VERIFIED' | 'FLAGGED' | 'BLOCKED';
  riskScore: number; // 0-100
  aiAnalysis: string[];
  location: string;
  merchant: string;
  ledgerHash?: string;
  enrichment?: {  // New: Data from Fraud/Geo APIs
    isp?: string;
    isProxy?: boolean;
    isTor?: boolean;
    geoCoordinates?: { lat: number; lng: number };
    emailReputation?: 'TRUSTED' | 'SUSPICIOUS' | 'DISPOSABLE';
    deviceId?: string;
  };
}

export interface CreditCard {
  id: string;
  number: string; // Masked
  holder: string;
  expiry: string;
  cvv: string; // Dynamic
  type: 'VISA' | 'MASTERCARD' | 'AMEX';
  status: 'ACTIVE' | 'FROZEN' | 'COMPROMISED';
  tier: 'PLATINUM' | 'INFINITE' | 'BUSINESS';
  spendingLimit: number;
  currentSpend: number;
  settings: {
    onlinePayments: boolean;
    international: boolean;
    contactless: boolean;
    geoLock: boolean; // Only allow tx where device is located
  };
}

export interface ThreatEvent {
  id: string;
  ip: string;
  type: string; // e.g., 'SQL Injection', 'DDoS', 'Phishing'
  timestamp: Date;
  origin: string;
  actionTaken: 'NEUTRALIZED' | 'MONITORING' | 'ISOLATED';
}

export interface ExternalIntel {
  id: string;
  source: 'CISA' | 'AlienVault' | 'DarkWeb' | 'MITRE';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  title: string;
  description: string;
  timestamp: string;
  cveId?: string;
  tags: string[];
}

export interface APILog {
  id: string;
  timestamp: Date;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  status: number;
  latency: string;
  source: string;
  flagged: boolean;
  encryption: 'TLS 1.3' | 'Unencrypted' | 'mTLS';
  wafRule?: string; // e.g., 'OWASP-SQLi-942'
}

export interface SecurityMetric {
  label: string;
  value: string | number;
  trend: 'up' | 'down' | 'neutral';
  trendValue: string;
  icon: 'shield' | 'activity' | 'users' | 'alert';
}

export interface Playbook {
  id: string;
  name: string;
  trigger: string;
  status: 'ACTIVE' | 'DRAFT' | 'PAUSED';
  lastRun: string;
  successRate: number;
  steps: {
    id: number;
    action: string;
    type: 'AUTOMATED' | 'HUMAN_REVIEW' | 'NOTIFICATION';
  }[];
}

export interface EducationModule {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  badge: string;
  xp: number;
  category: 'PHISHING' | 'NETWORK' | 'COMPLIANCE' | 'SOCIAL_ENG';
  duration: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'ALERT' | 'INFO' | 'SUCCESS';
  read: boolean;
}

export interface IntelSubmission {
  id: string;
  submittedBy: string; // Institution Name (Anonymized)
  type: string;
  value: string; // IP, Hash, etc.
  confidenceScore: number;
  verifications: number;
  timestamp: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
}

export interface SecureMessage {
  id: string;
  sender: string;
  recipient: string;
  content: string;
  timestamp: string;
  encrypted: boolean;
  priority: 'NORMAL' | 'URGENT';
}

export interface PartnerBank {
  id: string;
  name: string;
  region: string;
  status: 'PROTECTED' | 'UNDER_ATTACK' | 'SYNCING';
  threatsBlocked: number;
  lastSync: string;
  tier: 'ENTERPRISE' | 'STANDARD';
}

export interface User {
  id: string;
  name: string;
  role: string;
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  THREAT_MONITOR = 'THREAT_MONITOR',
  TRANSACTIONS = 'TRANSACTIONS',
  CARD_SENTINEL = 'CARD_SENTINEL',
  API_GATEWAY = 'API_GATEWAY',
  EDUCATION = 'EDUCATION',
  INTEGRATIONS = 'INTEGRATIONS',
  SETTINGS = 'SETTINGS',
  SOAR = 'SOAR'
}