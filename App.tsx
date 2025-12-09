
import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { ThreatMonitor } from './components/ThreatMonitor';
import { TransactionGuard } from './components/TransactionGuard';
import { EducationHub } from './components/EducationHub';
import { IntegrationsManager } from './components/IntegrationsManager';
import { Settings } from './components/Settings';
import { APIGateway } from './components/APIGateway';
import { SOARManager } from './components/SOARManager';
import { Login } from './components/Login';
import { GeminiAdvisor } from './components/GeminiAdvisor';
import { CardSentinel } from './components/CardSentinel';
import { LandingPage } from './components/LandingPage'; // NEW IMPORT
import { ViewState, NotificationItem, ThreatEvent, User as UserType } from './types';
import { CitadelAPI } from './services/api'; 
import { Bell, User, LogOut, Info, AlertTriangle, ShieldCheck, Menu, ShieldAlert, Eye, EyeOff, Cpu } from 'lucide-react';

const BootSequence = ({ onComplete }: { onComplete: () => void }) => {
  const [log, setLog] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const steps = [
      "Initializing Citadel Core v2.4.0...",
      "Loading Neural Engine (Gemini Pro 3)...",
      "Verifying Integrity of 14,203 Nodes...",
      "Establishing Secure Uplink to AWS-US-EAST...",
      "Mounting Immutable Ledger...",
      "Decrypting Security Shards...",
      "Activating Zero Trust Protocol...",
      "SYSTEM READY."
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) {
        setLog(prev => [...prev, steps[i]]);
        setProgress(((i + 1) / steps.length) * 100);
        i++;
      } else {
        clearInterval(interval);
        setTimeout(onComplete, 800);
      }
    }, 400);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono flex flex-col items-center justify-center p-8 relative overflow-hidden">
       {/* Retro Scanline */}
       <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%] pointer-events-none"></div>
       <div className="w-full max-w-lg z-20">
          <div className="flex items-center gap-4 mb-6 text-citadel-400">
             <Cpu size={48} className="animate-pulse" />
             <h1 className="text-3xl font-bold tracking-widest">CITADEL<span className="text-white">OS</span></h1>
          </div>
          
          <div className="bg-black/50 border border-green-900/50 p-6 rounded-lg h-64 overflow-hidden shadow-[0_0_20px_rgba(0,255,0,0.1)] flex flex-col mb-6">
             {log.map((line, idx) => (
               <div key={idx} className="mb-2 text-sm flex items-center gap-2">
                 <span className="opacity-50">{new Date().toLocaleTimeString().split(' ')[0]}</span>
                 <span>{'>'} {line}</span>
                 {idx === log.length - 1 && idx !== 7 && <span className="animate-pulse">_</span>}
               </div>
             ))}
          </div>

          <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden border border-gray-800">
             <div className="h-full bg-green-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-2 uppercase">
             <span>Boot Sequence</span>
             <span>{Math.round(progress)}%</span>
          </div>
       </div>
    </div>
  );
};

const App: React.FC = () => {
  // Initialize state based on localStorage to prevent flash of boot sequence on refresh
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem('citadel_token');
  });
  
  // Restore user from local storage
  const [currentUser, setCurrentUser] = useState<UserType | null>(() => {
      const stored = localStorage.getItem('citadel_user');
      return stored ? JSON.parse(stored) : null;
  });

  const [hasLaunched, setHasLaunched] = useState(() => {
    return !!localStorage.getItem('citadel_token');
  });

  const [isBooting, setIsBooting] = useState(true);

  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [securityState, setSecurityState] = useState<'NORMAL' | 'ELEVATED' | 'CRITICAL'>('NORMAL');
  const threatTimestamps = useRef<number[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notificationsRef = useRef<NotificationItem[]>([]);

  useEffect(() => {
    notificationsRef.current = notifications;
  }, [notifications]);

  useEffect(() => {
    if (isAuthenticated) {
      CitadelAPI.getNotifications().then(data => {
        setNotifications(data);
        setUnreadCount(data.filter(n => !n.read).length);
      });

      const unsubscribe = CitadelAPI.subscribeToThreats((threats: ThreatEvent[]) => {
        const now = Date.now();
        threats.forEach(() => threatTimestamps.current.push(now));
        // Calculate Velocity (threats per 5 seconds)
        threatTimestamps.current = threatTimestamps.current.filter(t => now - t < 5000);
        const velocity = threatTimestamps.current.length;
        
        // Define DEFCON Levels
        if (velocity > 10) setSecurityState('CRITICAL');
        else if (velocity > 4) setSecurityState('ELEVATED');
        else setSecurityState('NORMAL');

        const criticalThreat = threats.find(t => 
          (t.type.includes('SQL Injection') || t.type.includes('DDoS') || t.type.includes('Ransomware')) &&
          t.actionTaken !== 'NEUTRALIZED'
        );
        
        const isDuplicate = notificationsRef.current.length > 0 && notificationsRef.current[0].message.includes(criticalThreat?.ip || '');

        if ((criticalThreat || velocity > 10) && !isDuplicate) { 
           const newNotification: NotificationItem = {
             id: Math.random().toString(36).substring(7),
             title: velocity > 10 ? 'MASSIVE VOLUMETRIC ATTACK' : 'CRITICAL THREAT DETECTED',
             message: velocity > 10
               ? `Velocity Spike: ${velocity} threats/5s. DEFCON 1 Imminent.` 
               : `${criticalThreat?.type} detected from origin ${criticalThreat?.origin} (${criticalThreat?.ip})`,
             time: 'Just now',
             type: 'ALERT',
             read: false
           };
           setNotifications(prev => [newNotification, ...prev]);
           setUnreadCount(prev => prev + 1);
        }
      });
      return () => unsubscribe();
    }
  }, [isAuthenticated]);

  const handleLaunch = () => {
    setHasLaunched(true);
  };

  const handleLoginSuccess = (user: UserType) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('citadel_token');
    localStorage.removeItem('citadel_user');
    setIsAuthenticated(false);
    setCurrentUser(null);
    setHasLaunched(false); 
    setIsBooting(true); 
    setCurrentView(ViewState.DASHBOARD);
  };

  const handleMarkAsRead = (id: string) => {
    CitadelAPI.markNotificationRead(id).then(() => {
       setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
       setUnreadCount(prev => Math.max(0, prev - 1));
    });
  };

  const handleViewActivityLog = () => {
    setCurrentView(ViewState.THREAT_MONITOR);
    setIsNotificationsOpen(false);
    setIsSidebarOpen(false);
  };

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD: return <Dashboard />;
      case ViewState.THREAT_MONITOR: return <ThreatMonitor />;
      case ViewState.TRANSACTIONS: return <TransactionGuard />;
      case ViewState.CARD_SENTINEL: return <CardSentinel />;
      case ViewState.API_GATEWAY: return <APIGateway />;
      case ViewState.EDUCATION: return <EducationHub />;
      case ViewState.INTEGRATIONS: return <IntegrationsManager />;
      case ViewState.SETTINGS: return <Settings />;
      case ViewState.SOAR: return <SOARManager />;
      default: return <Dashboard />;
    }
  };

  if (!hasLaunched && !isAuthenticated) {
    return <LandingPage onLaunch={handleLaunch} />;
  }

  if (isBooting && !isAuthenticated) {
    return <BootSequence onComplete={() => setIsBooting(false)} />;
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLoginSuccess} />;
  }

  return (
    <div className={`flex h-screen bg-citadel-900 text-slate-100 font-sans overflow-hidden animate-in fade-in duration-700 ${privacyMode ? 'privacy-mode' : ''}`}>
      <Sidebar currentView={currentView} onChangeView={(view) => { setCurrentView(view); }} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <header className={`h-16 border-b transition-colors duration-500 flex items-center justify-between px-4 md:px-6 shrink-0 z-30 relative ${
           securityState === 'CRITICAL' ? 'bg-red-950/50 border-red-500/30' : 
           securityState === 'ELEVATED' ? 'bg-amber-950/30 border-amber-500/20' : 
           'bg-citadel-900/80 border-citadel-700'
        } backdrop-blur`}>
          
          <div className="flex items-center gap-3">
             <button className="lg:hidden text-slate-400 hover:text-white p-1" onClick={() => setIsSidebarOpen(true)}>
               <Menu size={24} />
             </button>
             <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-4">
               <h2 className="text-sm md:text-lg font-semibold text-white tracking-wide truncate max-w-[150px] md:max-w-none">
                 {currentView === ViewState.DASHBOARD ? 'COMMAND CENTER' : 
                  currentView.replace('_', ' ')}
               </h2>
               
               <button 
                  onClick={() => {
                    if (securityState === 'CRITICAL') {
                      threatTimestamps.current = [];
                      setSecurityState('NORMAL');
                      setNotifications(prev => [{ id: Math.random().toString(), title: 'DRILL COMPLETE', message: 'System returned to normal.', time: 'Just now', type: 'SUCCESS', read: false }, ...prev]);
                    } else {
                      CitadelAPI.triggerScenario('DDOS');
                    }
                  }}
                  className={`hidden md:flex items-center gap-2 border px-3 py-1 rounded-md transition-all duration-500 cursor-pointer hover:scale-105 active:scale-95 shadow-lg ${
                  securityState === 'CRITICAL' ? 'bg-red-500/10 border-red-500 text-red-500 shadow-red-500/20 animate-pulse' :
                  securityState === 'ELEVATED' ? 'bg-amber-500/10 border-amber-500 text-amber-500 shadow-amber-500/20' :
                  'bg-emerald-500/5 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10'
               }`}>
                  {securityState === 'CRITICAL' ? <ShieldAlert size={16} className="animate-bounce" /> : 
                   securityState === 'ELEVATED' ? <AlertTriangle size={16} /> : 
                   <ShieldCheck size={16} />}
                  <div className="flex flex-col items-start leading-none">
                    <span className="text-[10px] opacity-70 font-mono uppercase">System Level</span>
                    <span className="text-xs font-bold font-mono">
                      {securityState === 'CRITICAL' ? 'DEFCON 1: CRITICAL' : 
                       securityState === 'ELEVATED' ? 'DEFCON 3: ELEVATED' : 
                       'DEFCON 5: SECURE'}
                    </span>
                  </div>
               </button>
             </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4 relative">
            <button onClick={() => { setPrivacyMode(!privacyMode); }} className={`p-2 rounded-lg transition-colors hidden md:flex items-center gap-2 ${privacyMode ? 'bg-citadel-500 text-citadel-900' : 'bg-citadel-800 text-slate-400 hover:text-white'}`} title="Privacy Mode">
               {privacyMode ? <EyeOff size={18} /> : <Eye size={18} />}
               <span className="text-xs font-bold hidden xl:inline">{privacyMode ? 'PRIVACY ON' : 'PRIVACY OFF'}</span>
            </button>

            <div className="relative z-50">
              {isNotificationsOpen && <div className="fixed inset-0 z-40 bg-transparent cursor-default" onClick={() => setIsNotificationsOpen(false)}></div>}
              <button 
                className={`relative z-50 w-10 h-10 flex items-center justify-center rounded-lg transition-all duration-200 ${isNotificationsOpen ? 'text-citadel-400 bg-citadel-800 ring-2 ring-citadel-700 shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                onClick={(e) => { e.stopPropagation(); setIsNotificationsOpen(!isNotificationsOpen); }}
              >
                <div className="relative pointer-events-none">
                  <Bell size={20} className={unreadCount > 0 ? 'animate-bounce-short' : ''} />
                  {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-citadel-900 animate-pulse"></span>}
                </div>
              </button>

              {isNotificationsOpen && (
                <div className="absolute right-0 top-full mt-3 w-80 md:w-96 bg-citadel-800 border border-citadel-700 rounded-xl shadow-2xl z-50 overflow-hidden animate-scale-in origin-top-right ring-1 ring-black/20" onClick={(e) => e.stopPropagation()}>
                  <div className="p-3 border-b border-citadel-700 flex justify-between items-center bg-citadel-900/90 backdrop-blur">
                    <h3 className="font-bold text-sm text-white flex items-center gap-2"><Bell size={14} className="text-citadel-500"/> Notifications</h3>
                    <span className="text-[10px] font-bold bg-citadel-700 px-2 py-0.5 rounded text-slate-300">{unreadCount} Unread</span>
                  </div>
                  <div className="max-h-[350px] overflow-y-auto custom-scrollbar">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-slate-500 flex flex-col items-center"><Bell size={32} className="opacity-20 mb-2" /><p className="text-xs">All caught up</p></div>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} className={`p-4 border-b border-citadel-700/50 transition-colors cursor-pointer group relative ${n.read ? 'bg-citadel-800/50 opacity-60' : 'bg-citadel-700/10 hover:bg-citadel-700/20'}`} onClick={() => handleMarkAsRead(n.id)}>
                          <div className="flex items-start gap-3">
                            <div className={`mt-1 p-2 rounded-lg shrink-0 ${n.type === 'ALERT' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : n.type === 'SUCCESS' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}>
                              {n.type === 'ALERT' ? <AlertTriangle size={14} /> : n.type === 'SUCCESS' ? <ShieldCheck size={14} /> : <Info size={14} />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start mb-1">
                                <h4 className={`text-xs font-bold truncate pr-2 ${n.read ? 'text-slate-400' : 'text-white'}`}>{n.title}</h4>
                                <span className="text-[10px] text-slate-500 whitespace-nowrap">{n.time}</span>
                              </div>
                              <p className="text-xs text-slate-400 leading-relaxed break-words">{n.message}</p>
                            </div>
                            {!n.read && <div className="w-1.5 h-1.5 rounded-full bg-citadel-500 absolute top-4 right-2"></div>}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-3 bg-citadel-900 border-t border-citadel-700">
                    <button onClick={handleViewActivityLog} className="flex items-center justify-center gap-2 text-xs font-bold text-slate-400 hover:text-white w-full py-2 hover:bg-citadel-800 rounded transition-colors group">
                      View Full Activity Log <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="h-8 w-[1px] bg-citadel-700 mx-1 md:mx-2"></div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden md:block">
                <p className="text-sm font-medium text-white privacy-blur">
                  {currentUser ? currentUser.name : 'Officer Unknown'}
                </p>
                <p className="text-xs text-slate-500">
                  {currentUser ? `Role: ${currentUser.role}` : 'Access Restricted'}
                </p>
              </div>
              <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-citadel-700 border border-citadel-600 flex items-center justify-center text-slate-300 shadow-inner">
                <User size={18} />
              </div>
              <button onClick={handleLogout} className="ml-2 p-2 text-slate-500 hover:text-red-400 transition-colors hidden md:block" title="Secure Logout"><LogOut size={18} /></button>
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-4 md:p-6 relative">
          <div className="absolute inset-0 pointer-events-none opacity-5" style={{ backgroundImage: 'linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
          <div className="relative z-10 max-w-7xl mx-auto h-full">{renderContent()}</div>
        </div>
        <GeminiAdvisor />
      </main>
    </div>
  );
};

export default App;
