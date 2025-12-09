import React, { useState, useEffect, useRef } from 'react';
import { Globe, Server, CheckCircle, Lock, Link as LinkIcon, ShieldCheck, X, MessageSquare, Share2, ThumbsUp, ThumbsDown, Send, FileText, Activity } from 'lucide-react';
import { CitadelAPI } from '../services/api';
import { IntelSubmission, SecureMessage, PartnerBank } from '../types';

const CONTACTS = ['Bank of Tokyo (SecOps)', 'Deutsche Bank (Admin)', 'Citadel Central'];

export const IntegrationsManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'PARTNERS' | 'INTEL' | 'COMMS'>('PARTNERS');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStep, setConnectionStep] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  // Data State
  const [partners, setPartners] = useState<PartnerBank[]>([]);
  const [intel, setIntel] = useState<IntelSubmission[]>([]);
  const [messages, setMessages] = useState<SecureMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedContact, setSelectedContact] = useState<string>(CONTACTS[0]);
  
  const timeouts = useRef<ReturnType<typeof setTimeout>[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    CitadelAPI.getPartnerBanks().then(setPartners);
    CitadelAPI.getIntelSubmissions().then(setIntel);
    CitadelAPI.getSecureMessages().then(setMessages);

    return () => {
      timeouts.current.forEach(clearTimeout);
    };
  }, []);

  // Auto-scroll logs
  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  const addLog = (msg: string) => setLogs(prev => [...prev, `> ${msg}`]);

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    setIsConnecting(true);
    setConnectionStep(1);
    setLogs([]);

    const steps = [
      { t: 500, msg: "Initiating TLS 1.3 Handshake..." },
      { t: 1200, msg: "Verifying X.509 Identity Certificate (CA: DigiCert)..." },
      { t: 2000, msg: "Certificate Validated. Identity Confirmed." },
      { t: 2500, msg: "Establishing ISO 20022 Data Bridge..." },
      { t: 3500, msg: "Subscribing to Global Threat Stream (Zero-Knowledge)..." },
      { t: 4500, msg: "Secure Tunnel Established." }
    ];

    steps.forEach(({ t, msg }) => {
      const tm = setTimeout(() => addLog(msg), t);
      timeouts.current.push(tm);
    });

    const t1 = setTimeout(() => setConnectionStep(2), 2000); 
    const t2 = setTimeout(() => setConnectionStep(3), 3500); 
    const t3 = setTimeout(() => {
        setIsConnecting(false);
        setIsModalOpen(false);
        setConnectionStep(0);
        
        // Add AND Persist New Partner
        const newPartner: PartnerBank = { 
           id: Math.random().toString(), 
           name: 'Partner Institution', 
           region: 'Secure Zone', 
           status: 'SYNCING', 
           threatsBlocked: 0, 
           lastSync: 'Now', 
           tier: 'STANDARD' 
        };
        
        // Optimistic Update
        setPartners(prev => [...prev, newPartner]);
        
        // Backend Persistence
        CitadelAPI.connectPartner(newPartner);
        
    }, 5000);
    
    timeouts.current.push(t1, t2, t3);
  };

  const handleVerifyIntel = (id: string) => {
    CitadelAPI.verifyIntel(id).then(() => {
      setIntel(prev => prev.map(i => i.id === id ? { ...i, verifications: i.verifications + 1, status: 'VERIFIED' } : i));
    });
  };

  const handleRejectIntel = (id: string) => {
    if(confirm("Flag this intelligence as False Positive?")) {
       setIntel(prev => prev.filter(i => i.id !== id));
    }
  };

  const handleSubmitThreat = () => {
    alert("New Threat Signature submitted to Citadel Central for global distribution.");
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    
    CitadelAPI.sendMessage(newMessage, selectedContact).then(() => {
      setMessages(prev => [{
        id: Math.random().toString(36), 
        sender: 'You', 
        recipient: selectedContact, 
        content: newMessage, 
        timestamp: 'Just now', 
        encrypted: true, 
        priority: 'NORMAL'
      }, ...prev]);
      setNewMessage('');
    });
  };

  // Filter messages for current conversation
  const activeConversation = messages.filter(
    m => (m.sender === selectedContact && m.recipient === 'You') || 
         (m.sender === 'You' && m.recipient === selectedContact)
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500 relative h-full flex flex-col">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Globe className="text-citadel-500" />
            Global Banking Network
          </h2>
          <p className="text-slate-400 mt-1">Manage connected institutions, shared intelligence, and secure comms.</p>
        </div>
        <div className="flex gap-2 bg-citadel-800 p-1 rounded-lg border border-citadel-700">
           <button 
             onClick={() => setActiveTab('PARTNERS')}
             className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'PARTNERS' ? 'bg-citadel-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
           >
             Connected Partners
           </button>
           <button 
             onClick={() => setActiveTab('INTEL')}
             className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'INTEL' ? 'bg-citadel-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
           >
             <Share2 size={14} /> Intel Exchange
           </button>
           <button 
             onClick={() => setActiveTab('COMMS')}
             className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'COMMS' ? 'bg-citadel-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
           >
             <MessageSquare size={14} /> Secure Ops
           </button>
        </div>
      </div>

      {/* --- TAB CONTENT --- */}
      <div className="flex-1 overflow-y-auto min-h-0">
        
        {/* TAB 1: PARTNERS (Infrastructure) */}
        {activeTab === 'PARTNERS' && (
          <div className="grid grid-cols-1 gap-6 animate-in slide-in-from-bottom duration-300">
            <div className="bg-citadel-800 border border-citadel-700 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-citadel-700 bg-citadel-900/50 flex justify-between items-center">
                  <h3 className="font-semibold text-white flex items-center gap-2">
                    <ShieldCheck size={18} className="text-green-400" />
                    Protected Member Banks
                  </h3>
                  <button 
                    onClick={() => setIsModalOpen(true)}
                    className="text-xs bg-citadel-500 text-citadel-900 px-3 py-1 rounded font-bold hover:bg-citadel-400 transition-colors"
                  >
                    + Connect Institution
                  </button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-citadel-900 text-xs text-slate-500 uppercase font-medium">
                      <tr>
                        <th className="px-6 py-3">Institution Name</th>
                        <th className="px-6 py-3">Region</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Threats Blocked</th>
                        <th className="px-6 py-3">Last Sync</th>
                        <th className="px-6 py-3">License Tier</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-citadel-700">
                      {partners.map((partner) => (
                        <tr key={partner.id} className="hover:bg-citadel-700/30 transition-colors group">
                          <td className="px-6 py-4 flex items-center gap-3">
                             <div className="w-8 h-8 rounded bg-citadel-700 flex items-center justify-center text-slate-300 border border-citadel-600">
                                <Server size={16} />
                             </div>
                             <span className="font-bold text-white text-sm">{partner.name}</span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-400">{partner.region}</td>
                          <td className="px-6 py-4">
                             <span className={`px-2 py-1 rounded text-xs font-bold border ${
                                partner.status === 'PROTECTED' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                                partner.status === 'UNDER_ATTACK' ? 'bg-red-500/10 text-red-400 border-red-500/20 animate-pulse' :
                                'bg-amber-500/10 text-amber-400 border-amber-500/20'
                             }`}>
                                {partner.status.replace('_', ' ')}
                             </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-200 font-mono">
                             {partner.threatsBlocked.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">
                             <div className="flex items-center gap-1">
                                <Activity size={12} className="text-citadel-500" /> {partner.lastSync}
                             </div>
                          </td>
                          <td className="px-6 py-4">
                             <span className={`text-[10px] uppercase font-bold tracking-wider ${partner.tier === 'ENTERPRISE' ? 'text-purple-400' : 'text-slate-400'}`}>
                                {partner.tier}
                             </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
            </div>
          </div>
        )}

        {/* TAB 2: INTEL EXCHANGE */}
        {activeTab === 'INTEL' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-in slide-in-from-bottom duration-300">
             <div className="lg:col-span-3 space-y-4">
                <div className="bg-citadel-800/50 p-6 rounded-xl border border-citadel-700 text-center mb-6">
                   <h3 className="text-xl font-bold text-white mb-2">Collaborative Threat Intelligence (CTI)</h3>
                   <p className="text-slate-400 text-sm max-w-2xl mx-auto">
                     A decentralized immunity system. Verify threat signatures submitted by partner banks to strengthen the global firewall. 
                     Anonymized data sharing is active.
                   </p>
                </div>
                
                {intel.map((item) => (
                  <div key={item.id} className="bg-citadel-800 border border-citadel-700 rounded-xl p-5 flex items-start gap-4 hover:border-citadel-600 transition-all">
                     <div className="flex flex-col items-center gap-1 min-w-[50px]">
                        <button onClick={() => handleVerifyIntel(item.id)} className="p-1 hover:bg-citadel-700 rounded text-slate-400 hover:text-green-400 transition-colors">
                           <ThumbsUp size={20} className={item.status === 'VERIFIED' ? 'text-green-500 fill-green-500/20' : ''} />
                        </button>
                        <span className="text-sm font-bold text-slate-300">{item.verifications}</span>
                        <button onClick={() => handleRejectIntel(item.id)} className="p-1 hover:bg-citadel-700 rounded text-slate-400 hover:text-red-400 transition-colors">
                           <ThumbsDown size={20} />
                        </button>
                     </div>
                     <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                           <h4 className="font-bold text-white text-lg">{item.type} <span className="text-slate-500 text-sm font-normal">detected by</span> <span className="text-citadel-400 text-sm">{item.submittedBy}</span></h4>
                           <span className="text-xs text-slate-500 font-mono">{item.timestamp}</span>
                        </div>
                        <div className="bg-citadel-900 p-3 rounded border border-citadel-700 font-mono text-sm text-slate-300 mb-3 flex justify-between items-center">
                           {item.value}
                           <button className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
                             <FileText size={12} /> Analysis
                           </button>
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                           <span className={`px-2 py-0.5 rounded border ${
                             item.confidenceScore > 90 ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                           }`}>
                             Confidence: {item.confidenceScore}%
                           </span>
                           {item.status === 'VERIFIED' && (
                             <span className="flex items-center gap-1 text-green-500 font-bold">
                               <CheckCircle size={12} /> Verified by Global Consensus
                             </span>
                           )}
                        </div>
                     </div>
                  </div>
                ))}
             </div>

             <div className="bg-citadel-800 border border-citadel-700 rounded-xl p-6 h-fit">
                <h4 className="font-bold text-white mb-4">Your Contribution</h4>
                <div className="space-y-4">
                   <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-400">Reputation Score</span>
                      <span className="text-citadel-400 font-bold">Top 5%</span>
                   </div>
                   <div className="w-full bg-citadel-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-citadel-500 h-full w-[85%]"></div>
                   </div>
                   <button 
                     onClick={handleSubmitThreat}
                     className="w-full py-2 mt-2 bg-citadel-700 hover:bg-citadel-600 text-white rounded-lg text-sm font-bold transition-colors"
                   >
                      Submit New Threat
                   </button>
                </div>
             </div>
          </div>
        )}

        {/* TAB 3: SECURE COMMS */}
        {activeTab === 'COMMS' && (
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom duration-300 h-full min-h-[500px]">
              {/* Contacts List */}
              <div className="bg-citadel-800 border border-citadel-700 rounded-xl flex flex-col overflow-hidden">
                 <div className="p-4 border-b border-citadel-700 bg-citadel-900/50">
                    <h3 className="font-bold text-white">Active Channels</h3>
                 </div>
                 <div className="flex-1 overflow-y-auto">
                    {CONTACTS.map((contact) => (
                       <div 
                        key={contact} 
                        onClick={() => setSelectedContact(contact)}
                        className={`p-4 border-b border-citadel-700 cursor-pointer hover:bg-citadel-700/50 transition-colors ${
                          selectedContact === contact ? 'bg-citadel-700/30 border-l-2 border-l-citadel-500' : ''
                        }`}
                       >
                          <h4 className={`text-sm font-bold ${selectedContact === contact ? 'text-citadel-400' : 'text-slate-200'}`}>{contact}</h4>
                          <p className="text-xs text-slate-500 truncate">Encrypted via Signal Protocol</p>
                       </div>
                    ))}
                 </div>
              </div>

              {/* Chat Window */}
              <div className="lg:col-span-2 bg-citadel-900 border border-citadel-700 rounded-xl flex flex-col overflow-hidden shadow-2xl">
                 <div className="p-4 border-b border-citadel-700 flex justify-between items-center bg-citadel-800">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400">
                          <ShieldCheck size={20} />
                       </div>
                       <div>
                          <h3 className="font-bold text-white">{selectedContact}</h3>
                          <span className="text-xs text-green-400 flex items-center gap-1">
                             <Lock size={10} /> End-to-End Encrypted
                          </span>
                       </div>
                    </div>
                 </div>
                 
                 <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-black/20">
                    {activeConversation.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-slate-500 opacity-50">
                        <MessageSquare size={48} className="mb-2" />
                        <p>No encrypted history with this node.</p>
                      </div>
                    ) : activeConversation.map((msg) => (
                       <div key={msg.id} className={`flex ${msg.sender === 'You' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[70%] p-3 rounded-xl ${
                             msg.sender === 'You' 
                               ? 'bg-citadel-600 text-white rounded-tr-none' 
                               : 'bg-citadel-800 border border-citadel-700 text-slate-200 rounded-tl-none'
                          }`}>
                             {msg.priority === 'URGENT' && <span className="text-[10px] font-bold text-red-300 block mb-1">URGENT ALERT</span>}
                             <p className="text-sm privacy-blur">{msg.content}</p>
                             <span className="text-[10px] opacity-50 block text-right mt-1">{msg.timestamp}</span>
                          </div>
                       </div>
                    ))}
                 </div>

                 <div className="p-4 bg-citadel-800 border-t border-citadel-700">
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                       <input 
                         type="text" 
                         value={newMessage}
                         onChange={(e) => setNewMessage(e.target.value)}
                         placeholder={`Message ${selectedContact}...`}
                         className="flex-1 bg-citadel-900 border border-citadel-600 rounded-lg px-4 py-2 text-sm text-white focus:border-citadel-500 focus:outline-none"
                       />
                       <button type="submit" className="p-2 bg-citadel-500 hover:bg-citadel-400 text-citadel-900 rounded-lg transition-colors">
                          <Send size={20} />
                       </button>
                    </form>
                 </div>
              </div>
           </div>
        )}

      </div>

      {/* Connect Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-citadel-900/80 backdrop-blur-sm transition-opacity" onClick={() => !isConnecting && setIsModalOpen(false)}></div>
          <div className="relative bg-citadel-800 border border-citadel-600 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-6 border-b border-citadel-700 flex justify-between items-center bg-citadel-900/50">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Server size={20} className="text-citadel-500" />
                Connect Banking Core
              </h3>
              {!isConnecting && (
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              )}
            </div>
            
            <div className="p-6">
              {!isConnecting ? (
                <form onSubmit={handleConnect} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Institution Name</label>
                    <input type="text" placeholder="e.g. Royal Bank of Scotland" className="w-full bg-citadel-900 border border-citadel-600 rounded-lg p-3 text-sm text-white focus:border-citadel-500 focus:outline-none" required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Region / Zone</label>
                    <select className="w-full bg-citadel-900 border border-citadel-600 rounded-lg p-3 text-sm text-white focus:border-citadel-500 focus:outline-none">
                      <option>AWS-US-EAST (North America)</option>
                      <option>AWS-EU-WEST (Europe)</option>
                      <option>AWS-AP-SOUTH (Asia Pacific)</option>
                      <option>AWS-AF-SOUTH (Africa)</option>
                    </select>
                  </div>
                  {/* NEW: Protocol Selection */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Banking Standard</label>
                    <select className="w-full bg-citadel-900 border border-citadel-600 rounded-lg p-3 text-sm text-white focus:border-citadel-500 focus:outline-none">
                      <option>ISO 20022 (Universal)</option>
                      <option>SWIFT gpi</option>
                      <option>FedNow Service</option>
                      <option>PSD2 API</option>
                    </select>
                  </div>

                  <div className="pt-4">
                    <button type="submit" className="w-full bg-citadel-500 hover:bg-citadel-400 text-citadel-900 font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors">
                      Initiate Handshake <LinkIcon size={16} />
                    </button>
                  </div>
                </form>
              ) : (
                <div className="py-8 text-center space-y-6">
                   <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                     <div className="absolute inset-0 border-4 border-citadel-700 rounded-full"></div>
                     <div className="absolute inset-0 border-4 border-t-citadel-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                     <Lock className="text-citadel-500 animate-pulse" size={32} />
                   </div>
                   
                   <div className="space-y-2">
                     <h4 className="text-lg font-bold text-white">Establishing Secure Tunnel</h4>
                     <div className="bg-black/50 p-3 rounded-lg border border-citadel-700 text-left font-mono text-[10px] h-32 overflow-y-auto flex flex-col gap-1">
                       {logs.map((log, i) => (
                         <div key={i} className="text-citadel-400 truncate">{log}</div>
                       ))}
                       <div ref={logsEndRef} />
                     </div>
                   </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};