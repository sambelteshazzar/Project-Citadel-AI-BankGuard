
import { Transaction, ThreatEvent, ThreatLevel, ExternalIntel, APILog, Playbook, NotificationItem, EducationModule, IntelSubmission, SecureMessage, CreditCard, PartnerBank } from '../types';

export const generateId = () => Math.random().toString(36).substring(2, 11);

export const mockTransactions: Transaction[] = [
  {
    id: 'TXN-9821-X',
    user: 'Alice Freeman',
    email: 'alice.f@gmail.com',
    ip: '142.250.189.14', // Google US
    amount: 2450.00,
    timestamp: new Date().toISOString(),
    status: 'VERIFIED',
    riskScore: 12,
    aiAnalysis: ['Behavior matches historical patterns', 'Device fingerprint verified'],
    location: 'New York, US',
    merchant: 'Apple Store',
    ledgerHash: '0x3a1f8b...9c2d'
  },
  {
    id: 'TXN-3321-Z',
    user: 'Robert Chen',
    email: 'robert.chen88@temp-mail.org', // Suspicious
    ip: '45.132.89.2', // VPN
    amount: 12500.00,
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    status: 'BLOCKED',
    riskScore: 98,
    aiAnalysis: ['Unusual high value transfer', 'IP address originates from known botnet subnet', 'Velocity check failed'],
    location: 'Lagos, NG',
    merchant: 'Wire Transfer',
    ledgerHash: '0x9d2e1a...4f5b'
  },
  {
    id: 'TXN-1122-A',
    user: 'Sarah Connor',
    email: 's.connor@cyberdyne.net',
    ip: '68.12.90.11',
    amount: 45.99,
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    status: 'VERIFIED',
    riskScore: 5,
    aiAnalysis: ['Recurring subscription detected', 'Biometric auth passed'],
    location: 'Los Angeles, US',
    merchant: 'Netflix',
    ledgerHash: '0x7b4c2d...1a9e'
  },
  {
    id: 'TXN-7788-B',
    user: 'David Miller',
    email: 'david.miller@corp.com',
    ip: '185.100.22.1', // Proxy
    amount: 899.50,
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    status: 'FLAGGED',
    riskScore: 65,
    aiAnalysis: ['New device login', 'Location deviation > 500 miles', 'Spending category anomaly'],
    location: 'London, UK',
    merchant: 'Luxury Watches Ltd',
    ledgerHash: '0x2e8f1a...6c3d'
  }
];

export const mockCreditCards: CreditCard[] = [
  {
    id: 'CARD-001',
    number: '4532 •••• •••• 9921',
    holder: 'ALICE FREEMAN',
    expiry: '12/28',
    cvv: '123', // Will be dynamic
    type: 'VISA',
    status: 'ACTIVE',
    tier: 'INFINITE',
    spendingLimit: 50000,
    currentSpend: 12450.50,
    settings: {
      onlinePayments: true,
      international: true,
      contactless: true,
      geoLock: true
    }
  },
  {
    id: 'CARD-002',
    number: '5412 •••• •••• 4412',
    holder: 'ALICE FREEMAN',
    expiry: '09/26',
    cvv: '882',
    type: 'MASTERCARD',
    status: 'FROZEN',
    tier: 'BUSINESS',
    spendingLimit: 100000,
    currentSpend: 8900.00,
    settings: {
      onlinePayments: false,
      international: false,
      contactless: true,
      geoLock: false
    }
  }
];

export const mockPartnerBanks: PartnerBank[] = [
  {
    id: 'PARTNER-001',
    name: 'Royal Bank of Scotland',
    region: 'AWS-EU-WEST',
    status: 'PROTECTED',
    threatsBlocked: 14502,
    lastSync: '2 min ago',
    tier: 'ENTERPRISE'
  },
  {
    id: 'PARTNER-002',
    name: 'Bank of Tokyo-Mitsubishi',
    region: 'AWS-AP-NORTH',
    status: 'PROTECTED',
    threatsBlocked: 8900,
    lastSync: '5 min ago',
    tier: 'ENTERPRISE'
  },
  {
    id: 'PARTNER-003',
    name: 'Standard Chartered',
    region: 'AWS-AF-SOUTH',
    status: 'UNDER_ATTACK',
    threatsBlocked: 45201,
    lastSync: '10 sec ago',
    tier: 'ENTERPRISE'
  }
];

export const generateMockThreat = (): ThreatEvent => {
  const types = ['SQL Injection Probe', 'Credential Stuffing', 'XSS Attempt', 'DDoS Packet Flood', 'API Fuzzing'];
  const origins = ['192.168.1.X (Internal)', '89.201.X.X (Russia)', '45.112.X.X (China)', 'Unknown Proxy', 'AWS Instance (Compromised)'];
  
  return {
    id: generateId(),
    ip: `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.X`,
    type: types[Math.floor(Math.random() * types.length)],
    timestamp: new Date(),
    origin: origins[Math.floor(Math.random() * origins.length)],
    actionTaken: Math.random() > 0.8 ? 'ISOLATED' : 'NEUTRALIZED'
  };
};

export const generateExternalIntel = (): ExternalIntel => {
  const sources: ('CISA' | 'AlienVault' | 'DarkWeb' | 'MITRE')[] = ['CISA', 'AlienVault', 'DarkWeb', 'MITRE'];
  const severities: ('CRITICAL' | 'HIGH' | 'MEDIUM')[] = ['CRITICAL', 'HIGH', 'MEDIUM'];
  
  const scenarios = [
    { title: 'New Cobalt Strike Beacon Variant', desc: 'Identified signature matching Lazarus Group targeting SWIFT gateways.', tags: ['APT', 'SWIFT'], cve: 'CVE-2024-9120' },
    { title: 'OpenSSL Buffer Overflow', desc: 'Critical vulnerability in SSL handling for payment processors.', tags: ['Zero-Day', 'Infrastructure'], cve: 'CVE-2024-1102' },
    { title: 'Credit Card Dump "RedLeaf"', desc: 'Dark web chatter indicates imminent release of 50k premium cards.', tags: ['Fraud', 'DarkWeb'], cve: undefined },
    { title: 'Ransomware Group "Void"', desc: 'Active scanning of unpatched VPN concentrators in banking sector.', tags: ['Ransomware', 'Network'], cve: undefined },
    { title: 'Android Banking Trojan', desc: 'New malware strain bypassing SMS 2FA detected in APAC region.', tags: ['Mobile', 'Malware'], cve: 'CVE-2024-8821' },
  ];

  const scenario = scenarios[Math.floor(Math.random() * scenarios.length)];

  return {
    id: generateId(),
    source: sources[Math.floor(Math.random() * sources.length)],
    severity: severities[Math.floor(Math.random() * severities.length)],
    title: scenario.title,
    description: scenario.desc,
    timestamp: new Date().toISOString(),
    cveId: scenario.cve, 
    tags: scenario.tags
  };
};

export const generateAPILog = (): APILog => {
  const methods: ('GET' | 'POST' | 'PUT' | 'DELETE')[] = ['GET', 'POST', 'POST', 'PUT'];
  const endpoints = ['/v1/accounts/verify', '/v1/transactions/authorize', '/v2/swift/message', '/oauth/token', '/v1/user/profile'];
  const sources = ['Partner-Bank-A', 'Mobile-App-Client', 'ATM-Gateway-04', 'Unknown-Bot-Net'];
  
  const isAttack = Math.random() > 0.85;
  const method = methods[Math.floor(Math.random() * methods.length)];
  const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
  
  const wafRules = ['OWASP-SQLi-942', 'OWASP-XSS-900', 'RateLimit-Global', 'Bad-UserAgent-Bot', 'Geo-Block-Policy'];

  return {
    id: generateId(),
    timestamp: new Date(),
    method: method,
    endpoint: endpoint,
    status: isAttack ? (Math.random() > 0.5 ? 403 : 429) : 200,
    latency: Math.floor(Math.random() * 150 + 20) + 'ms',
    source: isAttack ? 'Unknown-Bot-Net' : sources[Math.floor(Math.random() * (sources.length - 1))],
    flagged: isAttack,
    encryption: isAttack ? 'Unencrypted' : 'mTLS',
    wafRule: isAttack ? wafRules[Math.floor(Math.random() * wafRules.length)] : undefined
  };
};

export const mockPlaybooks: Playbook[] = [
  {
    id: 'PB-ALPHA',
    name: 'Ransomware Containment Protocol',
    trigger: 'Malware Signature Detected OR High File Entropy',
    status: 'ACTIVE',
    lastRun: '10 min ago',
    successRate: 100,
    steps: [
      { id: 1, action: 'Isolate Infected Endpoint (VLAN Separation)', type: 'AUTOMATED' },
      { id: 2, action: 'Snapshot Critical Databases (AWS RDS)', type: 'AUTOMATED' },
      { id: 3, action: 'Revoke User Session Tokens', type: 'AUTOMATED' },
      { id: 4, action: 'Notify SOC Team & CISO', type: 'NOTIFICATION' }
    ]
  },
  {
    id: 'PB-BETA',
    name: 'VIP Account Takeover Defense',
    trigger: 'Impossible Travel Login (High Net Worth Users)',
    status: 'ACTIVE',
    lastRun: '2 hours ago',
    successRate: 98,
    steps: [
      { id: 1, action: 'Block Login Attempt', type: 'AUTOMATED' },
      { id: 2, action: 'Trigger Step-Up Biometric Auth', type: 'AUTOMATED' },
      { id: 3, action: 'Freeze Outbound Transfers (Temporary)', type: 'AUTOMATED' },
      { id: 4, action: 'Voice Verification Call', type: 'HUMAN_REVIEW' }
    ]
  },
  {
    id: 'PB-GAMMA',
    name: 'DDoS Mitigation (Volumetric)',
    trigger: 'Traffic Spike > 500% Baseline',
    status: 'ACTIVE',
    lastRun: '1 day ago',
    successRate: 100,
    steps: [
      { id: 1, action: 'Activate Cloudflare Under Attack Mode', type: 'AUTOMATED' },
      { id: 2, action: 'Scale AWS Auto-Scaling Group (+10 Nodes)', type: 'AUTOMATED' },
      { id: 3, action: 'Rate Limit Non-Essential APIs', type: 'AUTOMATED' }
    ]
  }
];

export const educationModules: EducationModule[] = [
  {
    id: 1,
    title: 'Phishing Defense 101',
    description: 'Learn to identify sophisticated email spoofing techniques used against banking employees.',
    completed: true,
    badge: 'Shield Initiate',
    xp: 500,
    category: 'PHISHING',
    duration: '15 min'
  },
  {
    id: 2,
    title: 'Zero Trust Principles',
    description: 'Understanding why "Never Trust, Always Verify" is the new standard for internal access.',
    completed: false,
    badge: 'Architect',
    xp: 750,
    category: 'NETWORK',
    duration: '25 min'
  },
  {
    id: 3,
    title: 'Social Engineering',
    description: 'How attackers manipulate human psychology to bypass technical controls.',
    completed: false,
    badge: 'Psych Guard',
    xp: 600,
    category: 'SOCIAL_ENG',
    duration: '20 min'
  },
  {
    id: 4,
    title: 'PCI-DSS Compliance',
    description: 'Essential handling of credit card data and secure transmission protocols.',
    completed: false,
    badge: 'Compliance Officer',
    xp: 1000,
    category: 'COMPLIANCE',
    duration: '45 min'
  }
];

export const mockNotifications: NotificationItem[] = [
  { id: '1', title: 'High Severity Threat', message: 'Ransomware signature detected in subnet 10.0.4.x', time: '2m ago', type: 'ALERT', read: false },
  { id: '2', title: 'System Update', message: 'Citadel Core successfully patched to v2.4.1', time: '1h ago', type: 'SUCCESS', read: false },
  { id: '3', title: 'New Device', message: 'Admin Officer accessed via new IP (London)', time: '3h ago', type: 'INFO', read: true },
  { id: '4', title: 'Backup Complete', message: 'Daily ledger snapshot saved to AWS S3 Glacier', time: '5h ago', type: 'SUCCESS', read: true },
];

export const mockIntelSubmissions: IntelSubmission[] = [
  {
    id: 'INT-001',
    submittedBy: 'Deutsche Bank (Node DE-9)',
    type: 'Malicious IP',
    value: '185.202.x.x',
    confidenceScore: 98,
    verifications: 14,
    timestamp: '10 min ago',
    status: 'VERIFIED'
  },
  {
    id: 'INT-002',
    submittedBy: 'Chase JP (Node US-4)',
    type: 'Phishing Domain',
    value: 'secure-login-wellsfargo-verify.com',
    confidenceScore: 95,
    verifications: 8,
    timestamp: '1 hour ago',
    status: 'VERIFIED'
  },
  {
    id: 'INT-003',
    submittedBy: 'Barclays (Node UK-1)',
    type: 'File Hash (MD5)',
    value: '44d88612fea8a8f36de82e1278abb02f',
    confidenceScore: 45,
    verifications: 1,
    timestamp: '2 hours ago',
    status: 'PENDING'
  }
];

export const mockSecureMessages: SecureMessage[] = [
  {
    id: 'MSG-001',
    sender: 'Bank of Tokyo (SecOps)',
    recipient: 'You',
    content: 'Detected authorized wire transfer (ID #9921) to your accounts. Flagged as suspicious. Please confirm receipt.',
    timestamp: '15 min ago',
    encrypted: true,
    priority: 'URGENT'
  },
  {
    id: 'MSG-002',
    sender: 'Citadel Central',
    recipient: 'You',
    content: 'Global policy update: TLS 1.2 deprecated. Please rotate keys by EOD.',
    timestamp: '1 day ago',
    encrypted: true,
    priority: 'NORMAL'
  }
];
