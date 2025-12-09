
import React, { useEffect, useState, useRef } from 'react';
import { ThreatEvent, ExternalIntel } from '../types';
import { CitadelAPI } from '../services/api';
import { ShieldAlert, Terminal, Activity, Globe, Radio, AlertOctagon } from 'lucide-react';

export const ThreatMonitor: React.FC = () => {
  const [threats, setThreats] = useState<ThreatEvent[]>([]);
  const [intelFeed, setIntelFeed] = useState<ExternalIntel[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    
    // 1. Fetch External Intel once (async)
    CitadelAPI.getExternalIntel().then(data => {
      if (isMounted.current) {
        setIntelFeed(data);
      }
    });

    // 2. Subscribe to Live Threat Stream from Backend
    const unsubscribe = CitadelAPI.subscribeToThreats((latestThreats) => {
      if (isMounted.current) {
        setThreats(latestThreats);
      }
    });

    return () => {
      isMounted.current = false;
      unsubscribe();
    };
  }, []);

  return (
    <div className="h-[calc(100vh-140px)] grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-500">
      
      {/* LEFT COLUMN: Visuals + External Intel */}
      <div className="lg:col-span-2 flex flex-col gap-6 h-full">
        
        {/* TOP: Visual Radar - INCREASED FLEX RATIO & SIZE */}
        <div className="flex-[4] bg-citadel-800 border border-citadel-700 rounded-xl p-1 relative overflow-hidden flex flex-col min-h-[400px]">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-citadel-500 to-transparent animate-pulse"></div>
          <div className="p-4 border-b border-citadel-700 flex justify-between items-center bg-citadel-900/50 z-10 relative">
             <h3 className="font-bold text-slate-100 flex items-center gap-2">
               <Activity className="w-5 h-5 text-citadel-500" />
               Global System Radar
             </h3>
             <span className="text-xs font-mono text-citadel-400 bg-citadel-900 px-2 py-1 rounded border border-citadel-700">LIVE FEED</span>
          </div>
          
          {/* Synthetic Map UI */}
          <div className="flex-1 relative bg-citadel-900 overflow-hidden flex items-center justify-center">
               {/* Radar Circles - Scaled Up for "Wow" Factor */}
               <div className="absolute w-[900px] h-[900px] border border-citadel-700/20 rounded-full animate-pulse"></div>
               <div className="absolute w-[650px] h-[650px] border border-citadel-700/40 rounded-full"></div>
               <div className="absolute w-[400px] h-[400px] border border-citadel-500/10 rounded-full shadow-[0_0_60px_rgba(6,182,212,0.1)]"></div>
               <div className="absolute w-[150px] h-[150px] border border-citadel-500/30 rounded-full bg-citadel-500/5"></div>
               
               {/* Rotating Scan Line - Scaled Up */}
               <div className="absolute w-[1000px] h-[1000px] animate-[spin_4s_linear_infinite]">
                  <div className="w-1/2 h-1 bg-gradient-to-r from-transparent via-citadel-500/20 to-citadel-500/80 absolute top-1/2 left-1/2 origin-left transform -translate-y-1/2 blur-sm"></div>
               </div>

               {/* Nodes (Positioned relatively to look good in the larger space) */}
               <div className="absolute top-[30%] left-[25%] group cursor-pointer z-10">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-ping absolute"></div>
                  <div className="w-3 h-3 bg-red-500 rounded-full relative shadow-[0_0_10px_#ef4444]"></div>
                  <div className="absolute left-4 top-0 bg-citadel-900/90 border border-red-500/50 px-2 py-1 text-[10px] w-32 hidden group-hover:block z-20 rounded backdrop-blur">
                    DDoS Detected: Node JP-4
                  </div>
               </div>

               <div className="absolute bottom-[35%] right-[25%] group cursor-pointer z-10">
                  <div className="w-2 h-2 bg-citadel-400 rounded-full relative shadow-[0_0_10px_#22d3ee]"></div>
                  <div className="absolute right-4 top-0 bg-citadel-900/90 border border-citadel-500/50 px-2 py-1 text-[10px] w-24 hidden group-hover:block z-20 rounded backdrop-blur text-right">
                    Node US-East Active
                  </div>
               </div>
               
               {/* Central HUD */}
               <div className="z-10 bg-citadel-800/80 backdrop-blur border border-citadel-600 px-6 py-3 rounded-lg text-center mt-48 shadow-2xl">
                  <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">System Status</p>
                  <p className="text-2xl font-bold text-citadel-400 flex items-center justify-center gap-2">
                    <ShieldAlert size={24} />
                    DEFCON 4
                  </p>
               </div>
          </div>
        </div>

        {/* BOTTOM: External Threat Intel Feed */}
        <div className="flex-[2] bg-citadel-800 border border-citadel-700 rounded-xl flex flex-col overflow-hidden">
          <div className="p-3 bg-gradient-to-r from-citadel-900 to-citadel-800 border-b border-citadel-700 flex justify-between items-center">
             <div className="flex items-center gap-2">
               <Globe className="w-5 h-5 text-blue-400" />
               <h3 className="font-bold text-slate-100">External Intelligence Feed</h3>
             </div>
             <div className="flex gap-2 text-[10px] uppercase font-bold text-slate-500">
               <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> Critical</span>
               <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"></span> High</span>
             </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-0">
             {intelFeed.map((intel) => (
               <div key={intel.id} className="p-4 border-b border-citadel-700 hover:bg-citadel-700/30 transition-colors group">
                 <div className="flex justify-between items-start mb-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                        intel.severity === 'CRITICAL' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 
                        intel.severity === 'HIGH' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 
                        'bg-blue-500/10 text-blue-500 border-blue-500/20'
                      }`}>
                        {intel.severity}
                      </span>
                      <span className="text-xs text-slate-400">{intel.source}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">{new Date(intel.timestamp).toLocaleTimeString()}</span>
                 </div>
                 
                 <div className="flex justify-between items-start">
                   <div>
                      <h4 className="text-sm font-semibold text-slate-200 group-hover:text-citadel-400 transition-colors">
                        {intel.title}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{intel.description}</p>
                   </div>
                   {intel.cveId && (
                     <div className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-300 font-mono border border-slate-700">
                       {intel.cveId}
                     </div>
                   )}
                 </div>
                 
                 <div className="mt-2 flex gap-2">
                   {intel.tags.map(tag => (
                     <span key={tag} className="text-[10px] text-slate-500">#{tag}</span>
                   ))}
                 </div>
               </div>
             ))}
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Internal System Log */}
      <div className="lg:col-span-1 bg-citadel-900 border border-citadel-700 rounded-xl flex flex-col font-mono text-sm shadow-inner shadow-black/50 h-full">
        <div className="p-3 bg-citadel-800 border-b border-citadel-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal size={16} className="text-slate-400" />
            <span className="text-slate-300 font-semibold">Internal System Logs</span>
          </div>
          <Radio size={14} className="text-green-500 animate-pulse" />
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-3" ref={scrollRef}>
          {threats.map((threat) => (
            <div key={threat.id} className="border-l-2 border-citadel-700 pl-3 py-1 hover:bg-white/5 transition-colors relative">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>{threat.timestamp.toLocaleTimeString()}</span>
                <span className="text-citadel-500 font-bold privacy-blur">{threat.ip}</span>
              </div>
              <div className="text-slate-200 text-xs">
                <span className="text-red-400 font-bold">[{threat.type.toUpperCase()}]</span>
                <br />
                Origin: {threat.origin}
              </div>
              <div className="text-[10px] mt-1 flex items-center gap-1">
                {threat.actionTaken === 'NEUTRALIZED' ? (
                  <span className="text-green-400 flex items-center gap-1"><AlertOctagon size={10} /> NEUTRALIZED</span>
                ) : (
                  <span className="text-yellow-400 flex items-center gap-1"><ShieldAlert size={10} /> ISOLATED</span>
                )}
              </div>
            </div>
          ))}
          <div className="text-xs text-slate-600 italic text-center pt-4">-- End of Live Buffer --</div>
        </div>
      </div>
    </div>
  );
};
