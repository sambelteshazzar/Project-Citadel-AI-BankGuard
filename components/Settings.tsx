
import React, { useState, useEffect, useRef } from 'react';
import { Shield, Database, Lock, Key, Server, FileCheck, RefreshCw, AlertTriangle, Save, Code, Zap, Globe, Share2, Skull, Activity, AlertOctagon, Copy, Check } from 'lucide-react';
import { CitadelAPI } from '../services/api';

export const Settings: React.FC = () => {
  const [dataMode, setDataMode] = useState<'HYBRID' | 'ON_PREM'>('HYBRID');
  const [retention, setRetention] = useState('30');
  const [encryptionStatus, setEncryptionStatus] = useState<'ACTIVE' | 'ROTATING'>('ACTIVE');
  const [isMockData, setIsMockData] = useState(CitadelAPI.getMockMode());
  const [apiKey, setApiKey] = useState('ctdl_live_8f921a9c82...');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const rotationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (rotationTimerRef.current) clearTimeout(rotationTimerRef.current);
    };
  }, []);

  // Protocol State
  const [protocols, setProtocols] = useState({
    iso20022: true,
    swift: true,
    openBanking: true,
    fednow: false
  });

  const handleKeyRotation = () => {
    setEncryptionStatus('ROTATING');
    // Simulate async rotation process
    rotationTimerRef.current = setTimeout(() => {
      setEncryptionStatus('ACTIVE');
    }, 2500);
  };

  const handleSaveConfig = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      alert("System Configuration Saved Successfully to Secure Ledger.");
    }, 1500);
  };

  const handleCopyKey = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const generateNewKey = () => {
    setApiKey(`ctdl_live_${Math.random().toString(36).substring(2, 18)}`);
  };

  const toggleEnvironment = () => {
    const newState = !isMockData;
    setIsMockData(newState);
    CitadelAPI.setMockMode(newState);
  };

  const toggleProtocol = (key: keyof typeof protocols) => {
    setProtocols(prev => ({...prev, [key]: !prev[key]}));
  };

  const triggerChaos = (type: 'DDOS' | 'RANSOMWARE' | 'INSIDER') => {
    CitadelAPI.triggerScenario(type);
    alert(`Chaos Scenario Injected: ${type}`);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-citadel-700 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <SettingsIcon />
            System Configuration
          </h2>
          <p className="text-slate-400 mt-1">Configure Data Sovereignty, Encryption Keys, and Global Interoperability.</p>
        </div>
        <button 
          onClick={handleSaveConfig}
          disabled={saving}
          className="px-6 py-2 bg-citadel-500 hover:bg-citadel-400 text-citadel-900 font-bold rounded-lg flex items-center gap-2 shadow-lg shadow-citadel-500/20 transition-all disabled:opacity-70 disabled:cursor-wait"
        >
          {saving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>

      {/* 0. Developer / Chaos Engineering */}
      <section className="bg-citadel-900 border border-citadel-500/50 rounded-xl overflow-hidden shadow-lg shadow-citadel-500/10">
        <div className="p-4 bg-gradient-to-r from-citadel-900 to-citadel-800 border-b border-citadel-700 flex justify-between items-center">
          <h3 className="font-bold text-citadel-400 flex items-center gap-2">
            <Code className="text-citadel-500" size={20} />
            Developer & Chaos Engineering
          </h3>
          <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded font-mono">
            Demo Mode Controls
          </span>
        </div>
        
        <div className="p-6 space-y-6">
           <div className="flex items-center justify-between">
             <div>
                <h4 className="font-bold text-white">Data Source Mode</h4>
                <p className="text-sm text-slate-400 max-w-lg">
                  Switch between simulated prototype data (Mock) and live backend connections.
                </p>
             </div>
             <button 
               onClick={toggleEnvironment}
               className={`flex items-center gap-3 px-4 py-2 rounded-lg border transition-all ${
                 isMockData 
                   ? 'bg-purple-500/10 border-purple-500 text-purple-400' 
                   : 'bg-green-500/10 border-green-500 text-green-400'
               }`}
             >
                {isMockData ? <Server size={18} /> : <Zap size={18} />}
                <span className="font-bold">{isMockData ? 'MOCK DATA ACTIVE' : 'LIVE API ACTIVE'}</span>
             </button>
           </div>

           {/* Chaos Buttons */}
           <div className="pt-4 border-t border-citadel-800">
              <h4 className="font-bold text-white mb-3 flex items-center gap-2">
                 <Skull size={16} className="text-red-500" /> Scenario Injection
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <button 
                    onClick={() => triggerChaos('DDOS')}
                    className="p-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-lg flex items-center justify-center gap-2 text-red-400 font-bold transition-colors"
                 >
                    <Activity size={16} /> Trigger DDoS Volumetric
                 </button>
                 <button 
                    onClick={() => triggerChaos('RANSOMWARE')}
                    className="p-3 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg flex items-center justify-center gap-2 text-amber-400 font-bold transition-colors"
                 >
                    <AlertOctagon size={16} /> Inject Ransomware
                 </button>
                 <button 
                    onClick={() => triggerChaos('INSIDER')}
                    className="p-3 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 rounded-lg flex items-center justify-center gap-2 text-purple-400 font-bold transition-colors"
                 >
                    <Lock size={16} /> Sim Insider Threat
                 </button>
              </div>
           </div>
        </div>
      </section>

      {/* 1. Global Interoperability Layer */}
      <section className="bg-citadel-800 border border-citadel-700 rounded-xl overflow-hidden">
        <div className="p-4 bg-citadel-900/50 border-b border-citadel-700 flex justify-between items-center">
          <h3 className="font-bold text-white flex items-center gap-2">
            <Globe className="text-blue-400" size={20} />
            Global Interoperability Standards
          </h3>
          <span className="text-xs bg-blue-500/10 text-blue-400 px-2 py-1 rounded border border-blue-500/20">
            Universal Translator Active
          </span>
        </div>
        
        <div className="p-6">
           <p className="text-sm text-slate-400 mb-6">
             Enable specific banking protocols to allow Citadel to communicate with legacy and modern banking cores worldwide.
           </p>
           
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <ProtocolCard 
                label="ISO 20022" 
                sub="Universal Financial Messaging" 
                active={protocols.iso20022} 
                onClick={() => toggleProtocol('iso20022')} 
              />
              <ProtocolCard 
                label="SWIFT gpi" 
                sub="Cross-Border Payments" 
                active={protocols.swift} 
                onClick={() => toggleProtocol('swift')} 
              />
              <ProtocolCard 
                label="Open Banking (PSD2)" 
                sub="API Standardization (EU/UK)" 
                active={protocols.openBanking} 
                onClick={() => toggleProtocol('openBanking')} 
              />
              <ProtocolCard 
                label="FedNow / RTP" 
                sub="Real-Time Settlement (US)" 
                active={protocols.fednow} 
                onClick={() => toggleProtocol('fednow')} 
              />
           </div>
        </div>
      </section>

      {/* NEW: API Key for External Integrations */}
      <section className="bg-citadel-800 border border-citadel-700 rounded-xl overflow-hidden">
        <div className="p-4 bg-citadel-900/50 border-b border-citadel-700 flex justify-between items-center">
          <h3 className="font-bold text-white flex items-center gap-2">
            <Key className="text-emerald-400" size={20} />
            Citadel Cloud API Access
          </h3>
          <span className="text-xs font-mono text-slate-500">Secure Gateway</span>
        </div>

        <div className="p-6">
           <div className="flex items-center gap-6 mb-4">
              <div className="p-3 bg-citadel-900 rounded-full border border-citadel-600">
                 <Server size={24} className="text-emerald-500" />
              </div>
              <div className="flex-1">
                 <h4 className="text-lg font-bold text-white">Connect External Banking Systems</h4>
                 <p className="text-sm text-slate-400">
                    Use this API Key to link other banks or branches to this Citadel instance. This allows you to extend protection to partner networks.
                 </p>
              </div>
           </div>

           <div className="bg-citadel-900 p-4 rounded-lg border border-citadel-700 flex items-center gap-4">
              <code className="flex-1 font-mono text-emerald-400 text-sm">{apiKey}</code>
              <button onClick={generateNewKey} className="p-2 hover:bg-citadel-800 rounded text-slate-400 hover:text-white" title="Regenerate Key">
                 <RefreshCw size={16} />
              </button>
              <button 
                onClick={handleCopyKey}
                className="px-4 py-2 bg-citadel-700 hover:bg-citadel-600 text-white text-xs font-bold rounded flex items-center gap-2 transition-colors"
              >
                 {copied ? <Check size={16} /> : <Copy size={16} />}
                 {copied ? 'Copied' : 'Copy Key'}
              </button>
           </div>
           <p className="text-xs text-slate-500 mt-2">
              <span className="text-red-400 font-bold">Warning:</span> Granting this key allows full read/write access to the threat stream. Share securely.
           </p>
        </div>
      </section>

      {/* 2. Data Residency Architecture */}
      <section className="bg-citadel-800 border border-citadel-700 rounded-xl overflow-hidden">
        <div className="p-4 bg-citadel-900/50 border-b border-citadel-700 flex justify-between items-center">
          <h3 className="font-bold text-white flex items-center gap-2">
            <Database className="text-purple-400" size={20} />
            Data Residency & Architecture
          </h3>
          <span className="text-xs bg-purple-500/10 text-purple-400 px-2 py-1 rounded border border-purple-500/20">
            Zero Trust Enforced
          </span>
        </div>
        
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h4 className="font-semibold text-slate-200 mb-2">Storage Model</h4>
            <div className="flex flex-col gap-3">
              <label className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${dataMode === 'HYBRID' ? 'bg-citadel-700 border-citadel-500' : 'bg-citadel-900 border-citadel-700 hover:bg-citadel-800'}`}>
                <input type="radio" name="datamode" className="mt-1" checked={dataMode === 'HYBRID'} onChange={() => setDataMode('HYBRID')} />
                <div>
                  <span className="text-sm font-bold text-white block">Hybrid / Metadata Only (Recommended)</span>
                  <p className="text-xs text-slate-400 mt-1">
                    Raw PII stays in your bank's vault. Only anonymized threat vectors and risk scores are synced to Citadel Cloud for global analysis.
                  </p>
                </div>
              </label>

              <label className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${dataMode === 'ON_PREM' ? 'bg-citadel-700 border-citadel-500' : 'bg-citadel-900 border-citadel-700 hover:bg-citadel-800'}`}>
                <input type="radio" name="datamode" className="mt-1" checked={dataMode === 'ON_PREM'} onChange={() => setDataMode('ON_PREM')} />
                <div>
                  <span className="text-sm font-bold text-white block">Full On-Premise (Air Gapped)</span>
                  <p className="text-xs text-slate-400 mt-1">
                    Citadel runs entirely on your local servers. No outbound connections. Global threat intelligence updates must be manually imported.
                  </p>
                </div>
              </label>
            </div>
          </div>

          <div className="bg-citadel-900/50 rounded-lg p-4 border border-citadel-700">
             <h4 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
                <Server size={16} className="text-slate-400" /> 
                Data Retention Policy
             </h4>
             <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>Audit Log Retention</span>
                    <span className="text-citadel-400">{retention} Days</span>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="365" 
                    value={retention} 
                    onChange={(e) => setRetention(e.target.value)}
                    className="w-full h-2 bg-citadel-700 rounded-lg appearance-none cursor-pointer accent-citadel-500"
                  />
                </div>
                
                <div className="flex items-center justify-between p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                   <div className="flex items-center gap-2">
                      <AlertTriangle size={16} className="text-red-400" />
                      <span className="text-sm text-red-200">PII Auto-Redaction</span>
                   </div>
                   <div className="w-10 h-5 bg-green-500 rounded-full relative cursor-pointer">
                      <div className="w-3 h-3 bg-white rounded-full absolute top-1 right-1"></div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* 3. Encryption & Keys (BYOK) */}
      <section className="bg-citadel-800 border border-citadel-700 rounded-xl overflow-hidden">
        <div className="p-4 bg-citadel-900/50 border-b border-citadel-700 flex justify-between items-center">
          <h3 className="font-bold text-white flex items-center gap-2">
            <Lock className="text-emerald-400" size={20} />
            Encryption & Security (BYOK)
          </h3>
          <span className="text-xs font-mono text-slate-500">AES-256-GCM</span>
        </div>

        <div className="p-6">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-citadel-900 p-4 rounded-lg border border-citadel-700">
                 <p className="text-xs text-slate-500 mb-1">Master Key Status</p>
                 <p className="text-emerald-400 font-bold flex items-center gap-2">
                    <Shield size={14} /> Active
                 </p>
              </div>
              <div className="bg-citadel-900 p-4 rounded-lg border border-citadel-700">
                 <p className="text-xs text-slate-500 mb-1">Key Rotation</p>
                 <p className="text-blue-400 font-bold flex items-center gap-2">
                    <RefreshCw size={14} className={encryptionStatus === 'ROTATING' ? 'animate-spin' : ''} /> 
                    {encryptionStatus === 'ROTATING' ? 'Rotating...' : 'Automated (24h)'}
                 </p>
              </div>
              <div className="bg-citadel-900 p-4 rounded-lg border border-citadel-700">
                 <p className="text-xs text-slate-500 mb-1">Field Level Encryption</p>
                 <p className="text-slate-200 font-bold">Enabled</p>
              </div>
           </div>
           
           <div className="mt-4 flex justify-end">
             <button 
               onClick={handleKeyRotation}
               disabled={encryptionStatus === 'ROTATING'}
               className="px-4 py-2 bg-citadel-700 hover:bg-citadel-600 text-slate-200 text-xs font-bold rounded flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
             >
                <RefreshCw size={12} className={encryptionStatus === 'ROTATING' ? 'animate-spin' : ''} />
                Rotate Encryption Keys Now
             </button>
           </div>
        </div>
      </section>

      {/* 4. Compliance */}
      <section className="bg-citadel-800 border border-citadel-700 rounded-xl overflow-hidden">
        <div className="p-4 bg-citadel-900/50 border-b border-citadel-700">
          <h3 className="font-bold text-white flex items-center gap-2">
            <FileCheck className="text-blue-400" size={20} />
            Regulatory Compliance
          </h3>
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
           {['GDPR (EU)', 'PCI-DSS v4.0', 'SOC 2 Type II', 'CCPA (California)'].map((std) => (
             <div key={std} className="flex items-center gap-3 p-3 bg-citadel-900 rounded-lg border border-citadel-700/50">
               <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                 <CheckIcon size={10} className="text-citadel-900" />
               </div>
               <span className="text-sm font-medium text-slate-300">{std}</span>
             </div>
           ))}
        </div>
      </section>

    </div>
  );
};

const ProtocolCard = ({ label, sub, active, onClick }: { label: string, sub: string, active: boolean, onClick: () => void }) => (
  <div 
    onClick={onClick}
    className={`p-4 rounded-lg border cursor-pointer transition-all relative overflow-hidden group ${
      active ? 'bg-citadel-700 border-citadel-500' : 'bg-citadel-900 border-citadel-700 hover:border-citadel-600'
    }`}
  >
     <div className="flex justify-between items-start mb-2">
        <div className={`p-2 rounded ${active ? 'bg-citadel-500 text-citadel-900' : 'bg-citadel-800 text-slate-500'}`}>
           <Share2 size={16} />
        </div>
        <div className={`w-3 h-3 rounded-full ${active ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-slate-600'}`}></div>
     </div>
     <h4 className={`font-bold ${active ? 'text-white' : 'text-slate-400'}`}>{label}</h4>
     <p className="text-xs text-slate-500">{sub}</p>
     {active && <div className="absolute bottom-0 left-0 w-full h-1 bg-citadel-500"></div>}
  </div>
);

const SettingsIcon = () => (
  <svg className="w-6 h-6 text-citadel-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const CheckIcon = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);
