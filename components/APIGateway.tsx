
import React, { useState, useEffect, useMemo } from 'react';
import { Server, Shield, Key, Activity, Lock, RefreshCw, Flame, ShieldCheck, Globe, Clock, Zap, AlertTriangle } from 'lucide-react';
import { APILog } from '../types';
import { generateAPILog } from '../services/mockData';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const APIGateway: React.FC = () => {
  const [logs, setLogs] = useState<APILog[]>([]);
  const [mtlsEnforced, setMtlsEnforced] = useState(true);
  const [wafRules, setWafRules] = useState({
    sqli: true,
    xss: true,
    bot: true,
    geo: false
  });
  
  // History state for the chart
  const [history, setHistory] = useState<{time: string, throughput: number}[]>([]);

  const metrics = useMemo(() => {
    if (logs.length === 0) return { avgLatency: 0, throughput: 0, blockRate: 0 };

    const totalLatency = logs.reduce((acc, log) => acc + parseInt(log.latency.replace('ms',''), 10), 0);
    const avgLatency = Math.floor(totalLatency / logs.length);

    const blockedCount = logs.filter(l => l.status === 403 || l.status === 429).length;
    const blockRate = Math.floor((blockedCount / logs.length) * 100);

    const throughput = Math.floor(logs.length * 1.5 + (Math.random() * 10));

    return { avgLatency, blockRate, throughput };
  }, [logs]);

  useEffect(() => {
    if (logs.length === 0) return;
    
    setHistory(prev => {
        const newPoint = {
            time: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' }),
            throughput: metrics.throughput
        };
        const newHistory = [...prev, newPoint];
        if (newHistory.length > 20) newHistory.shift();
        return newHistory;
    });
  }, [metrics.throughput]);

  useEffect(() => {
    setLogs(Array.from({ length: 8 }).map(generateAPILog));

    const interval = setInterval(() => {
      setLogs(prev => {
        const newLog = generateAPILog();
        let bypassDetected = false;
        
        if (newLog.flagged && newLog.wafRule) {
           let blocked = false;
           if (newLog.wafRule.includes('SQLi') && wafRules.sqli) blocked = true;
           else if (newLog.wafRule.includes('XSS') && wafRules.xss) blocked = true;
           else if (newLog.wafRule.includes('Bot') && wafRules.bot) blocked = true;
           else if (newLog.wafRule.includes('Geo') && wafRules.geo) blocked = true;
           else if (newLog.wafRule.includes('RateLimit')) blocked = true;
           
           if (!blocked) {
             newLog.status = 200;
             newLog.flagged = false;
             newLog.source = `(WAF BYPASS) ${newLog.source}`;
             bypassDetected = true;
           }
        }

        if (!mtlsEnforced && newLog.encryption === 'Unencrypted') {
           if (newLog.flagged === false && !bypassDetected) { 
             newLog.status = 200; 
           }
        } else if (mtlsEnforced && newLog.encryption === 'Unencrypted') {
           newLog.status = 403;
           newLog.flagged = true;
           newLog.wafRule = 'mTLS-Policy-Violation';
        }

        const updated = [newLog, ...prev].slice(0, 50);
        return updated;
      });
    }, 1200);

    return () => clearInterval(interval);
  }, [wafRules, mtlsEnforced]);

  const toggleWafRule = (rule: keyof typeof wafRules) => {
    setWafRules(prev => ({ ...prev, [rule]: !prev[rule] }));
  };

  return (
    <div className="h-[calc(100vh-140px)] grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
      
      {/* Column 1: Control Panel & Status */}
      <div className="lg:col-span-1 space-y-6 flex flex-col">
        
        {/* Status Card */}
        <div className="bg-citadel-800 border border-citadel-700 rounded-xl p-6 shadow-lg">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-citadel-900 rounded-full flex items-center justify-center border border-citadel-600 shadow-inner">
               <Server className="text-citadel-500 w-6 h-6" />
            </div>
            <div>
               <h2 className="text-xl font-bold text-white">Citadel Gateway</h2>
               <div className="flex items-center gap-2">
                 <span className={`w-2 h-2 rounded-full ${mtlsEnforced ? 'bg-green-500' : 'bg-amber-500'} animate-pulse`}></span>
                 <span className={`text-xs font-mono ${mtlsEnforced ? 'text-green-400' : 'text-amber-400'}`}>
                   {mtlsEnforced ? 'OPERATIONAL' : 'DEGRADED SECURITY'}
                 </span>
               </div>
            </div>
          </div>
          
          <div className="space-y-4">
             <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Uptime</span>
                <span className="text-white font-mono">99.999%</span>
             </div>
             <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Active Sessions</span>
                <span className="text-white font-mono">14,203</span>
             </div>
             <div className="w-full bg-citadel-900 rounded-full h-2 overflow-hidden">
                <div className="bg-green-500 h-full w-[45%]"></div>
             </div>
             <p className="text-xs text-slate-500 text-right">Load Capacity: 45%</p>
          </div>
        </div>

        {/* WAF Configuration */}
        <div className="flex-1 bg-citadel-800 border border-citadel-700 rounded-xl p-6 overflow-hidden flex flex-col">
           <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Flame className="text-orange-500" size={20} />
                WAF Config
              </h3>
              <span className="text-xs bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-1 rounded font-mono">
                v2.1.0 (OWASP)
              </span>
           </div>
           
           <div className="space-y-3">
              {/* Rule Toggles */}
              <div className="flex items-center justify-between p-3 bg-citadel-900 rounded-lg border border-citadel-700">
                 <div>
                    <h4 className="text-sm font-bold text-slate-200">SQL Injection</h4>
                    <p className="text-xs text-slate-500">Block common SQL patterns</p>
                 </div>
                 <button 
                   onClick={() => toggleWafRule('sqli')}
                   className={`w-10 h-5 rounded-full p-0.5 transition-colors ${wafRules.sqli ? 'bg-orange-500' : 'bg-slate-600'}`}
                 >
                   <div className={`w-4 h-4 rounded-full bg-white transition-transform ${wafRules.sqli ? 'translate-x-5' : 'translate-x-0'}`}></div>
                 </button>
              </div>

              <div className="flex items-center justify-between p-3 bg-citadel-900 rounded-lg border border-citadel-700">
                 <div>
                    <h4 className="text-sm font-bold text-slate-200">XSS Protection</h4>
                    <p className="text-xs text-slate-500">Filter script tags/payloads</p>
                 </div>
                 <button 
                   onClick={() => toggleWafRule('xss')}
                   className={`w-10 h-5 rounded-full p-0.5 transition-colors ${wafRules.xss ? 'bg-orange-500' : 'bg-slate-600'}`}
                 >
                   <div className={`w-4 h-4 rounded-full bg-white transition-transform ${wafRules.xss ? 'translate-x-5' : 'translate-x-0'}`}></div>
                 </button>
              </div>

              <div className="flex items-center justify-between p-3 bg-citadel-900 rounded-lg border border-citadel-700">
                 <div>
                    <h4 className="text-sm font-bold text-slate-200">Bot Mitigation</h4>
                    <p className="text-xs text-slate-500">Challenge unknown UAs</p>
                 </div>
                 <button 
                   onClick={() => toggleWafRule('bot')}
                   className={`w-10 h-5 rounded-full p-0.5 transition-colors ${wafRules.bot ? 'bg-orange-500' : 'bg-slate-600'}`}
                 >
                   <div className={`w-4 h-4 rounded-full bg-white transition-transform ${wafRules.bot ? 'translate-x-5' : 'translate-x-0'}`}></div>
                 </button>
              </div>

              <div className="flex items-center justify-between p-3 bg-citadel-900 rounded-lg border border-citadel-700">
                 <div>
                    <h4 className="text-sm font-bold text-slate-200">Geo-Blocking</h4>
                    <p className="text-xs text-slate-500">Block High-Risk Regions</p>
                 </div>
                 <button 
                   onClick={() => toggleWafRule('geo')}
                   className={`w-10 h-5 rounded-full p-0.5 transition-colors ${wafRules.geo ? 'bg-orange-500' : 'bg-slate-600'}`}
                 >
                   <div className={`w-4 h-4 rounded-full bg-white transition-transform ${wafRules.geo ? 'translate-x-5' : 'translate-x-0'}`}></div>
                 </button>
              </div>

              <div className="mt-4 pt-4 border-t border-citadel-700 flex items-center justify-between opacity-75">
                 <div className="flex items-center gap-2">
                    <ShieldCheck size={16} className="text-blue-400" />
                    <span className="text-sm text-slate-300">mTLS Enforcement</span>
                 </div>
                 <button 
                   onClick={() => setMtlsEnforced(!mtlsEnforced)}
                   className={`text-xs font-bold transition-colors ${mtlsEnforced ? 'text-green-400' : 'text-slate-500'}`}
                 >
                    {mtlsEnforced ? 'ENABLED' : 'DISABLED'}
                 </button>
              </div>
           </div>

           <div className="mt-auto pt-6 border-t border-citadel-700">
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">Key Management (HSM)</h4>
              <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
                 <span className="flex items-center gap-1"><Key size={12}/> Current Key ID:</span>
                 <span className="font-mono text-citadel-400">0x4F...9A21</span>
              </div>
              <button className="w-full py-2 bg-citadel-700 hover:bg-citadel-600 text-slate-200 text-xs font-bold rounded flex items-center justify-center gap-2 transition-colors">
                <RefreshCw size={12} /> Rotate Encryption Keys
              </button>
           </div>
        </div>
      </div>

      {/* Column 2 & 3: Traffic Monitor & Logs */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        
        {/* Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
           {/* Latency */}
           <div className="bg-citadel-800 border border-citadel-700 p-4 rounded-xl shadow-lg flex items-center justify-between">
              <div>
                 <p className="text-xs text-slate-400 mb-1">Avg Response Time</p>
                 <h4 className={`text-2xl font-bold font-mono ${metrics.avgLatency > 100 ? 'text-amber-400' : 'text-white'}`}>
                    {metrics.avgLatency}<span className="text-sm text-slate-500">ms</span>
                 </h4>
              </div>
              <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/20 text-blue-400">
                 <Clock size={20} />
              </div>
           </div>

           {/* Throughput */}
           <div className="bg-citadel-800 border border-citadel-700 p-4 rounded-xl shadow-lg flex items-center justify-between">
              <div>
                 <p className="text-xs text-slate-400 mb-1">Throughput</p>
                 <h4 className="text-2xl font-bold font-mono text-white">
                    {metrics.throughput}<span className="text-sm text-slate-500">rpm</span>
                 </h4>
              </div>
              <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/20 text-purple-400">
                 <Zap size={20} />
              </div>
           </div>

           {/* WAF Effectiveness */}
           <div className="bg-citadel-800 border border-citadel-700 p-4 rounded-xl shadow-lg flex items-center justify-between">
              <div>
                 <p className="text-xs text-slate-400 mb-1">WAF Block Rate</p>
                 <h4 className={`text-2xl font-bold font-mono ${metrics.blockRate > 50 ? 'text-red-400' : 'text-white'}`}>
                    {metrics.blockRate}<span className="text-sm text-slate-500">%</span>
                 </h4>
              </div>
              <div className="p-3 bg-orange-500/10 rounded-lg border border-orange-500/20 text-orange-400">
                 <ShieldCheck size={20} />
              </div>
           </div>
        </div>

        {/* Live Throughput Chart & Visual Tunnel */}
        <div className="h-48 flex gap-6">
            {/* Chart */}
            <div className="flex-1 bg-citadel-800 border border-citadel-700 rounded-xl overflow-hidden p-4 relative">
                <h4 className="text-xs font-bold text-slate-400 absolute top-4 left-4 z-10">Live Throughput (RPM)</h4>
                <div className="absolute inset-0 top-8">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={history}>
                            <defs>
                                <linearGradient id="colorTput" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }} 
                                itemStyle={{ color: '#a78bfa' }}
                            />
                            <Area type="monotone" dataKey="throughput" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorTput)" isAnimationActive={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Visual Tunnel Monitor */}
            <div className="flex-1 bg-citadel-800 border border-citadel-700 rounded-xl relative overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 bg-citadel-900/50"></div>
                
                {/* Left Node (Bank) */}
                <div className="z-10 flex flex-col items-center gap-2 absolute left-6">
                <div className="w-12 h-12 bg-citadel-700 rounded-lg flex items-center justify-center border border-citadel-500 shadow-lg shadow-citadel-500/20">
                    <Globe className="text-white" size={24} />
                </div>
                <span className="text-[10px] font-bold text-slate-400">External</span>
                </div>

                {/* Right Node (Citadel) */}
                <div className="z-10 flex flex-col items-center gap-2 absolute right-6">
                <div className="w-12 h-12 bg-citadel-700 rounded-lg flex items-center justify-center border border-citadel-500 shadow-lg shadow-citadel-500/20">
                    <Shield className="text-white" size={24} />
                </div>
                <span className="text-[10px] font-bold text-slate-400">Citadel</span>
                </div>

                {/* Connection Line */}
                <div className={`absolute w-[60%] h-1 ${mtlsEnforced ? 'bg-citadel-700' : 'bg-red-900/50'}`}></div>
                
                {/* Animated Packets */}
                <div className="absolute w-[60%] flex items-center justify-between px-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-[ping_1.5s_linear_infinite] shadow-[0_0_10px_#10b981]"></div>
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-[ping_2s_linear_infinite_0.5s] shadow-[0_0_10px_#3b82f6]"></div>
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-[ping_1.8s_linear_infinite_0.2s] shadow-[0_0_10px_#8b5cf6]"></div>
                </div>

                {/* Encryption Badge */}
                <div className={`absolute top-4 backdrop-blur border px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 transition-colors ${mtlsEnforced ? 'bg-citadel-900/80 border-citadel-500 text-citadel-400' : 'bg-red-900/80 border-red-500 text-red-200'}`}>
                <Lock size={10} /> {mtlsEnforced ? 'TLS 1.3' : 'UNSECURED'}
                </div>
            </div>
        </div>

        {/* Live Logs */}
        <div className="flex-1 bg-citadel-900 border border-citadel-700 rounded-xl flex flex-col overflow-hidden shadow-inner shadow-black/50">
           <div className="p-3 bg-citadel-800 border-b border-citadel-700 flex justify-between items-center">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
                 <Activity size={16} className="text-citadel-500" />
                 Live API Traffic Stream
              </div>
              <div className="flex gap-2 text-[10px]">
                 <span className="flex items-center gap-1 text-green-400"><span className="w-2 h-2 rounded-full bg-green-500"></span> 200 OK</span>
                 <span className="flex items-center gap-1 text-red-400"><span className="w-2 h-2 rounded-full bg-red-500"></span> BLOCKED</span>
              </div>
           </div>

           <div className="flex-1 overflow-y-auto p-0 font-mono text-sm relative">
              <table className="w-full text-left">
                 <thead className="bg-citadel-900 sticky top-0 text-xs text-slate-500 uppercase z-10">
                    <tr>
                       <th className="px-4 py-2 font-medium">Time</th>
                       <th className="px-4 py-2 font-medium">Method</th>
                       <th className="px-4 py-2 font-medium">Endpoint</th>
                       <th className="px-4 py-2 font-medium">Source</th>
                       <th className="px-4 py-2 font-medium">Status</th>
                       <th className="px-4 py-2 font-medium">WAF Rule / Sec</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-citadel-800">
                    {logs.map((log) => (
                       <tr key={log.id} className={`hover:bg-white/5 transition-colors ${log.flagged ? 'bg-red-500/5' : ''}`}>
                          <td className="px-4 py-2 text-slate-400 text-xs whitespace-nowrap">{log.timestamp.toLocaleTimeString()}</td>
                          <td className="px-4 py-2">
                             <span className={`text-[10px] font-bold px-1 rounded ${
                                log.method === 'GET' ? 'bg-blue-500/20 text-blue-400' :
                                log.method === 'POST' ? 'bg-green-500/20 text-green-400' :
                                log.method === 'DELETE' ? 'bg-red-500/20 text-red-400' :
                                'bg-purple-500/20 text-purple-400'
                             }`}>
                                {log.method}
                             </span>
                          </td>
                          <td className="px-4 py-2 text-slate-300 text-xs truncate max-w-[150px]">{log.endpoint}</td>
                          <td className="px-4 py-2 text-slate-500 text-xs truncate max-w-[120px]">{log.source}</td>
                          <td className="px-4 py-2">
                             <span className={`text-xs font-bold ${log.status === 200 ? 'text-green-500' : 'text-red-500'}`}>
                                {log.status}
                             </span>
                          </td>
                          <td className="px-4 py-2">
                             {log.flagged ? (
                                <span className="flex items-center gap-1 text-red-400 text-xs font-bold">
                                   <Flame size={10} /> {log.wafRule || 'BLOCKED'}
                                </span>
                             ) : log.source.includes('BYPASS') ? (
                                <span className="flex items-center gap-1 text-amber-400 text-xs font-bold animate-pulse">
                                   <AlertTriangle size={10} /> BYPASSED
                                </span>
                             ) : (
                                <span className="flex items-center gap-1 text-green-500 text-xs opacity-70">
                                   <Lock size={10} /> Allowed
                                </span>
                             )}
                          </td>
                       </tr>
                    ))}
                 </tbody>
              </table>
              <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-citadel-900 to-transparent pointer-events-none"></div>
           </div>
        </div>

      </div>
    </div>
  );
};
