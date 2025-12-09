import React, { useState } from 'react';
import { educationModules } from '../services/mockData';
import { EducationModule } from '../types';
import { Award, BookOpen, Check, BrainCircuit, Play, Clock, Star, X, Trophy, Shield, Zap, ChevronRight, ChevronLeft } from 'lucide-react';

export const EducationHub: React.FC = () => {
  const [activeModule, setActiveModule] = useState<EducationModule | null>(null);
  const [showDrillModal, setShowDrillModal] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const TOTAL_STEPS = 5;
  
  // Stats Calculation
  const totalXP = educationModules.reduce((acc, curr) => curr.completed ? acc + curr.xp : acc, 0);
  const nextLevelXP = 2500;
  const progress = (totalXP / nextLevelXP) * 100;
  const level = Math.floor(totalXP / 1000) + 1;

  const handleStartModule = (module: EducationModule) => {
    setActiveModule(module);
    setCurrentStep(1);
  };

  const closeModule = () => {
    setActiveModule(null);
  };

  const handleNextStep = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(prev => prev + 1);
    } else {
      alert("Module Completed! +XP Earned");
      closeModule();
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto animate-in fade-in duration-500 pb-20">
      
      {/* 1. Gamification Header */}
      <div className="bg-citadel-800 border border-citadel-700 rounded-xl p-6 mb-8 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-64 h-64 bg-citadel-500 rounded-full blur-[100px] opacity-10 pointer-events-none"></div>
         
         <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
            {/* Avatar & Level */}
            <div className="flex flex-col items-center">
               <div className="w-24 h-24 rounded-full border-4 border-citadel-500 bg-citadel-900 flex items-center justify-center relative shadow-lg shadow-citadel-500/20">
                  <Shield size={40} className="text-white" />
                  <div className="absolute -bottom-2 bg-citadel-500 text-citadel-900 font-bold px-3 py-1 rounded-full text-xs border border-citadel-400">
                    LVL {level}
                  </div>
               </div>
               <p className="text-slate-300 font-bold mt-3">Security Officer</p>
               <p className="text-xs text-slate-500">Clearance: Level 4</p>
            </div>

            {/* Progress Stats */}
            <div className="flex-1 w-full">
               <div className="flex justify-between items-end mb-2">
                 <div>
                    <h2 className="text-2xl font-bold text-white">Security Coaching Hub</h2>
                    <p className="text-slate-400 text-sm">Complete modules to earn XP and unlock advanced protocols.</p>
                 </div>
                 <div className="text-right">
                    <p className="text-2xl font-bold text-citadel-400">{totalXP} <span className="text-sm text-slate-500">/ {nextLevelXP} XP</span></p>
                    <p className="text-xs text-slate-500 uppercase tracking-widest">Next Rank: Cyber Sentinel</p>
                 </div>
               </div>
               
               {/* Progress Bar */}
               <div className="h-4 bg-citadel-900 rounded-full border border-citadel-700 overflow-hidden relative">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-citadel-500 transition-all duration-1000" 
                    style={{ width: `${progress}%` }}
                  >
                     <div className="absolute inset-0 bg-white/20 animate-[pulse_2s_infinite]"></div>
                  </div>
               </div>
            </div>

            {/* Recent Badge */}
            <div className="hidden lg:flex flex-col items-center bg-citadel-900 p-4 rounded-lg border border-citadel-700/50">
               <p className="text-xs text-slate-500 mb-2 uppercase">Latest Award</p>
               <Award size={32} className="text-amber-500 mb-1" />
               <p className="text-xs font-bold text-amber-400">Shield Initiate</p>
            </div>
         </div>
      </div>

      {/* 2. Modules Grid */}
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
         <BookOpen size={20} className="text-citadel-500" /> 
         Active Training Modules
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {educationModules.map((module) => (
          <div key={module.id} className="bg-citadel-800 border border-citadel-700 rounded-xl p-6 flex flex-col hover:border-citadel-500 transition-colors group relative overflow-hidden">
            {/* Background Icon Watermark */}
            <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110">
               <Shield size={120} />
            </div>

            <div className="flex justify-between items-start mb-4 relative z-10">
               <div className={`p-3 rounded-lg ${module.completed ? 'bg-green-500/10 text-green-500' : 'bg-citadel-900 text-citadel-500'}`}>
                  {module.completed ? <Check size={24} /> : <BookOpen size={24} />}
               </div>
               <span className="bg-citadel-900 text-slate-400 text-xs px-2 py-1 rounded border border-citadel-700 flex items-center gap-1">
                  <Clock size={12} /> {module.duration}
               </span>
            </div>
            
            <div className="mb-6 relative z-10">
               <h3 className="text-xl font-bold text-white mb-2 leading-tight">{module.title}</h3>
               <p className="text-slate-400 text-sm line-clamp-2">{module.description}</p>
            </div>
            
            <div className="mt-auto pt-4 border-t border-citadel-700 flex items-center justify-between relative z-10">
              <span className="text-xs text-amber-400 flex items-center gap-1 font-bold">
                <Star size={14} className="fill-amber-400" />
                {module.xp} XP
              </span>
              <button 
                onClick={() => handleStartModule(module)}
                className={`text-sm font-bold px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  module.completed 
                    ? 'bg-citadel-700 text-slate-300 hover:bg-citadel-600' 
                    : 'bg-citadel-500 text-citadel-900 hover:bg-citadel-400 shadow-lg shadow-citadel-500/20'
                }`}
              >
                {module.completed ? 'Review' : 'Start Module'} <Play size={14} />
              </button>
            </div>
          </div>
        ))}

        {/* AI Generator Card */}
        <div className="bg-gradient-to-br from-citadel-800 to-purple-900/40 border border-dashed border-citadel-500/50 rounded-xl p-6 flex flex-col items-center justify-center text-center relative group">
           <div className="w-14 h-14 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center mb-4 animate-pulse group-hover:scale-110 transition-transform">
             <BrainCircuit size={28} />
           </div>
           <h3 className="text-lg font-bold text-white">AI Drill Generator</h3>
           <p className="text-xs text-slate-400 mt-2 mb-6 max-w-[200px]">
             Use Bolt AI to generate custom phishing scenarios tailored for specific departments.
           </p>
           <button 
             onClick={() => setShowDrillModal(true)}
             className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold rounded-lg transition-colors shadow-lg shadow-purple-500/30 flex items-center gap-2"
           >
             <Zap size={14} /> Generate New Drill
           </button>
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* 1. Module Player Modal */}
      {activeModule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-citadel-900/90 backdrop-blur-sm animate-in fade-in duration-200">
           <div className="bg-citadel-800 w-full max-w-4xl h-[600px] rounded-xl border border-citadel-600 shadow-2xl flex flex-col overflow-hidden relative">
              
              {/* Modal Header */}
              <div className="p-4 border-b border-citadel-700 flex justify-between items-center bg-citadel-900">
                 <div className="flex items-center gap-3">
                    <div className="p-2 bg-citadel-800 rounded text-citadel-500 border border-citadel-700">
                       <BookOpen size={20} />
                    </div>
                    <div>
                       <h3 className="text-white font-bold">{activeModule.title}</h3>
                       <p className="text-xs text-slate-400">Interactive Training Session</p>
                    </div>
                 </div>
                 <button onClick={closeModule} className="p-2 hover:bg-citadel-800 rounded text-slate-400 hover:text-white transition-colors">
                    <X size={24} />
                 </button>
              </div>

              {/* Modal Content (Simulated Player) */}
              <div className="flex-1 bg-black/50 relative flex items-center justify-center group">
                 {/* Video Placeholder */}
                 <div className="text-center">
                    <div className="w-20 h-20 bg-citadel-500/20 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-sm border border-citadel-500/50 cursor-pointer hover:scale-110 transition-transform shadow-[0_0_30px_rgba(6,182,212,0.3)]">
                       <Play size={40} className="text-citadel-400 ml-2" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Part {currentStep}: {currentStep === 1 ? 'Identifying Vectors' : currentStep === 2 ? 'Analysis Protocols' : 'Defense Strategy'}</h2>
                    <p className="text-slate-400">Click to resume interactive video playback...</p>
                 </div>

                 {/* Progress Bar Bottom */}
                 <div className="absolute bottom-0 left-0 w-full h-1 bg-citadel-900">
                    <div 
                      className="h-full bg-citadel-500 transition-all duration-500" 
                      style={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }}
                    ></div>
                 </div>
              </div>

              {/* Modal Footer Controls */}
              <div className="p-4 border-t border-citadel-700 bg-citadel-900 flex justify-between items-center">
                 <div className="text-xs text-slate-500">
                    Step {currentStep} of {TOTAL_STEPS}
                 </div>
                 <div className="flex gap-3">
                    <button 
                      onClick={handlePrevStep}
                      disabled={currentStep === 1}
                      className="px-4 py-2 text-slate-400 hover:text-white font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                    >
                      <ChevronLeft size={16} /> Previous
                    </button>
                    <button 
                      onClick={handleNextStep}
                      className="px-6 py-2 bg-citadel-500 hover:bg-citadel-400 text-citadel-900 font-bold rounded-lg text-sm flex items-center gap-2 transition-colors"
                    >
                       {currentStep === TOTAL_STEPS ? 'Finish Module' : 'Next Lesson'} <ChevronRight size={16} />
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* 2. AI Drill Generator Modal */}
      {showDrillModal && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-citadel-900/90 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-citadel-800 w-full max-w-lg rounded-xl border border-citadel-600 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
               <div className="p-6 border-b border-citadel-700 bg-gradient-to-r from-purple-900/50 to-citadel-900">
                  <div className="flex justify-between items-start">
                     <div className="flex items-center gap-3">
                        <div className="p-3 bg-purple-500/20 rounded-lg text-purple-400 border border-purple-500/30">
                           <BrainCircuit size={24} />
                        </div>
                        <div>
                           <h3 className="text-xl font-bold text-white">Configure AI Simulation</h3>
                           <p className="text-xs text-purple-200">Generative Adversarial Network (GAN) Drill</p>
                        </div>
                     </div>
                     <button onClick={() => setShowDrillModal(false)} className="text-slate-400 hover:text-white"><X size={20}/></button>
                  </div>
               </div>
               
               <div className="p-6 space-y-4">
                  <div>
                     <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Target Department</label>
                     <select className="w-full bg-citadel-900 border border-citadel-600 rounded-lg p-3 text-sm text-white focus:border-purple-500 focus:outline-none">
                        <option>Finance & Accounting (High Risk)</option>
                        <option>Human Resources</option>
                        <option>IT & DevOps</option>
                        <option>Executive Leadership</option>
                     </select>
                  </div>

                  <div>
                     <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Attack Vector Difficulty</label>
                     <div className="grid grid-cols-3 gap-3">
                        <button className="p-2 border border-citadel-600 rounded bg-citadel-900 text-slate-300 hover:border-green-500 text-xs font-bold">Standard</button>
                        <button className="p-2 border border-purple-500 bg-purple-500/10 text-purple-400 text-xs font-bold ring-1 ring-purple-500">Advanced</button>
                        <button className="p-2 border border-citadel-600 rounded bg-citadel-900 text-slate-300 hover:border-red-500 text-xs font-bold">Spear Phishing</button>
                     </div>
                  </div>

                  <div>
                     <label className="block text-xs font-bold text-slate-400 uppercase mb-2">AI Context Prompt</label>
                     <textarea 
                        className="w-full bg-citadel-900 border border-citadel-600 rounded-lg p-3 text-sm text-slate-300 focus:border-purple-500 focus:outline-none h-24 resize-none"
                        placeholder="e.g. Simulate an urgent wire transfer request from the CFO using deepfake audio context..."
                     ></textarea>
                  </div>
               </div>

               <div className="p-6 border-t border-citadel-700 bg-citadel-900/50 flex justify-end gap-3">
                  <button onClick={() => setShowDrillModal(false)} className="px-4 py-2 text-slate-400 hover:text-white font-bold text-sm">Cancel</button>
                  <button onClick={() => setShowDrillModal(false)} className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg text-sm flex items-center gap-2 shadow-lg shadow-purple-600/20">
                     <Zap size={16} /> Generate & Deploy
                  </button>
               </div>
            </div>
         </div>
      )}

    </div>
  );
};