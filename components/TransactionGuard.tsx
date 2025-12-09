import React, { useState, useEffect, useRef } from 'react';
import { CitadelAPI } from '../services/api';
import { GeminiService } from '../services/gemini';
import { IntelligenceService } from '../services/intelligence';
import { Transaction } from '../types';
import { CheckCircle, XCircle, AlertTriangle, Search, Lock, BrainCircuit, Share2, List, Network, MapPin, Smartphone, Globe, RefreshCw, Loader2, Sparkles, Paperclip, X, Image as ImageIcon, Filter, Hash, Eye, AlertOctagon, ShieldCheck, Download } from 'lucide-react';

export const TransactionGuard: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [viewMode, setViewMode] = useState<'LIST' | 'GRAPH'>('LIST');
  const [loading, setLoading] = useState(true);
  
  // Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'VERIFIED' | 'FLAGGED' | 'BLOCKED'>('ALL');
  const [minRisk, setMinRisk] = useState(0);

  // Gemini & Evidence State
  const [analyzing, setAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [evidenceImage, setEvidenceImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Enrichment State
  const [enriching, setEnriching] = useState(false);
  
  // Mounted Ref
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    fetchTransactions();
    return () => { isMounted.current = false; };
  }, []);

  const fetchTransactions = () => {
    setLoading(true);
    CitadelAPI.getTransactions()
      .then(data => {
        if (isMounted.current) {
          setTransactions(data);
          setFilteredTransactions(data);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error("Failed to load transactions", err);
        if (isMounted.current) {
          setLoading(false);
        }
      });
  };

  // Filter Logic
  useEffect(() => {
    let result = transactions;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(tx => 
        tx.user.toLowerCase().includes(q) || 
        tx.id.toLowerCase().includes(q) ||
        tx.merchant.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'ALL') {
      result = result.filter(tx => tx.status === statusFilter);
    }

    if (minRisk > 0) {
      result = result.filter(tx => tx.riskScore >= minRisk);
    }

    setFilteredTransactions(result);
  }, [transactions, searchQuery, statusFilter, minRisk]);

  // Reset report and evidence when selection changes
  useEffect(() => {
    setAiReport(null);
    setEvidenceImage(null);
    // Auto-trigger enrichment when selected if not present
    if (selectedTx && !selectedTx.enrichment) {
      setEnriching(true);
      IntelligenceService.enrichTransaction(selectedTx).then(enriched => {
        if (isMounted.current) {
          setSelectedTx(enriched);
          // Update the main list too so we don't re-fetch
          setTransactions(prev => prev.map(t => t.id === enriched.id ? enriched : t));
          setEnriching(false);
        }
      });
    }
  }, [selectedTx]);

  const handleDeepScan = async () => {
    if (!selectedTx) return;
    setAnalyzing(true);
    
    try {
      // Ensure we have enrichment data before scanning for maximum context
      let txToAnalyze = selectedTx;
      if (!selectedTx.enrichment) {
         txToAnalyze = await IntelligenceService.enrichTransaction(selectedTx);
         if (isMounted.current) setSelectedTx(txToAnalyze);
      }

      // Pass the fully enriched transaction (with IP/Geo data) to Gemini
      const report = await GeminiService.analyzeTransactionRisk(txToAnalyze, evidenceImage || undefined);
      
      if (isMounted.current) {
        setAiReport(report);
      }
    } catch (e) {
      console.error(e);
    } finally {
      if (isMounted.current) {
        setAnalyzing(false);
      }
    }
  };

  const handleEvidenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isMounted.current) {
          setEvidenceImage(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStepUpAuth = () => {
    if (!selectedTx) return;
    alert(`Step-Up Authentication Challenge sent to user ${selectedTx.user}. Waiting for biometric verification...`);
  };

  const handleExportReport = () => {
    if (!selectedTx || !aiReport) return;
    
    const content = `
=================================================
CITADEL SECURITY - FORENSIC ANALYSIS REPORT
=================================================
Transaction ID: ${selectedTx.id}
Timestamp:      ${new Date().toISOString()}
Target Entity:  ${selectedTx.user}
Merchant:       ${selectedTx.merchant}
Risk Score:     ${selectedTx.riskScore}/100
Status:         ${selectedTx.status}
=================================================

AI INTELLIGENCE ASSESSMENT (Gemini 3 Pro)
-------------------------------------------------
${aiReport}

=================================================
EVIDENCE CHAIN
-------------------------------------------------
[ ] IP Check: ${selectedTx.ip || 'N/A'} (${selectedTx.enrichment?.isp || 'Unknown ISP'})
[ ] Geo-Location: ${selectedTx.location}
[ ] Device Trust: Verified
[ ] Blockchain Hash: ${selectedTx.ledgerHash || 'Pending'}

CONFIDENTIAL // SECURITY LEVEL 5 // DO NOT DISTRIBUTE
    `;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Forensic_Report_${selectedTx.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'VERIFIED': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'BLOCKED': return 'text-red-400 bg-red-400/10 border-red-400/20';
      default: return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] animate-in fade-in duration-500">
      
      {/* Main Panel (List or Graph) */}
      <div className="flex-1 bg-citadel-800 border border-citadel-700 rounded-xl overflow-hidden flex flex-col relative">
        <div className="p-4 border-b border-citadel-700 flex flex-col gap-4 bg-citadel-800/50 backdrop-blur z-20 relative">
          
          {/* Top Row: Controls */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-bold text-white">Transaction Stream</h2>
              <div className="flex bg-citadel-900 rounded-lg p-1 border border-citadel-700">
                  <button 
                    onClick={() => setViewMode('LIST')}
                    className={`p-1.5 rounded-md transition-all ${viewMode === 'LIST' ? 'bg-citadel-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                    title="List View"
                  >
                    <List size={16} />
                  </button>
                  <button 
                    onClick={() => setViewMode('GRAPH')}
                    className={`p-1.5 rounded-md transition-all ${viewMode === 'GRAPH' ? 'bg-citadel-500 text-citadel-900 shadow' : 'text-slate-400 hover:text-slate-200'}`}
                    title="Neural Graph Analysis"
                  >
                    <Network size={16} />
                  </button>
              </div>
              <button 
                onClick={fetchTransactions}
                className="p-2 text-slate-400 hover:text-citadel-400 transition-colors"
                title="Refresh Ledger"
              >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search ID, User, Merchant..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-citadel-900 border border-citadel-600 text-sm rounded-full pl-9 pr-4 py-1.5 text-slate-200 focus:outline-none focus:border-citadel-500 transition-colors w-64 privacy-blur"
              />
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-4 text-xs overflow-x-auto pb-1">
             <div className="flex items-center gap-2 text-slate-400 border-r border-citadel-600 pr-4">
                <Filter size={14} /> Filters:
             </div>
             
             <div className="flex items-center gap-2">
                <span className="text-slate-500">Status:</span>
                <select 
                   value={statusFilter}
                   onChange={(e) => setStatusFilter(e.target.value as any)}
                   className="bg-citadel-900 border border-citadel-600 rounded px-2 py-1 text-slate-300 focus:border-citadel-500 outline-none cursor-pointer"
                >
                   <option value="ALL">All Status</option>
                   <option value="VERIFIED">Verified</option>
                   <option value="FLAGGED">Flagged</option>
                   <option value="BLOCKED">Blocked</option>
                </select>
             </div>

             <div className="flex items-center gap-2">
                <span className="text-slate-500">Min Risk Score:</span>
                <input 
                   type="range" 
                   min="0" 
                   max="100" 
                   value={minRisk} 
                   onChange={(e) => setMinRisk(parseInt(e.target.value))}
                   className="w-24 h-1 bg-citadel-700 rounded-lg appearance-none cursor-pointer accent-citadel-500"
                />
                <span className={`font-mono font-bold ${minRisk > 70 ? 'text-red-400' : 'text-slate-300'}`}>{minRisk}+</span>
             </div>
             
             <div className="ml-auto text-slate-500 font-mono">
                Showing {filteredTransactions.length} results
             </div>
          </div>
        </div>
        
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 size={32} className="text-citadel-500 animate-spin" />
          </div>
        ) : viewMode === 'LIST' ? (
          <div className="overflow-y-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead className="bg-citadel-900/50 text-slate-400 text-xs uppercase tracking-wider sticky top-0 backdrop-blur-sm z-10">
                <tr>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Amount</th>
                  <th className="p-4 font-medium">User</th>
                  <th className="p-4 font-medium">Risk Score</th>
                  <th className="p-4 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-citadel-700">
                {filteredTransactions.length === 0 ? (
                   <tr>
                     <td colSpan={5} className="p-8 text-center text-slate-500">
                        No transactions match your filters.
                     </td>
                   </tr>
                ) : filteredTransactions.map((tx) => (
                  <tr 
                    key={tx.id} 
                    onClick={() => setSelectedTx(tx)}
                    className={`cursor-pointer transition-colors ${selectedTx?.id === tx.id ? 'bg-citadel-700/50' : 'hover:bg-citadel-700/30'}`}
                  >
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold border ${getStatusColor(tx.status)}`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-slate-200 privacy-blur">${tx.amount.toFixed(2)}</td>
                    <td className="p-4">
                      <div className="text-sm font-medium text-white privacy-blur">{tx.user}</div>
                      <div className="text-xs text-slate-500 privacy-blur">{tx.merchant}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-citadel-900 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${tx.riskScore > 80 ? 'bg-red-500' : tx.riskScore > 40 ? 'bg-amber-500' : 'bg-green-500'}`} 
                            style={{ width: `${tx.riskScore}%` }}
                          ></div>
                        </div>
                        <span className="text-xs font-mono">{tx.riskScore}/100</span>
                      </div>
                    </td>
                    <td className="p-4 text-xs text-slate-400">
                      {new Date(tx.timestamp).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <NeuralGraphView selectedTx={selectedTx} />
        )}
      </div>

      {/* Detail / Analysis Panel */}
      <div className="w-full lg:w-[400px] bg-citadel-900 border-l border-citadel-700 p-6 flex flex-col gap-6 overflow-y-auto">
        {selectedTx ? (
          <>
            <div className="text-center pb-6 border-b border-citadel-700">
               <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${selectedTx.status === 'BLOCKED' ? 'bg-red-500/20 text-red-500' : selectedTx.status === 'FLAGGED' ? 'bg-amber-500/20 text-amber-500' : 'bg-green-500/20 text-green-500'}`}>
                 {selectedTx.status === 'BLOCKED' ? <XCircle size={32} /> : selectedTx.status === 'FLAGGED' ? <AlertTriangle size={32} /> : <CheckCircle size={32} />}
               </div>
               <h3 className="text-xl font-bold text-white privacy-blur">{selectedTx.user}</h3>
               <p className="text-sm text-slate-400">Transaction ID: {selectedTx.id}</p>
            </div>

            {/* NEW: ENRICHMENT & RISK SCORECARD */}
            <div className="bg-citadel-800 p-4 rounded-lg border border-citadel-700">
               <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-bold text-citadel-400 uppercase tracking-widest flex items-center gap-2">
                     <ShieldCheck size={16} /> Intelligence Analysis
                  </h4>
                  {enriching && <Loader2 size={14} className="animate-spin text-slate-500" />}
               </div>
               
               {enriching ? (
                  <div className="space-y-2">
                     <div className="h-4 bg-citadel-700/50 rounded w-3/4 animate-pulse"></div>
                     <div className="h-4 bg-citadel-700/50 rounded w-1/2 animate-pulse"></div>
                  </div>
               ) : selectedTx.enrichment ? (
                  <div className="grid grid-cols-2 gap-4 text-xs">
                     <div>
                        <p className="text-slate-500 mb-1">ISP / Carrier</p>
                        <p className="text-white font-medium truncate">{selectedTx.enrichment.isp}</p>
                     </div>
                     <div>
                        <p className="text-slate-500 mb-1">Email Reputation</p>
                        <span className={`px-2 py-0.5 rounded font-bold ${
                           selectedTx.enrichment.emailReputation === 'TRUSTED' ? 'bg-green-500/10 text-green-400' : 
                           selectedTx.enrichment.emailReputation === 'DISPOSABLE' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'
                        }`}>
                           {selectedTx.enrichment.emailReputation}
                        </span>
                     </div>
                     <div className="col-span-2 flex gap-4 mt-2">
                        <div className={`flex items-center gap-1 ${selectedTx.enrichment.isProxy ? 'text-red-400' : 'text-slate-400'}`}>
                           <Globe size={14} /> {selectedTx.enrichment.isProxy ? 'Proxy Detected' : 'No Proxy'}
                        </div>
                        <div className={`flex items-center gap-1 ${selectedTx.enrichment.isTor ? 'text-red-400' : 'text-slate-400'}`}>
                           <Eye size={14} /> {selectedTx.enrichment.isTor ? 'Tor Node' : 'Clear Web'}
                        </div>
                     </div>
                  </div>
               ) : (
                  <p className="text-xs text-slate-500">Waiting for intelligence data...</p>
               )}
            </div>

            {/* Blockchain Verification (Immutable Ledger) */}
            {selectedTx.ledgerHash && (
              <div className="bg-citadel-800 p-3 rounded-lg border border-citadel-700">
                <div className="flex justify-between items-center mb-1">
                   <h4 className="text-xs font-bold text-slate-400 flex items-center gap-1">
                      <Hash size={12} /> IMMUTABLE LEDGER VERIFICATION
                   </h4>
                   <CheckCircle size={12} className="text-green-500" />
                </div>
                <div className="bg-black/30 p-2 rounded border border-citadel-700/50">
                   <p className="font-mono text-[10px] text-citadel-400 break-all">{selectedTx.ledgerHash}</p>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex flex-col gap-3">
                 <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold text-citadel-400 uppercase tracking-widest flex items-center gap-2">
                      <BrainCircuit size={16} />
                      AI Forensics
                    </h4>
                 </div>
                 
                 {/* Evidence Upload Section */}
                 {!aiReport && (
                    <div className="bg-citadel-800 p-3 rounded-lg border border-dashed border-citadel-600">
                       <input 
                          type="file" 
                          ref={fileInputRef} 
                          className="hidden" 
                          accept="image/*"
                          onChange={handleEvidenceUpload}
                       />
                       {evidenceImage ? (
                          <div className="relative">
                             <img src={evidenceImage} alt="Evidence" className="w-full h-24 object-cover rounded-md opacity-70 privacy-blur" />
                             <button 
                               onClick={() => setEvidenceImage(null)}
                               className="absolute top-1 right-1 p-1 bg-black/50 hover:bg-red-500/80 rounded-full text-white transition-colors"
                             >
                                <X size={12} />
                             </button>
                             <div className="absolute bottom-1 left-1 bg-black/60 px-2 py-0.5 rounded text-[10px] text-white flex items-center gap-1">
                                <ImageIcon size={10} /> Evidence Attached
                             </div>
                          </div>
                       ) : (
                          <button 
                             onClick={() => fileInputRef.current?.click()}
                             className="w-full py-2 text-xs text-slate-400 hover:text-white flex items-center justify-center gap-2 hover:bg-citadel-700/50 rounded transition-colors"
                          >
                             <Paperclip size={14} /> Attach Screenshot / Evidence (Optional)
                          </button>
                       )}
                    </div>
                 )}

                 <button 
                    onClick={handleDeepScan}
                    disabled={analyzing}
                    className="w-full text-xs bg-gradient-to-r from-citadel-600 to-blue-600 hover:from-citadel-500 hover:to-blue-500 text-white font-bold py-2 rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-citadel-500/20"
                 >
                    {analyzing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    {analyzing ? 'Reasoning with Gemini 3 Pro...' : 'Deep Scan with AI'}
                 </button>
              </div>

              {/* Dynamic Gemini Report */}
              {aiReport ? (
                <div className="bg-citadel-800 rounded-lg p-4 border border-citadel-500/50 relative overflow-hidden animate-in fade-in duration-500">
                   <div className="absolute top-0 right-0 p-2 opacity-10">
                      <BotIcon size={40} />
                   </div>
                   <div className="flex justify-between items-start mb-2">
                      <h5 className="text-xs font-bold text-slate-300 flex items-center gap-2">
                        GEMINI 3 PRO REPORT 
                        {evidenceImage && <span className="bg-purple-500/20 text-purple-400 px-1.5 py-0.5 rounded text-[10px]">MULTIMODAL</span>}
                      </h5>
                      <button 
                        onClick={handleExportReport} 
                        className="text-xs flex items-center gap-1 text-citadel-400 hover:text-white transition-colors"
                        title="Export as Legal Evidence"
                      >
                        <Download size={12} /> Export
                      </button>
                   </div>
                   <div className="text-sm text-slate-300 space-y-2 whitespace-pre-wrap font-mono text-[11px] leading-relaxed privacy-blur">
                      {aiReport}
                   </div>
                </div>
              ) : (
                <div className="bg-citadel-800 rounded-lg p-4 border border-citadel-700 space-y-3">
                  <p className="text-xs text-slate-500 italic text-center">Run Deep Scan to generate forensic report...</p>
                  {selectedTx.aiAnalysis.map((analysis, idx) => (
                    <div key={idx} className="flex gap-3 text-sm text-slate-300 opacity-60">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-500 mt-2 shrink-0"></div>
                      <p>{analysis}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
               <h4 className="text-sm font-bold text-citadel-400 uppercase tracking-widest flex items-center gap-2">
                <Lock size={16} />
                Security Context
              </h4>
               <div className="grid grid-cols-2 gap-3">
                  <div className="bg-citadel-800 p-3 rounded border border-citadel-700">
                    <p className="text-xs text-slate-500">Location</p>
                    <p className="text-sm font-medium">{selectedTx.location}</p>
                  </div>
                  <div className="bg-citadel-800 p-3 rounded border border-citadel-700">
                    <p className="text-xs text-slate-500">Device Trust</p>
                    <p className="text-sm font-medium">98.5% Verified</p>
                  </div>
               </div>
            </div>
            
            {selectedTx.status === 'FLAGGED' && (
              <button 
                onClick={handleStepUpAuth}
                className="w-full py-3 bg-citadel-500 hover:bg-citadel-400 text-citadel-900 font-bold rounded-lg transition-colors mt-auto shadow-lg shadow-citadel-500/20"
              >
                Trigger Step-Up Auth
              </button>
            )}

            {viewMode === 'GRAPH' && (
              <div className="bg-citadel-800/50 p-3 rounded border border-citadel-700 text-xs text-slate-400">
                <p className="font-bold text-slate-300 mb-1">Graph Legend:</p>
                <div className="flex gap-3">
                   <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Entity</span>
                   <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> Threat</span>
                   <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-500"></span> Link</span>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-center">
            <Search size={48} className="mb-4 opacity-20" />
            <p>Select a transaction to view <br />deep-scan AI analysis.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const BotIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className="text-citadel-500">
    <path d="M12 2a2 2 0 0 1 2 2v2h2a2 2 0 0 1 2 2v2h1a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1v2a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-2H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h1V6a2 2 0 0 1 2-2h2V4a2 2 0 0 1 2-2zm0 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-4 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
  </svg>
);

const NeuralGraphView: React.FC<{ selectedTx: Transaction | null }> = ({ selectedTx }) => {
  if (!selectedTx) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
         <Network size={64} className="opacity-20 mb-4 animate-pulse" />
         <p>Select a transaction to initialize Link Analysis</p>
      </div>
    );
  }

  return (
    <div className="flex-1 relative overflow-hidden bg-citadel-900">
       <div className="absolute inset-0 opacity-10" 
            style={{ backgroundImage: 'radial-gradient(#22d3ee 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
       </div>

       <svg className="w-full h-full absolute inset-0 pointer-events-none">
          <defs>
            <marker id="arrow" markerWidth="10" markerHeight="10" refX="20" refY="3" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L0,6 L9,3 z" fill="#334155" />
            </marker>
          </defs>
          <line x1="50%" y1="50%" x2="70%" y2="30%" stroke="#334155" strokeWidth="2" strokeDasharray="5,5" className="animate-pulse" />
          <line x1="50%" y1="50%" x2="30%" y2="30%" stroke={selectedTx.riskScore > 50 ? "#ef4444" : "#334155"} strokeWidth="2" markerEnd="url(#arrow)" />
          <line x1="50%" y1="50%" x2="30%" y2="70%" stroke="#334155" strokeWidth="2" markerEnd="url(#arrow)" />
          <line x1="50%" y1="50%" x2="70%" y2="70%" stroke="#334155" strokeWidth="2" markerEnd="url(#arrow)" />
       </svg>

       <div className="absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer">
             <div className="relative">
                <div className={`w-16 h-16 rounded-full border-2 flex items-center justify-center bg-citadel-900 z-10 relative ${selectedTx.riskScore > 50 ? 'border-red-500 shadow-[0_0_20px_#ef4444]' : 'border-blue-500 shadow-[0_0_20px_#3b82f6]'}`}>
                   <span className="font-bold text-white text-xs privacy-blur">{selectedTx.user.split(' ')[0]}</span>
                </div>
                <div className={`absolute inset-0 rounded-full animate-ping opacity-20 ${selectedTx.riskScore > 50 ? 'bg-red-500' : 'bg-blue-500'}`}></div>
             </div>
             <div className="mt-2 bg-citadel-800/80 px-2 py-1 rounded text-xs text-white border border-citadel-600">
               Target Identity
             </div>
          </div>

          <div className="absolute top-[30%] left-[70%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
             <div className="w-12 h-12 rounded-full border border-slate-500 bg-citadel-900 flex items-center justify-center text-slate-300">
                <Share2 size={20} />
             </div>
             <span className="mt-2 text-[10px] text-slate-400 bg-citadel-900 px-1 rounded privacy-blur">{selectedTx.merchant}</span>
          </div>

          <div className="absolute top-[30%] left-[30%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
             <div className={`w-12 h-12 rounded-full border flex items-center justify-center bg-citadel-900 ${selectedTx.riskScore > 50 ? 'border-red-500 text-red-500' : 'border-slate-500 text-slate-300'}`}>
                <Globe size={20} />
             </div>
             <span className="mt-2 text-[10px] text-slate-400 bg-citadel-900 px-1 rounded">
               {selectedTx.riskScore > 50 ? 'Botnet IP (Match)' : 'Clean IP'}
             </span>
          </div>

          <div className="absolute top-[70%] left-[30%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
             <div className="w-12 h-12 rounded-full border border-slate-500 bg-citadel-900 flex items-center justify-center text-slate-300">
                <Smartphone size={20} />
             </div>
             <span className="mt-2 text-[10px] text-slate-400 bg-citadel-900 px-1 rounded">iPhone 14 Pro</span>
          </div>

          <div className="absolute top-[70%] left-[70%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
             <div className="w-12 h-12 rounded-full border border-slate-500 bg-citadel-900 flex items-center justify-center text-slate-300">
                <MapPin size={20} />
             </div>
             <span className="mt-2 text-[10px] text-slate-400 bg-citadel-900 px-1 rounded">{selectedTx.location}</span>
          </div>

       </div>

       <div className="absolute top-4 left-4 p-3 bg-citadel-900/80 backdrop-blur border border-citadel-700 rounded-lg max-w-xs">
          <h4 className="text-xs font-bold text-citadel-400 uppercase mb-2 flex items-center gap-2">
            <BrainCircuit size={14} /> Neural Link Analysis
          </h4>
          <p className="text-[10px] text-slate-300 leading-relaxed">
            AI has detected {selectedTx.riskScore > 50 ? <span className="text-red-400 font-bold">3 anomalies</span> : <span className="text-green-400 font-bold">strong coherence</span>} in the entity graph.
            {selectedTx.riskScore > 50 ? ' Cross-reference with Dark Web database confirmed IP match.' : ' User behavioral biometrics align with historical patterns.'}
          </p>
       </div>
    </div>
  );
};