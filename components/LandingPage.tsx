
import React from 'react';
import { Shield, Cpu, Globe, ArrowRight, Lock, Activity } from 'lucide-react';

interface LandingPageProps {
  onLaunch: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLaunch }) => {
  return (
    <div className="min-h-screen bg-citadel-900 text-white font-sans relative overflow-hidden flex flex-col">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.8),rgba(15,23,42,0.9)),url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.15),transparent_70%)]"></div>
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-citadel-900 to-transparent"></div>

      {/* Nav */}
      <nav className="relative z-10 p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-citadel-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            <Shield className="text-citadel-900 w-6 h-6" />
          </div>
          <span className="font-bold text-xl tracking-tight">CITADEL <span className="text-citadel-400 font-light">AI</span></span>
        </div>
        <div className="flex items-center gap-4">
           <span className="text-xs font-mono text-slate-400 hidden md:block">SECURE CONNECTION: ENCRYPTED</span>
           <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        </div>
      </nav>

      {/* Hero Content */}
      <main className="relative z-10 flex-1 flex flex-col justify-center items-center text-center px-4 max-w-5xl mx-auto mt-10 md:mt-0">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-citadel-500/30 bg-citadel-500/10 text-citadel-300 text-xs font-bold mb-6 animate-in slide-in-from-bottom duration-700">
          <Cpu size={12} /> POWERED BY GEMINI 3 PRO
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 animate-in slide-in-from-bottom duration-700 delay-100">
          The Future of <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-citadel-400 to-blue-500">Banking Security</span>
        </h1>
        
        <p className="text-lg text-slate-400 max-w-2xl mb-10 leading-relaxed animate-in slide-in-from-bottom duration-700 delay-200">
          Project Citadel is an autonomous SOC platform that uses multimodal AI to neutralize financial threats, automate defense protocols, and share intelligence across a global banking mesh.
        </p>

        <button 
          onClick={onLaunch}
          className="group relative px-8 py-4 bg-citadel-500 hover:bg-citadel-400 text-citadel-900 text-lg font-bold rounded-xl shadow-[0_0_30px_rgba(6,182,212,0.4)] transition-all hover:scale-105 animate-in slide-in-from-bottom duration-700 delay-300 flex items-center gap-3"
        >
          <div className="absolute inset-0 rounded-xl bg-white/20 animate-pulse"></div>
          INITIALIZE SYSTEM <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </button>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 w-full animate-in slide-in-from-bottom duration-1000 delay-500">
           <FeatureCard 
             icon={Lock}
             title="Zero Trust Architecture"
             desc="Biometric identity verification and device integrity scans ensure only authorized access."
           />
           <FeatureCard 
             icon={Activity}
             title="Active Defense"
             desc="SOAR protocols automatically isolate threats and freeze assets in milliseconds, not hours."
           />
           <FeatureCard 
             icon={Globe}
             title="Global Immunity"
             desc="Decentralized threat sharing creates a collaborative shield for all connected banks."
           />
        </div>
      </main>

      <footer className="relative z-10 py-6 text-center text-slate-600 text-xs font-mono">
        PROJECT CITADEL v2.5.0 // ARCHITECTING TRUST
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) => (
  <div className="bg-citadel-800/50 backdrop-blur border border-citadel-700 p-6 rounded-xl text-left hover:border-citadel-500 transition-colors">
    <div className="w-10 h-10 bg-citadel-900 rounded-lg flex items-center justify-center border border-citadel-700 mb-4 text-citadel-400">
      <Icon size={20} />
    </div>
    <h3 className="font-bold text-white mb-2">{title}</h3>
    <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
  </div>
);
