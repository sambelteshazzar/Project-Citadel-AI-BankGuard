import { 
  Transaction, 
  ThreatEvent, 
  ExternalIntel, 
  NotificationItem, 
  IntelSubmission,
  SecureMessage,
  CreditCard,
  PartnerBank,
  User
} from '../types';
import { 
  mockTransactions, 
  generateMockThreat, 
  generateExternalIntel, 
  mockNotifications,
  mockIntelSubmissions,
  mockSecureMessages,
  mockCreditCards,
  generateId,
  mockPartnerBanks
} from './mockData';
import { config } from '../config';
import { ShieldCheck, Zap, AlertTriangle, Lock } from 'lucide-react';

const LATENCY_MS = 600;

export class CitadelBackend {
  // --- STATE ---
  private useMockData: boolean = config.USE_MOCK_DATA;
  private isConnected: boolean = false;
  
  // --- IN-MEMORY STATE ---
  private transactions: Transaction[] = [...mockTransactions];
  private notifications: NotificationItem[] = [...mockNotifications];
  private threats: ThreatEvent[] = [];
  private activeThreatInterval: ReturnType<typeof setInterval> | null = null;
  private threatSubscribers: ((threats: ThreatEvent[]) => void)[] = [];
  private notificationSubscribers: ((notifications: NotificationItem[]) => void)[] = [];
  private intelSubmissions: IntelSubmission[] = [...mockIntelSubmissions];
  private messages: SecureMessage[] = [...mockSecureMessages];
  private creditCards: CreditCard[] = [...mockCreditCards];
  private partnerBanks: PartnerBank[] = [...mockPartnerBanks];

  constructor() {
    this.threats = Array.from({ length: 5 }).map(generateMockThreat);
    this.startThreatSimulation();
    this.checkHealth();
  }

  // --- CONNECTION ---
  public async checkHealth(): Promise<boolean> {
    if (config.USE_MOCK_DATA) return false;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`${config.API_BASE_URL}/health`, { signal: controller.signal });
      clearTimeout(timeoutId);
      this.isConnected = res.ok;
      return res.ok;
    } catch (e) {
      this.isConnected = false;
      return false;
    }
  }

  public isOnline(): boolean {
    return this.isConnected && !this.useMockData;
  }

  public setMockMode(enabled: boolean) {
    this.useMockData = enabled;
    if (!enabled) this.checkHealth();
  }

  public getMockMode(): boolean {
    return this.useMockData;
  }

  private delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private async fetch<T>(endpoint: string, options?: RequestInit, fallbackData?: T): Promise<T> {
    if (this.useMockData) {
      await this.delay(LATENCY_MS);
      return fallbackData as T;
    }

    try {
      const token = localStorage.getItem('citadel_token');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${config.API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        signal: controller.signal,
        ...options
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) throw new Error(`API Error: ${response.statusText}`);
      
      this.isConnected = true; 
      return await response.json();

    } catch (error) {
      if (this.isConnected) console.warn(`[Citadel] Connection Lost (${endpoint}). Reverting to Hybrid Fallback.`);
      this.isConnected = false;
      
      if (fallbackData !== undefined) return fallbackData;
      throw error;
    }
  }

  // --- AUTHENTICATION ---
  public async login(id: string): Promise<{ success: boolean, user?: User, token?: string }> {
    if (this.useMockData) {
        await this.delay(1000);
        const mockUser: User = {
            id,
            name: id === 'ADM-8821-X' ? 'Alice Freeman' : 'Guest Officer',
            role: 'ADMIN'
        };
        return { success: true, user: mockUser, token: 'mock_token' };
    }

    try {
        const res = await fetch(`${config.API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        if (!res.ok) throw new Error('Login failed');
        return await res.json();
    } catch (e) {
        return { success: false };
    }
  }

  public async register(user: User): Promise<{ success: boolean, token?: string }> {
    if (this.useMockData) {
        await this.delay(2000);
        return { success: true, token: 'mock_new_user_token' };
    }

    try {
        const res = await fetch(`${config.API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user)
        });
        if (!res.ok) throw new Error('Registration failed');
        return await res.json();
    } catch (e) {
        return { success: false };
    }
  }

  // --- CHAOS & ALERTS ---
  public async triggerScenario(scenario: 'DDOS' | 'RANSOMWARE' | 'INSIDER'): Promise<void> {
    // 1. Trigger on Server (or Mock)
    if (!this.useMockData) {
      await this.fetch('/simulation/trigger', { 
        method: 'POST', 
        body: JSON.stringify({ scenario }) 
      }, {});
      
      // 2. CRITICAL: Re-fetch Notifications immediately to update UI
      const updatedNotifications = await this.fetch('/notifications', {}, []);
      this.notifications = updatedNotifications;
      this.notifyNotificationSubscribers();
    } else {
      // Local Mock Logic
      if (scenario === 'DDOS') {
        const burst = Array.from({ length: 25 }).map(() => ({
          ...generateMockThreat(),
          type: 'DDoS Packet Flood (Volumetric)',
          actionTaken: 'MONITORING' as const
        }));
        this.threats = [...burst, ...this.threats];
        this.notifyThreatSubscribers();
      } 
      else if (scenario === 'RANSOMWARE') {
        const ransomware: ThreatEvent = {
          id: generateId(),
          ip: '10.0.5.22 (Internal)',
          type: 'Ransomware Encryption Routine',
          timestamp: new Date(),
          origin: 'Internal Server',
          actionTaken: 'MONITORING'
        };
        this.threats = [ransomware, ...this.threats];
        this.notifyThreatSubscribers();
      }
      
      // Add Mock Notification
      const notif: NotificationItem = {
          id: Date.now().toString(),
          title: `SIMULATION: ${scenario}`,
          message: 'Scenario injection active. Monitoring system response.',
          time: 'Just now',
          type: 'ALERT',
          read: false
      };
      this.notifications = [notif, ...this.notifications];
      this.notifyNotificationSubscribers();
    }
  }

  async getDashboardStats(): Promise<any> {
    const fallback = {
      cards: [
        { label: "Threats Neutralized", value: "24,592", sub: "+12% vs last 24h", icon: ShieldCheck, color: "bg-citadel-500" },
        { label: "Active Monitoring", value: "1.2M", sub: "Sessions / Real-time", icon: Zap, color: "bg-blue-500" },
        { label: "Risk Score", value: "Low", sub: "Global Threat Level: 2/5", icon: AlertTriangle, color: "bg-citadel-accent" },
        { label: "Zero Trust Status", value: "Active", sub: "Policy Enforcement: 100%", icon: Lock, color: "bg-emerald-500" }
      ],
      riskDistribution: [
        { name: 'Phishing', value: 400 },
        { name: 'Malware', value: 300 },
        { name: 'DDoS', value: 300 },
        { name: 'SQL Inj', value: 200 },
      ]
    };
    return this.fetch('/dashboard/stats', {}, fallback);
  }

  async executeRapidResponse(action: string): Promise<void> {
    await this.fetch('/dashboard/action', { method: 'POST', body: JSON.stringify({ action }) }, {});
    
    // Refresh notifications after action
    if (!this.useMockData) {
        const updated = await this.fetch('/notifications', {}, []);
        this.notifications = updated;
    } else {
        const notification: NotificationItem = {
          id: Date.now().toString(),
          title: 'Action Executed Successfully',
          message: `Rapid Response Protocol '${action}' has been completed by Admin.`,
          time: 'Just now',
          type: 'SUCCESS',
          read: false
        };
        this.notifications = [notification, ...this.notifications];
    }
    this.notifyNotificationSubscribers();
  }

  async getTransactions(): Promise<Transaction[]> {
    return this.fetch('/transactions', {}, [...this.transactions]);
  }

  async getCreditCards(): Promise<CreditCard[]> {
    return this.fetch('/cards', {}, [...this.creditCards]);
  }

  async toggleCardFreeze(id: string): Promise<void> {
    this.creditCards = this.creditCards.map(c => 
      c.id === id ? { ...c, status: c.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE' } : c
    );
    await this.fetch(`/cards/${id}/freeze`, { method: 'POST' }, {});
  }

  private startThreatSimulation() {
    if (this.activeThreatInterval) return;
    this.activeThreatInterval = setInterval(() => {
      const isBurst = Math.random() > 0.95;
      const count = isBurst ? Math.floor(Math.random() * 4) + 2 : 1;
      const newThreats: ThreatEvent[] = [];
      for (let i = 0; i < count; i++) {
        newThreats.push(generateMockThreat());
      }
      this.threats = [...newThreats, ...this.threats].slice(0, 50); 
      this.notifyThreatSubscribers();
    }, 5000);
  }

  public subscribeToThreats(callback: (threats: ThreatEvent[]) => void): () => void {
    this.threatSubscribers.push(callback);
    callback(this.threats);
    return () => {
      this.threatSubscribers = this.threatSubscribers.filter(cb => cb !== callback);
    };
  }

  private notifyThreatSubscribers() {
    this.threatSubscribers.forEach(cb => cb(this.threats));
  }

  public async getNotifications(): Promise<NotificationItem[]> {
    return this.fetch('/notifications', {}, [...this.notifications]);
  }

  public async markNotificationRead(id: string): Promise<void> {
    this.notifications = this.notifications.map(n => n.id === id ? { ...n, read: true } : n);
    await this.fetch(`/notifications/${id}/read`, { method: 'POST' }, {});
  }

  public subscribeToNotifications(callback: (notifications: NotificationItem[]) => void): () => void {
    this.notificationSubscribers.push(callback);
    callback(this.notifications);
    return () => {
      this.notificationSubscribers = this.notificationSubscribers.filter(cb => cb !== callback);
    };
  }

  private notifyNotificationSubscribers() {
    this.notificationSubscribers.forEach(cb => cb(this.notifications));
  }

  public async getExternalIntel(): Promise<ExternalIntel[]> {
    return this.fetch('/intel/external', {}, Array.from({ length: 5 }).map(generateExternalIntel));
  }

  public async getPartnerBanks(): Promise<PartnerBank[]> {
    return this.fetch('/partners', {}, [...this.partnerBanks]);
  }
  
  public async connectPartner(partner: PartnerBank): Promise<void> {
    this.partnerBanks = [...this.partnerBanks, partner];
    await this.fetch('/partners', { method: 'POST', body: JSON.stringify(partner) }, {});
  }

  public async getIntelSubmissions(): Promise<IntelSubmission[]> {
    return this.fetch('/intel/submissions', {}, [...this.intelSubmissions]);
  }

  public async verifyIntel(id: string): Promise<void> {
    this.intelSubmissions = this.intelSubmissions.map(i => i.id === id ? { ...i, status: 'VERIFIED', verifications: i.verifications + 1 } : i);
    await this.fetch(`/intel/submissions/${id}/verify`, { method: 'POST' }, {});
  }

  public async getSecureMessages(): Promise<SecureMessage[]> {
     return this.fetch('/messages', {}, [...this.messages]);
  }

  public async sendMessage(content: string, recipient: string): Promise<void> {
    const msg: SecureMessage = {
       id: generateId(),
       sender: 'You',
       recipient,
       content,
       timestamp: 'Just now',
       encrypted: true,
       priority: 'NORMAL'
    };
    this.messages = [msg, ...this.messages];
    await this.fetch('/messages', { method: 'POST', body: JSON.stringify({ content, recipient }) }, {});
  }
}

export const CitadelAPI = new CitadelBackend();