import React, { useEffect, useState, useRef, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { ShieldCheck, Zap, AlertTriangle, Lock, Loader2, Globe, Activity, FileText, Sparkles, AlertOctagon, Power, Anchor, Eye, Check, Users, Server, Wifi } from 'lucide-react';
import { CitadelAPI } from '../services/api';
import { GeminiService } from '../services/gemini';

interface StatCardProps {
  label: string;
  value: string | number;
  sub: string;
  icon: React.ElementType;
  color: string;
  blurValue?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, sub, icon: Icon, color, blurValue }) => (
  <div className="bg-citadel-800 border border-citadel-700 rounded-xl shadow-lg relative overflow-hidden group hover:border-citadel-600 transition-all">
    {/* Clean Top Accent Line instead of Blob */}
    <div className={`absolute top-0 left-0 w-full h-1 ${color}`}></div>
    
    <div className="p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-slate-400 text-sm font-medium">{label}</p>
          <h3 className={`text-3xl font-bold text-white mt-1 tracking-tight ${blurValue ? 'privacy-blur' : ''}`}>{value}</h3>
        </div>
        {/* Subtle Icon Background */}
        <div className={`p-3 rounded-lg ${color.replace('bg-', 'bg-')}/10 border border-white/5 ${color.replace('bg-', 'text-')}`}>
          <Icon size={24} />
        </div>
      </div>
      <p className="text-xs text-slate-500 font-mono flex items-center gap-2">
        {sub.includes('+') ? (
           <span className="text-green-400 font-bold">{sub.split(' ')[0]}</span>
        ) : sub.includes('Low') || sub.includes('Active') || sub.includes('High') ? (
           <span className="text-emerald-400 font-bold">{sub.split(' ')[0]}</span>
        ) : (
           <span className="text-slate-400">{sub.split(' ')[0]}</span>
        )}
        <span className="opacity-70">{sub.split(' ').slice(1).join(' ')}</span>
      </p>
    </div>
  </div>
);

// Interactive Node with Simulated Live Metrics
const MapNode = ({ x, y, label, baseLatency, baseLoad, delay, warning }: { x: string, y: string, label: string, baseLatency: number, baseLoad: number, delay: string, warning?: boolean }) => {
    // Simulate real-time fluctuations
    const [latency, setLatency] = useState(baseLatency);
    const [load, setLoad] = useState(baseLoad);

    useEffect(() => {
        const interval = setInterval(() => {
            // Random fluctuation +/- 5
            setLatency(l => Math.max(10, l + Math.floor(Math.random() * 10) - 5));
            setLoad(l => Math.min(100, Math.max(0, l + Math.floor(Math.random() * 6) - 3)));
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="absolute group/node z-20" style={{ top: y, left: x }}>
            {/* Ping Animation */}
            <div className={`absolute -inset-6 rounded-full blur-xl opacity-0 group-hover/node:opacity-100 transition-opacity duration-500 ${warning ? 'bg-red-500/30' : 'bg-citadel-500/30'}`}></div>
            
            {/* Node Dot */}
            <div className="relative cursor-pointer">
                 <div className={`w-3 h-3 rounded-full shadow-[0_0_15px_currentColor] animate-pulse ${warning ? 'bg-red-500 text-red-500' : 'bg-citadel-400 text-citadel-400'}`} style={{ animationDelay: delay }}></div>
                 <div className={`absolute -inset-1 rounded-full border opacity-50 ${warning ? 'border-red-500' : 'border-citadel-400'} animate-ping`} style={{ animationDuration: '3s' }}></div>
            </div>

            {/* Label (Always visible for clarity) */}
            <div className="absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap opacity-70 group-hover/node:opacity-100 transition-opacity pointer-events-none">
                <span className={`text-[9px] font-bold font-mono px-1.5 py-0.5 rounded border ${warning ? 'bg-red-900/50 border-red-500/50 text-red-300' : 'bg-citadel-900/80 border-citadel-500/30 text-citadel-300'}`}>
                    {label.split(' ')[1]}
                </span>
            </div>

            {/* HUD Tooltip (On Hover) */}
            <div className="absolute left-6 top-[-10px] bg-citadel-900/95 border border-citadel-500/30 p-3 rounded-lg backdrop-blur-xl opacity-0 group-hover/node:opacity-100 transition-all duration-200 z-30 min-w-[160px] pointer-events-none shadow-[0_0_30px_rgba(0,0,0,0.5)] scale-90 group-hover/node:scale-100 origin-left">
               {/* Header */}
               <div className={`text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-2 pb-2 border-b border-white/10 ${warning ? 'text-red-400' : 'text-citadel-400'}`}>
                  {warning ? <AlertOctagon size={12}/> : <Server size={12}/>} {label}
               </div>
               
               {/* Metrics */}
               <div className="space-y-2 font-mono">
                   <div className="flex justify-between text-[10px] text-slate-300 items-center">
                       <span className="flex items-center gap-1.5"><Activity size={10} className="text-slate-500"/> Latency</span> 
                       <span className={latency > 100 ? 'text-amber-400' : 'text-green-400'}>{latency}ms</span>
                   </div>
                   <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                        <div className={`h-full ${latency > 100 ? 'bg-amber-500' : 'bg-green-500'}`} style={{ width: `${Math.min(100, latency/2)}%` }}></div>
                   </div>

                   <div className="flex justify-between text-[10px] text-slate-300 items-center">
                       <span className="flex items-center gap-1.5"><Wifi size={10} className="text-slate-500"/> Load</span> 
                       <span className="text-blue-400">{load}%</span>
                   </div>
                   <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                        <div className="bg-blue-500 h-full" style={{ width: `${load}%` }}></div>
                   </div>

                   <div className="flex justify-between text-[10px] text-slate-300 pt-1 border-t border-white/5">
                       <span>Status</span> 
                       <span className={warning ? 'text-red-400 font-bold animate-pulse' : 'text-green-400'}>{warning ? 'THREAT DETECTED' : 'SECURE'}</span>
                   </div>
               </div>

               {/* Decorator */}
               <div className={`absolute left-0 top-3 w-[2px] h-6 ${warning ? 'bg-red-500' : 'bg-citadel-500'}`}></div>
            </div>
        </div>
    );
}

// Professional Vector-Based Map
const GlobalGridMap = () => (
  <div className="relative w-full h-full bg-[#0B1121] overflow-hidden rounded-lg select-none group border border-citadel-700/50 shadow-inner">
     {/* 1. Holographic Mesh Background */}
     <div className="absolute inset-0 opacity-10" 
          style={{ 
            backgroundImage: 'radial-gradient(circle, #334155 1px, transparent 1px)', 
            backgroundSize: '30px 30px' 
          }}>
     </div>
     <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"></div>
     
     {/* Dynamic background glow */}
     <div className="absolute inset-0 bg-radial-gradient from-citadel-900/0 via-citadel-900/50 to-citadel-900/80 pointer-events-none"></div>

     {/* 2. World Map Vector */}
     <svg className="w-full h-full absolute inset-0 pointer-events-none text-slate-700" preserveAspectRatio="none" viewBox="0 0 1000 500">
        <defs>
           <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
             <feGaussianBlur stdDeviation="3" result="blur" />
             <feComposite in="SourceGraphic" in2="blur" operator="over" />
           </filter>
           <linearGradient id="gradientLine" x1="0%" y1="0%" x2="100%" y2="0%">
             <stop offset="0%" stopColor="rgba(6,182,212,0)" />
             <stop offset="20%" stopColor="rgba(6,182,212,0.8)" />
             <stop offset="80%" stopColor="rgba(6,182,212,0.8)" />
             <stop offset="100%" stopColor="rgba(6,182,212,0)" />
           </linearGradient>
           <linearGradient id="gradientThreat" x1="0%" y1="0%" x2="100%" y2="0%">
             <stop offset="0%" stopColor="rgba(239,68,68,0)" />
             <stop offset="50%" stopColor="rgba(239,68,68,1)" />
             <stop offset="100%" stopColor="rgba(239,68,68,0)" />
           </linearGradient>
        </defs>
        
        {/* Simplified Geometric Continents with slightly more detail */}
        <g opacity="0.2" fill="currentColor">
             {/* North America */}
            <path d="M50,80 L250,50 L350,150 L300,300 L200,250 L100,200 Z" />
            {/* South America */}
            <path d="M220,260 L320,280 L350,450 L250,480 L200,350 Z" />
            {/* Europe/Asia/Africa Block - refined */}
            <path d="M400,80 L800,50 L900,150 L950,300 L800,450 L550,480 L450,300 L400,200 Z" />
            {/* Australia */}
            <path d="M800,350 L950,350 L920,450 L820,450 Z" />
        </g>
        
        {/* Connection Curves (Bezier) with dual lines for bandwidth visualization */}
        <g filter="url(#glow)">
            {/* US to EU (High Traffic) */}
            <path d="M250,150 Q400,50 550,150" stroke="url(#gradientLine)" strokeWidth="2" fill="none" strokeDasharray="10,10" className="animate-dash" />
            
            {/* EU to Asia */}
            <path d="M550,150 Q750,100 850,180" stroke="url(#gradientLine)" strokeWidth="2" fill="none" strokeDasharray="10,10" className="animate-dash" style={{ animationDuration: '4s' }} />
            
            {/* US to Africa */}
            <path d="M250,150 Q400,300 550,350" stroke="rgba(6,182,212,0.4)" strokeWidth="1" fill="none" strokeDasharray="4,4" className="animate-dash" style={{ animationDuration: '5s' }} />
            
            {/* Africa to EU */}
            <path d="M550,350 L550,150" stroke="rgba(6,182,212,0.4)" strokeWidth="1" fill="none" strokeDasharray="4,4" className="animate-dash" style={{ animationDuration: '6s' }} />

            {/* Asia to Australia */}
            <path d="M850,180 Q900,250 880,380" stroke="rgba(6,182,212,0.4)" strokeWidth="1" fill="none" strokeDasharray="4,4" />

            {/* THREAT VECTOR: Russia/China region to US */}
            <path d="M700,100 Q500,20 250,150" stroke="url(#gradientThreat)" strokeWidth="2" fill="none" strokeDasharray="5,5" className="animate-dash" style={{ animationDuration: '2s' }} />
        </g>
     </svg>

     {/* 3. Interactive Nodes with HUD Tooltips */}
     
     <MapNode x="25%" y="30%" label="AWS US-EAST" baseLatency={12} baseLoad={45} delay="0s" />
     <MapNode x="55%" y="30%" label="AWS EU-WEST" baseLatency={42} baseLoad={62} delay="0.5s" />
     <MapNode x="85%" y="36%" label="AWS AP-NORTH" baseLatency={112} baseLoad={38} delay="1s" warning />
     <MapNode x="55%" y="70%" label="AWS AF-SOUTH" baseLatency={89} baseLoad={21} delay="0.7s" />
     <MapNode x="88%" y="76%" label="AWS AU-EAST" baseLatency={145} baseLoad={15} delay="1.2s" />

     {/* 4. Radar Sweep Effect */}
     <div className="absolute inset-0 rounded-lg pointer-events-none overflow-hidden">
        <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-citadel-500/30 to-transparent absolute top-0 animate-scan opacity-50 blur-[1px]"></div>
     </div>

     {/* Legend */}
     <div className="absolute bottom-4 right-4 bg-citadel-900/90 backdrop-blur px-4 py-2 rounded-lg border border-citadel-700/50 pointer-events-none shadow-xl z-10">
       <div className="flex items-center gap-2 mb-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-citadel-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-citadel-500"></span>
          </span>
          <span className="text-xs font-bold text-white tracking-wider">SECURE GRID v2</span>
       </div>
       <div className="flex flex-col gap-1 text-[10px] text-slate-400 font-mono">
           <div className="flex justify-between gap-4"><span>Active Tunnels:</span> <span className="text-citadel-400">5</span></div>
           <div className="flex justify-between gap-4"><span>Threat Vectors:</span> <span className="text-red-400 animate-pulse">1 DETECTED</span></div>
       </div>
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  
  // AI Briefing State
  const [briefing, setBriefing] = useState<string | null>(null);
  const [generatingBriefing, setGeneratingBriefing] = useState(false);

  // Rapid Response State
  const [executingAction, setExecutingAction] = useState<string | null>(null);
  const [successAction, setSuccessAction] = useState<string | null>(null);

  // Refs for cleanup
  const isMounted = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isMounted.current = true;
    CitadelAPI.getDashboardStats()
      .then(stats => {
        if (isMounted.current) {
          setData(stats);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error("Dashboard failed to load:", err);
        if (isMounted.current) {
          setError(true);
          setLoading(false);
        }
      });
    return () => { 
      isMounted.current = false; 
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleGenerateBriefing = async () => {
    if (!data) return;
    setGeneratingBriefing(true);
    const report = await GeminiService.generateExecutiveBriefing(data);
    if (isMounted.current) {
      setBriefing(report);
      setGeneratingBriefing(false);
    }
  };

  const handleRapidResponse = async (action: string) => {
    if (executingAction) return;
    setExecutingAction(action);
    try {
        await CitadelAPI.executeRapidResponse(action);
        if (isMounted.current) {
          setSuccessAction(action);
          timeoutRef.current = setTimeout(() => {
            if (isMounted.current) setSuccessAction(null);
          }, 3000);
        }
    } catch (e) {
        console.error("Action failed", e);
    } finally {
        if (isMounted.current) setExecutingAction(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center flex-col">
        <Loader2 size={40} className="text-citadel-500 animate-spin mb-4" />
        <span className="text-slate-400 font-mono text-sm">Initializing Command Center...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex h-full items-center justify-center flex-col text-slate-500">
        <AlertTriangle size={40} className="mb-4 opacity-50" />
        <span className="text-sm font-mono">System Offline. Check Backend Connection.</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      
      {/* 1. Rapid Response Console & AI Briefing */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Rapid Response Actions */}
        <div className="lg:col-span-1 bg-citadel-800 border border-citadel-700 rounded-xl p-6 shadow-lg flex flex-col justify-between">
           <div>
             <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
               <Zap size={16} className="text-citadel-500" /> Rapid Response Console
             </h3>
             <div className="grid grid-cols-2 gap-3">
               <button 
                 onClick={() => handleRapidResponse('System Lockdown')}
                 disabled={!!executingAction}
                 className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex flex-col items-center justify-center gap-2 hover:bg-red-500/20 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
               >
                  <div className="p-2 bg-red-500/20 rounded-full text-red-500 group-hover:scale-110 transition-transform">
                     {executingAction === 'System Lockdown' ? <Loader2 className="animate-spin" size={20} /> : successAction === 'System Lockdown' ? <Check size={20} /> : <AlertOctagon size={20} />}
                  </div>
                  <span className="text-xs font-bold text-red-400">{successAction === 'System Lockdown' ? 'LOCKED' : 'System Lockdown'}</span>
               </button>

               <button 
                 onClick={() => handleRapidResponse('Deploy Decoys')}
                 disabled={!!executingAction}
                 className="p-3 bg-citadel-900 border border-citadel-700 rounded-lg flex flex-col items-center justify-center gap-2 hover:border-citadel-500 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
               >
                  <div className="p-2 bg-citadel-800 rounded-full text-citadel-400 group-hover:scale-110 transition-transform">
                     {executingAction === 'Deploy Decoys' ? <Loader2 className="animate-spin" size={20} /> : successAction === 'Deploy Decoys' ? <Check size={20} /> : <Anchor size={20} />}
                  </div>
                  <span className="text-xs font-bold text-slate-300">{successAction === 'Deploy Decoys' ? 'DEPLOYED' : 'Deploy Decoys'}</span>
               </button>

               <button 
                 onClick={() => handleRapidResponse('Deep Scan')}
                 disabled={!!executingAction}
                 className="p-3 bg-citadel-900 border border-citadel-700 rounded-lg flex flex-col items-center justify-center gap-2 hover:border-citadel-500 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
               >
                  <div className="p-2 bg-citadel-800 rounded-full text-citadel-400 group-hover:scale-110 transition-transform">
                     {executingAction === 'Deep Scan' ? <Loader2 className="animate-spin" size={20} /> : successAction === 'Deep Scan' ? <Check size={20} /> : <Eye size={20} />}
                  </div>
                  <span className="text-xs font-bold text-slate-300">{successAction === 'Deep Scan' ? 'SCANNING' : 'Deep Scan'}</span>
               </button>

               <button 
                 onClick={() => handleRapidResponse('Reboot Node')}
                 disabled={!!executingAction}
                 className="p-3 bg-citadel-900 border border-citadel-700 rounded-lg flex flex-col items-center justify-center gap-2 hover:border-citadel-500 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
               >
                  <div className="p-2 bg-citadel-800 rounded-full text-citadel-400 group-hover:scale-110 transition-transform">
                     {executingAction === 'Reboot Node' ? <Loader2 className="animate-spin" size={20} /> : successAction === 'Reboot Node' ? <Check size={20} /> : <Power size={20} />}
                  </div>
                  <span className="text-xs font-bold text-slate-300">{successAction === 'Reboot Node' ? 'REBOOTING' : 'Reboot Node'}</span>
               </button>
             </div>
           </div>
           <div className="mt-4 pt-4 border-t border-citadel-700">
             <div className="flex items-center gap-2 text-xs text-slate-500">
               <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
               Automated Defense Systems: ONLINE
             </div>
           </div>
        </div>

        {/* AI Briefing */}
        <div className="lg:col-span-2 bg-gradient-to-r from-citadel-900 to-citadel-800 border border-citadel-700 rounded-xl p-1 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-citadel-500"></div>
           <div className="p-6 h-full flex flex-col">
              <div className="flex justify-between items-start mb-4">
                 <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                       <Sparkles className="text-purple-400" size={20} />
                       Citadel Intelligence Briefing
                    </h3>
                    <p className="text-sm text-slate-400">Gemini 3 Pro Strategic Analysis</p>
                 </div>
                 <button 
                    onClick={handleGenerateBriefing}
                    disabled={generatingBriefing}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-2 shadow-lg shadow-purple-500/20 disabled:opacity-50"
                 >
                    {generatingBriefing ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}
                    {generatingBriefing ? 'Synthesizing...' : 'Generate Daily Report'}
                 </button>
              </div>

              {briefing ? (
                 <div className="bg-black/20 rounded-lg p-4 border border-white/5 animate-in fade-in slide-in-from-top-2 flex-1 overflow-y-auto max-h-[200px]">
                    <div className="flex gap-4">
                       <div className="min-w-[40px] pt-1">
                          <div className="w-8 h-8 rounded bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
                             <Activity size={16} className="text-purple-400" />
                          </div>
                       </div>
                       <div className="prose prose-invert prose-sm max-w-none text-slate-300 privacy-blur">
                          {briefing.split('\n').map((line, i) => (
                             <p key={i} className="mb-2 leading-relaxed">{line}</p>
                          ))}
                       </div>
                    </div>
                 </div>
              ) : (
                 <div className="flex-1 bg-citadel-900/50 rounded-lg border border-dashed border-citadel-700 flex flex-col items-center justify-center text-slate-500">
                    <Activity size={32} className="mb-2 opacity-50" />
                    <p className="text-sm">No briefing generated for this session.</p>
                 </div>
              )}
           </div>
        </div>
      </div>

      {/* 2. Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {data.cards.map((card: any, idx: number) => (
          <StatCard 
            key={idx}
            label={card.label} 
            value={card.value} 
            sub={card.sub} 
            icon={card.icon} 
            color={card.color} 
            blurValue={idx === 0 || idx === 1} // Blur 'Threats Neutralized' and 'Active Monitoring' numbers
          />
        ))}
        {/* NEW: Global Immunity Metric */}
        <StatCard 
           label="Global Network Immunity" 
           value="High" 
           sub="Active: 12 Partner Nodes" 
           icon={Users} 
           color="bg-purple-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Global Map */}
        <div className="lg:col-span-2 bg-citadel-800 border border-citadel-700 rounded-xl p-6 shadow-lg flex flex-col">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Globe className="text-citadel-500" size={20} />
            Global Connectivity & Threat Vector Map
          </h3>
          <div className="flex-1 min-h-[300px] border border-citadel-700 rounded-lg overflow-hidden relative">
            <GlobalGridMap />
          </div>
        </div>

        {/* Threat Types Chart */}
        <div className="bg-citadel-800 border border-citadel-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
             <span className="w-2 h-6 bg-purple-500 rounded-sm"></span>
            Detected Threat Types
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.riskDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#334155" />
                <XAxis type="number" stroke="#94a3b8" />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" width={80} />
                <Tooltip 
                  cursor={{fill: '#1e293b'}}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {data.riskDistribution.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={['#ef4444', '#f59e0b', '#8b5cf6', '#06b6d4'][index % 4]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
    </div>
  );
};