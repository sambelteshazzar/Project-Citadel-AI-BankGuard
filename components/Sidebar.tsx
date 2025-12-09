
import React, { useEffect, useState } from 'react';
import { ViewState } from '../types';
import { Shield, LayoutDashboard, Activity, FileText, Settings, GraduationCap, Globe, Network, Bot, X, CreditCard, Wifi, WifiOff, Cpu } from 'lucide-react';
import { CitadelAPI } from '../services/api';
import { config } from '../config';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, isOpen, onClose }) => {
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    // Initial Check
    CitadelAPI.checkHealth().then(setIsOnline);

    // Poll every 10 seconds to check backend status
    const interval = setInterval(() => {
      CitadelAPI.checkHealth().then(setIsOnline);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: ViewState.DASHBOARD, label: 'Command Center', icon: LayoutDashboard },
    { id: ViewState.THREAT_MONITOR, label: 'Live Threat Stream', icon: Activity },
    { id: ViewState.SOAR, label: 'Sentinel Protocols', icon: Bot },
    { id: ViewState.TRANSACTIONS, label: 'Transaction Guard', icon: FileText },
    { id: ViewState.CARD_SENTINEL, label: 'Card Sentinel', icon: CreditCard },
    { id: ViewState.API_GATEWAY, label: 'API Gateway', icon: Network },
    { id: ViewState.INTEGRATIONS, label: 'Global Network', icon: Globe },
    { id: ViewState.EDUCATION, label: 'Security Coaching', icon: GraduationCap },
    { id: ViewState.SETTINGS, label: 'System Config', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 z-30 lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Sidebar Container */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-64 bg-citadel-900 border-r border-citadel-700 flex flex-col h-full shrink-0
        transform transition-transform duration-300 ease-in-out shadow-2xl lg:shadow-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 flex items-center justify-between border-b border-citadel-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-citadel-500 to-blue-600 flex items-center justify-center shadow-lg shadow-citadel-500/20">
              <Shield className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white leading-none">CITADEL</h1>
              <span className="text-xs text-citadel-500 font-semibold tracking-wider">AI BANKGUARD</span>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onChangeView(item.id);
                onClose(); // Close on mobile when clicked
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                currentView === item.id
                  ? 'bg-citadel-800 text-citadel-500 shadow-md border-l-2 border-citadel-500'
                  : 'text-slate-400 hover:bg-citadel-800/50 hover:text-slate-200'
              }`}
            >
              <item.icon className={`w-5 h-5 ${currentView === item.id ? 'animate-pulse' : ''}`} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-citadel-700">
          <div className="bg-citadel-800 rounded-lg p-3 text-xs border border-citadel-700/50">
            <div className="flex items-center justify-between mb-2">
               <div className="flex items-center gap-2 text-slate-300 font-bold">
                 {isOnline ? (
                   <>
                     <div className="relative">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <div className="absolute inset-0 w-2 h-2 rounded-full bg-green-500 blur-sm opacity-50"></div>
                     </div>
                     SYSTEM ONLINE
                   </>
                 ) : config.USE_MOCK_DATA ? (
                   <>
                     <div className="relative">
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                        <div className="absolute inset-0 w-2 h-2 rounded-full bg-blue-500 blur-sm opacity-50"></div>
                     </div>
                     VIRTUAL CORE ACTIVE
                   </>
                 ) : (
                   <>
                     <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                     DISCONNECTED
                   </>
                 )}
               </div>
               {isOnline ? <Wifi size={14} className="text-green-500"/> : config.USE_MOCK_DATA ? <Cpu size={14} className="text-blue-500"/> : <WifiOff size={14} className="text-amber-500"/>}
            </div>
            <div className="text-slate-500 font-mono flex flex-col gap-1">
              <span>{config.VERSION}</span>
              <span>Region: AWS-US-EAST-1</span>
              <span className="text-[10px] opacity-70">
                {isOnline ? 'Uplink: Node.js' : config.USE_MOCK_DATA ? 'Uplink: Simulated' : 'Uplink: Offline'}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
