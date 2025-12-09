
/**
 * 🚀 CITADEL SECURITY CORE - PRODUCTION SERVER
 * 
 * This server handles BOTH the API endpoints and serving the React Frontend.
 * It is the single entry point for deployment (e.g. Render, Heroku, AWS).
 */

import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// Environment Setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = parseInt(process.env.PORT || '3000', 10);

// Middleware
app.use(cors());
app.use(express.json());

// --- SERVE FRONTEND (Production Build) ---
// This allows the Node server to host the React app
app.use(express.static(path.join(__dirname, 'dist')));

// --- IN-MEMORY DATABASE ---
const db = {
  transactions: [
    { id: 'TXN-REAL-001', user: 'Alice Freeman', amount: 2450.00, timestamp: new Date().toISOString(), status: 'VERIFIED', riskScore: 12, aiAnalysis: ['Pattern match confirmed', 'Location verified'], location: 'New York, US', merchant: 'Apple Store' },
    { id: 'TXN-REAL-002', user: 'Robert Chen', amount: 12500.00, timestamp: new Date(Date.now() - 300000).toISOString(), status: 'BLOCKED', riskScore: 98, aiAnalysis: ['High velocity', 'Known botnet IP'], location: 'Lagos, NG', merchant: 'Wire Transfer' },
  ],
  threats: [],
  cards: [
    { id: 'CARD-001', number: '4532 •••• •••• 9921', holder: 'ALICE FREEMAN', expiry: '12/28', cvv: '123', type: 'VISA', status: 'ACTIVE', tier: 'INFINITE', spendingLimit: 50000, currentSpend: 12450.50, settings: { onlinePayments: true, international: true, contactless: true, geoLock: true } }
  ],
  notifications: [
    { id: '1', title: 'System Online', message: 'Citadel Core connected to Node.js Engine.', time: 'Just now', type: 'SUCCESS', read: false }
  ],
  partnerBanks: [
    { id: 'PARTNER-001', name: 'Royal Bank of Scotland', region: 'AWS-EU-WEST', status: 'PROTECTED', threatsBlocked: 14502, lastSync: '2 min ago', tier: 'ENTERPRISE' },
    { id: 'PARTNER-002', name: 'Bank of Tokyo-Mitsubishi', region: 'AWS-AP-NORTH', status: 'PROTECTED', threatsBlocked: 8900, lastSync: '5 min ago', tier: 'ENTERPRISE' },
    { id: 'PARTNER-003', name: 'Standard Chartered', region: 'AWS-AF-SOUTH', status: 'UNDER_ATTACK', threatsBlocked: 45201, lastSync: '10 sec ago', tier: 'ENTERPRISE' }
  ],
  intelSubmissions: [
    { id: 'INT-001', submittedBy: 'Deutsche Bank (Node DE-9)', type: 'Malicious IP', value: '185.202.x.x', confidenceScore: 98, verifications: 14, timestamp: '10 min ago', status: 'VERIFIED' }
  ],
  secureMessages: [
    { id: 'MSG-001', sender: 'Bank of Tokyo (SecOps)', recipient: 'You', content: 'Detected authorized wire transfer (ID #9921). Flagged as suspicious.', timestamp: '15 min ago', encrypted: true, priority: 'URGENT' }
  ]
};

// --- API ROUTES ---

// Health Check
app.get('/api/v1/health', (req, res) => {
  // console.log('[GET] /health - Client Heartbeat'); // Silenced for cleaner terminal
  res.json({ status: 'ONLINE', version: '2.5.0' });
});

// Dashboard
app.get('/api/v1/dashboard/stats', (req, res) => {
  res.json({
    cards: [
      { label: "Threats Neutralized", value: "24,592", sub: "+12% vs last 24h", icon: "ShieldCheck", color: "bg-citadel-500" },
      { label: "Active Monitoring", value: "Live Engine", sub: "Node.js v20", icon: "Zap", color: "bg-blue-500" },
      { label: "Risk Score", value: "Low", sub: "Global Threat Level: 2/5", icon: "AlertTriangle", color: "bg-citadel-accent" },
      { label: "Zero Trust Status", value: "Active", sub: "Policy Enforcement: 100%", icon: "Lock", color: "bg-emerald-500" }
    ],
    riskDistribution: [
      { name: 'Phishing', value: 400 },
      { name: 'Malware', value: 300 },
      { name: 'DDoS', value: 300 },
      { name: 'SQL Inj', value: 200 },
    ]
  });
});

app.post('/api/v1/dashboard/action', (req, res) => {
  const { action } = req.body;
  console.log(`[ACTION] Executing Rapid Response: ${action}`);
  
  if (action === 'System Lockdown') {
     const notif = { id: Date.now().toString(), title: 'SYSTEM LOCKDOWN', message: 'All gateways suspended by admin.', time: 'Just now', type: 'ALERT', read: false };
     db.notifications = [notif, ...db.notifications].slice(0, 50);
  }
  
  setTimeout(() => res.json({ success: true, message: `${action} executed.` }), 1000);
});

// Transactions
app.get('/api/v1/transactions', (req, res) => {
  res.json(db.transactions);
});

app.post('/api/v1/transactions/:id/verify', (req, res) => {
  const { id } = req.params;
  const tx = db.transactions.find(t => t.id === id);
  if (tx) {
    tx.status = 'VERIFIED';
    tx.riskScore = Math.max(0, tx.riskScore - 20);
    res.json(tx);
  } else {
    res.status(404).json({ error: 'Transaction not found' });
  }
});

// Cards
app.get('/api/v1/cards', (req, res) => {
  res.json(db.cards);
});

app.post('/api/v1/cards/:id/freeze', (req, res) => {
  const { id } = req.params;
  const card = db.cards.find(c => c.id === id);
  if (card) {
    card.status = card.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE';
    res.json({ success: true, status: card.status });
  } else {
    res.status(404).json({ error: 'Card not found' });
  }
});

// Notifications
app.get('/api/v1/notifications', (req, res) => {
  res.json(db.notifications);
});

app.post('/api/v1/notifications/:id/read', (req, res) => {
  const { id } = req.params;
  const n = db.notifications.find(n => n.id === id);
  if (n) n.read = true;
  res.json({ success: true });
});

// Partner Banks
app.get('/api/v1/partners', (req, res) => {
  res.json(db.partnerBanks);
});

app.post('/api/v1/partners', (req, res) => {
  const partner = req.body;
  console.log(`[PARTNER] Connecting New Institution: ${partner.name}`);
  if (partner) {
    db.partnerBanks = [...db.partnerBanks, partner].slice(0, 50); // Memory safe
    res.json({ success: true });
  } else {
    res.status(400).json({ error: 'Invalid data' });
  }
});

// Intel
app.get('/api/v1/intel/submissions', (req, res) => {
  res.json(db.intelSubmissions);
});

app.get('/api/v1/intel/external', (req, res) => {
  res.json([
    { id: 'EXT-1', source: 'CISA', severity: 'CRITICAL', title: 'Live Backend Feed', description: 'Real-time intelligence from Node.js server.', timestamp: new Date().toISOString(), tags: ['Server', 'Live'] }
  ]);
});

app.post('/api/v1/intel/submissions/:id/verify', (req, res) => {
  const { id } = req.params;
  console.log(`[INTEL] Verifying Threat Signature: ${id}`);
  const item = db.intelSubmissions.find(i => i.id === id);
  if (item) {
    item.status = 'VERIFIED';
    item.verifications++;
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Intel not found' });
  }
});

// Secure Messages
app.get('/api/v1/messages', (req, res) => {
  res.json(db.secureMessages);
});

app.post('/api/v1/messages', (req, res) => {
  const { content, recipient } = req.body;
  const msg = {
    id: Date.now().toString(),
    sender: 'You',
    recipient,
    content,
    timestamp: 'Just now',
    encrypted: true,
    priority: 'NORMAL'
  };
  db.secureMessages = [msg, ...db.secureMessages].slice(0, 50);
  res.json({ success: true });
});

// Simulation Trigger (Chaos Engineering)
app.post('/api/v1/simulation/trigger', (req, res) => {
  const { scenario } = req.body;
  console.log(`[CHAOS] Injecting Scenario: ${scenario}`);
  
  const newNotification = {
    id: Date.now().toString(),
    time: 'Just now',
    type: 'ALERT',
    read: false
  };

  if (scenario === 'RANSOMWARE') {
    newNotification.title = 'RANSOMWARE DETECTED';
    newNotification.message = 'Encrypted files detected on Subnet-4. Immediate action required.';
  } else if (scenario === 'DDOS') {
    newNotification.title = 'VOLUMETRIC ATTACK';
    newNotification.message = 'Traffic spike detected. 5M req/sec. WAF active.';
  } else if (scenario === 'INSIDER') {
    newNotification.title = 'INSIDER THREAT ALERT';
    newNotification.message = 'Unauthorized admin privilege escalation detected on Node-9.';
  }

  if (newNotification.title) {
    db.notifications = [newNotification, ...db.notifications].slice(0, 50);
  }

  res.json({ success: true, message: `Scenario ${scenario} initiated.` });
});

// --- CATCH-ALL ROUTE (For React Router) ---
// This ensures that any route not handled by the API returns the React app
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
     res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  }
});

// Start Server
app.listen(port, () => {
  console.log(`\n🚀 CITADEL SECURITY CORE v2.5.0 - PRODUCTION MODE`);
  console.log(`   Running on http://localhost:${port}`);
  console.log(`   Serving Frontend from /dist\n`);
});
