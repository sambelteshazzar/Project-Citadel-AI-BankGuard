import React, { useState, useEffect, useRef } from 'react';
import { CreditCard as CreditCardType } from '../types';
import { CitadelAPI } from '../services/api';
import { CreditCard, Snowflake, Wifi, MapPin, Globe, ShieldAlert, RefreshCw, Lock, Unlock, ShoppingCart } from 'lucide-react';

export const CardSentinel: React.FC = () => {
  const [cards, setCards] = useState<CreditCardType[]>([]);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [rotatingCVV, setRotatingCVV] = useState<string>('•••');
  
  useEffect(() => {
    CitadelAPI.getCreditCards().then(data => {
      setCards(data);
      if (data.length > 0) setActiveCardId(data[0].id);
    });
  }, []);

  // Simulate Dynamic CVV Rotation every 5 seconds for demo
  useEffect(() => {
    const interval = setInterval(() => {
      setRotatingCVV(Math.floor(100 + Math.random() * 900).toString());
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleFreezeToggle = async (id: string) => {
    await CitadelAPI.toggleCardFreeze(id);
    setCards(prev => prev.map(c => 
      c.id === id ? { ...c, status: c.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE' } : c
    ));
  };

  const handleSettingToggle = (setting: keyof CreditCardType['settings']) => {
    if (!activeCardId) return;
    setCards(prev => prev.map(c => 
      c.id === activeCardId ? { 
        ...c, 
        settings: { ...c.settings, [setting]: !c.settings[setting] } 
      } : c
    ));
  };

  const handleReportLost = () => {
    if (confirm("Are you sure you want to permanently report this card as LOST? This action cannot be undone.")) {
      if (activeCardId) handleFreezeToggle(activeCardId); // Freeze first
      alert("Card reported lost. Replacement sequence initiated.");
    }
  };

  const activeCard = cards.find(c => c.id === activeCardId);

  return (
    <div className="h-[calc(100vh-140px)] p-6 max-w-7xl mx-auto animate-in fade-in duration-500 flex flex-col gap-8 overflow-y-auto">
      
      <div className="flex justify-between items-center shrink-0">
        <div>
           <h2 className="text-2xl font-bold text-white flex items-center gap-2">
             <CreditCard className="text-citadel-500" />
             Card Sentinel
           </h2>
           <p className="text-slate-400 mt-1">Manage payment instruments, dynamic security, and tokenization.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* LEFT: VISUAL CARD RENDERER */}
        <div className="flex flex-col items-center gap-8">
           {/* 3D Card Container */}
           <div className="perspective-1000 w-full max-w-md">
              <div className={`relative w-full aspect-[1.586] rounded-2xl p-8 text-white shadow-2xl transition-all duration-500 transform hover:scale-105 ${
                 activeCard?.status === 'FROZEN' 
                   ? 'bg-slate-800 grayscale border-2 border-slate-600' 
                   : 'bg-gradient-to-br from-citadel-900 via-citadel-800 to-citadel-900 border border-citadel-500/30'
              }`}>
                 {/* Card Background Effects */}
                 <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 50% 0%, #22d3ee 0%, transparent 50%)' }}></div>
                 <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
                 
                 {/* Content */}
                 <div className="relative z-10 h-full flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                       <CreditCard size={32} className="text-citadel-400" />
                       <Wifi size={24} className="rotate-90 text-slate-400" />
                    </div>
                    
                    <div className="space-y-4">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-8 bg-yellow-600/80 rounded flex items-center justify-center border border-yellow-400/30 shadow-inner">
                             <div className="w-8 h-5 border border-yellow-400/50 rounded-sm"></div>
                          </div>
                          <Wifi size={20} className="text-white/50" />
                       </div>
                       <p className="font-mono text-2xl tracking-widest text-shadow-lg privacy-blur">
                          {activeCard?.number || '•••• •••• •••• ••••'}
                       </p>
                    </div>

                    <div className="flex justify-between items-end">
                       <div>
                          <p className="text-[10px] text-slate-400 uppercase">Card Holder</p>
                          <p className="font-mono uppercase tracking-wide">{activeCard?.holder}</p>
                       </div>
                       <div className="text-right">
                          <p className="text-[10px] text-slate-400 uppercase">Valid Thru</p>
                          <p className="font-mono">{activeCard?.expiry}</p>
                       </div>
                    </div>
                 </div>
                 
                 {/* Frozen Overlay */}
                 {activeCard?.status === 'FROZEN' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-[2px] rounded-2xl z-20">
                       <div className="bg-slate-900/90 border border-slate-500 px-4 py-2 rounded-lg flex items-center gap-2 text-slate-300">
                          <Lock size={16} /> CARD FROZEN
                       </div>
                    </div>
                 )}
              </div>
           </div>
           
           {/* Card Selector Carousel */}
           <div className="flex gap-4 overflow-x-auto pb-2 w-full max-w-md justify-center">
              {cards.map(card => (
                 <button
                   key={card.id}
                   onClick={() => setActiveCardId(card.id)}
                   className={`w-16 h-10 rounded border transition-all ${
                      activeCardId === card.id ? 'bg-citadel-600 border-citadel-400 scale-110' : 'bg-citadel-800 border-citadel-700 opacity-50'
                   }`}
                 ></button>
              ))}
           </div>
        </div>

        {/* RIGHT: SECURITY CONTROLS */}
        <div className="space-y-6">
           
           {/* 1. Dynamic Security Code */}
           <div className="bg-citadel-800 border border-citadel-700 rounded-xl p-6 flex items-center justify-between">
              <div>
                 <h3 className="font-bold text-white flex items-center gap-2">
                    <RefreshCw className="text-citadel-500 animate-spin-slow" size={18} /> Dynamic CVV
                 </h3>
                 <p className="text-xs text-slate-400 mt-1">Code rotates every 60 seconds.</p>
              </div>
              <div className="flex flex-col items-end">
                 <div className="bg-black/40 border border-citadel-500/30 px-4 py-2 rounded-lg font-mono text-xl text-citadel-400 tracking-[0.2em] shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                    {rotatingCVV}
                 </div>
                 <div className="w-full bg-citadel-900 h-1 mt-2 rounded-full overflow-hidden">
                    <div className="h-full bg-citadel-500 animate-[loading_5s_linear_infinite]"></div>
                 </div>
              </div>
           </div>

           {/* 2. Main Actions */}
           <div className="grid grid-cols-2 gap-4">
              <button 
                 onClick={() => activeCard && handleFreezeToggle(activeCard.id)}
                 className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                    activeCard?.status === 'FROZEN' 
                      ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-500/20' 
                      : 'bg-citadel-800 border-citadel-700 text-slate-300 hover:border-blue-500 hover:text-white'
                 }`}
              >
                 {activeCard?.status === 'FROZEN' ? <Unlock size={24} /> : <Snowflake size={24} />}
                 <span className="font-bold text-sm">{activeCard?.status === 'FROZEN' ? 'Unfreeze Card' : 'Freeze Card'}</span>
              </button>
              
              <button 
                 onClick={handleReportLost}
                 className="p-4 bg-citadel-800 border border-citadel-700 rounded-xl flex flex-col items-center gap-2 text-slate-300 hover:bg-red-500/10 hover:border-red-500 hover:text-red-400 transition-colors"
              >
                 <ShieldAlert size={24} />
                 <span className="font-bold text-sm">Report Lost</span>
              </button>
           </div>

           {/* 3. Advanced Settings */}
           <div className="bg-citadel-800 border border-citadel-700 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-citadel-700 bg-citadel-900/50">
                 <h3 className="font-bold text-white text-sm">Security Protocols</h3>
              </div>
              <div className="divide-y divide-citadel-700">
                 <div 
                    onClick={() => handleSettingToggle('geoLock')}
                    className="p-4 flex justify-between items-center group cursor-pointer hover:bg-citadel-700/30"
                 >
                    <div className="flex items-center gap-3">
                       <MapPin className="text-citadel-500" size={18} />
                       <div>
                          <p className="text-sm font-bold text-slate-200">Geo-Locking</p>
                          <p className="text-[10px] text-slate-500">Only allow transactions near device</p>
                       </div>
                    </div>
                    <div className={`w-10 h-5 rounded-full relative transition-colors ${activeCard?.settings.geoLock ? 'bg-citadel-500' : 'bg-citadel-900 border border-citadel-600'}`}>
                       <div className={`absolute top-1 w-3 h-3 rounded-full shadow transition-all ${activeCard?.settings.geoLock ? 'right-1 bg-white' : 'left-1 bg-slate-500'}`}></div>
                    </div>
                 </div>

                 <div 
                    onClick={() => handleSettingToggle('international')}
                    className="p-4 flex justify-between items-center group cursor-pointer hover:bg-citadel-700/30"
                 >
                    <div className="flex items-center gap-3">
                       <Globe className="text-purple-500" size={18} />
                       <div>
                          <p className="text-sm font-bold text-slate-200">International Use</p>
                          <p className="text-[10px] text-slate-500">Allow foreign currency charges</p>
                       </div>
                    </div>
                    <div className={`w-10 h-5 rounded-full relative transition-colors ${activeCard?.settings.international ? 'bg-citadel-500' : 'bg-citadel-900 border border-citadel-600'}`}>
                       <div className={`absolute top-1 w-3 h-3 rounded-full shadow transition-all ${activeCard?.settings.international ? 'right-1 bg-white' : 'left-1 bg-slate-500'}`}></div>
                    </div>
                 </div>

                 <div 
                    onClick={() => handleSettingToggle('onlinePayments')}
                    className="p-4 flex justify-between items-center group cursor-pointer hover:bg-citadel-700/30"
                 >
                    <div className="flex items-center gap-3">
                       <ShoppingCart className="text-blue-500" size={18} />
                       <div>
                          <p className="text-sm font-bold text-slate-200">Online Payments</p>
                          <p className="text-[10px] text-slate-500">Allow Card-Not-Present transactions</p>
                       </div>
                    </div>
                    <div className={`w-10 h-5 rounded-full relative transition-colors ${activeCard?.settings.onlinePayments ? 'bg-citadel-500' : 'bg-citadel-900 border border-citadel-600'}`}>
                       <div className={`absolute top-1 w-3 h-3 rounded-full shadow transition-all ${activeCard?.settings.onlinePayments ? 'right-1 bg-white' : 'left-1 bg-slate-500'}`}></div>
                    </div>
                 </div>
              </div>
           </div>

        </div>
      </div>
    </div>
  );
};