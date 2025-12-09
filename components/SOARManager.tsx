import React, { useState, useEffect, useRef } from 'react';
import { mockPlaybooks } from '../services/mockData';
import { Playbook } from '../types';
import { Bot, Play, Zap, Clock, ShieldCheck, User, MessageSquare, ArrowDown, Settings, Plus } from 'lucide-react';

export const SOARManager: React.FC = () => {
  const [selectedPlaybook, setSelectedPlaybook] = useState<Playbook>(mockPlaybooks[0]);
  const [simulating, setSimulating] = useState(false);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const simulationInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (simulationInterval.current) clearInterval(simulationInterval.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const runSimulation = () => {
    setSimulating(true);
    setActiveStep(null);
    
    // Sequence through steps
    let currentStep = 0;
    
    // Clear any existing interval
    if (simulationInterval.current) clearInterval(simulationInterval.current);

    simulationInterval.current = setInterval(() => {
      if (currentStep < selectedPlaybook.steps.length) {
        setActiveStep(selectedPlaybook.steps[currentStep].id);
        currentStep++;
      } else {
        if (simulationInterval.current) clearInterval(simulationInterval.current);
        timeoutRef.current = setTimeout(() => {
          setSimulating(false);
          setActiveStep(null);
        }, 1000);
      }
    }, 1200);
  };

  // Helper to determine progress state
  const currentStepIndex = activeStep !== null 
    ? selectedPlaybook.steps.findIndex(s => s.id === activeStep) 
    : -1;

  return (
    <div className="h-[calc(100vh-140px)] grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
      
      {/* Column 1: Playbook Library */}
      <div className="bg-citadel-800 border border-citadel-700 rounded-xl flex flex-col overflow-hidden">
        <div className="p-4 border-b border-citadel-700 bg-citadel-900/50 flex justify-between items-center">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Bot className="text-citadel-500" /> Sentinel Protocols
          </h2>
          <button className="p-1 hover:bg-citadel-700 rounded text-slate-400 hover:text-white transition-colors">
            <Plus size={18} />
          </button>
        </div>
        
        <div className="overflow-y-auto flex-1 p-2 space-y-2">
          {mockPlaybooks.map((pb) => (
            <div 
              key={pb.id}
              onClick={() => setSelectedPlaybook(pb)}
              className={`p-4 rounded-lg border cursor-pointer transition-all ${
                selectedPlaybook.id === pb.id 
                  ? 'bg-citadel-700 border-citadel-500 shadow-md' 
                  : 'bg-citadel-900/50 border-citadel-700 hover:border-citadel-600'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-slate-200 text-sm">{pb.name}</h3>
                <span className={`text-[10px] px-2 py-0.5 rounded border ${
                  pb.status === 'ACTIVE' 
                    ? 'bg-green-500/10 text-green-500 border-green-500/20' 
                    : 'bg-slate-500/10 text-slate-500 border-slate-500/20'
                }`}>
                  {pb.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-3 line-clamp-2">Trigger: {pb.trigger}</p>
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1"><Clock size={12}/> {pb.lastRun}</span>
                <span className="flex items-center gap-1"><Zap size={12} className="text-amber-500"/> {pb.successRate}% Success</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Column 2 & 3: Visual Flow & Execution */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        
        {/* Visualizer */}
        <div className="flex-1 bg-citadel-900 border border-citadel-700 rounded-xl relative overflow-hidden flex flex-col">
          <div className="p-4 border-b border-citadel-700 bg-citadel-800/50 flex justify-between items-center z-10">
            <div>
              <h3 className="text-xl font-bold text-white">{selectedPlaybook.name}</h3>
              <p className="text-sm text-slate-400">Automated Defense Logic Chain</p>
            </div>
            <button 
              onClick={runSimulation}
              disabled={simulating}
              className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all ${
                simulating 
                  ? 'bg-citadel-800 text-slate-500 cursor-not-allowed border border-citadel-700' 
                  : 'bg-citadel-500 hover:bg-citadel-400 text-citadel-900 shadow-lg shadow-citadel-500/20'
              }`}
            >
              <Play size={18} className={simulating ? 'opacity-50' : ''} />
              {simulating ? 'Executing Protocol...' : 'Run Simulation'}
            </button>
          </div>

          <div className="flex-1 p-8 overflow-y-auto relative">
             {/* Background Grid */}
             <div className="absolute inset-0 opacity-10 pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
             </div>

             <div className="max-w-2xl mx-auto space-y-4 relative z-10">
                {/* Trigger Node */}
                <div className="flex justify-center mb-4">
                   <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-6 py-3 rounded-full font-bold text-sm flex items-center gap-2 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                      <Zap size={16} /> IF: {selectedPlaybook.trigger}
                   </div>
                </div>
                
                <div className="flex justify-center"><ArrowDown className="text-slate-600" /></div>

                {/* Steps */}
                {selectedPlaybook.steps.map((step, index) => (
                  <React.Fragment key={step.id}>
                    <div className={`relative bg-citadel-800 border p-4 rounded-xl transition-all duration-300 z-10 ${
                      activeStep === step.id 
                        ? 'border-citadel-500 shadow-[0_0_20px_rgba(6,182,212,0.3)] scale-105' 
                        : 'border-citadel-700 hover:border-slate-500'
                    }`}>
                       <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                             activeStep === step.id ? 'bg-citadel-500 text-citadel-900' : 'bg-citadel-900 text-slate-400'
                          }`}>
                             {step.type === 'AUTOMATED' ? <Bot size={20} /> : 
                              step.type === 'HUMAN_REVIEW' ? <User size={20} /> : <MessageSquare size={20} />}
                          </div>
                          <div className="flex-1">
                             <div className="flex justify-between items-center mb-1">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{step.type.replace('_', ' ')}</span>
                                <span className="text-xs font-mono text-slate-600">Step 0{index + 1}</span>
                             </div>
                             <p className={`font-medium ${activeStep === step.id ? 'text-white' : 'text-slate-300'}`}>
                               {step.action}
                             </p>
                          </div>
                          {activeStep === step.id && (
                            <div className="animate-spin w-5 h-5 border-2 border-citadel-500 border-t-transparent rounded-full"></div>
                          )}
                          {activeStep === null && !simulating && (
                             <Settings size={16} className="text-slate-600 cursor-pointer hover:text-slate-400" />
                          )}
                       </div>
                    </div>
                    {index < selectedPlaybook.steps.length - 1 && (
                      <div className="flex flex-col items-center h-12 justify-center relative -my-2 z-0">
                         {/* Track */}
                         <div className="w-0.5 h-full bg-citadel-900 border-l border-r border-citadel-800"></div>
                         
                         {/* Fill Animation */}
                         <div className={`absolute top-0 w-0.5 bg-citadel-400 shadow-[0_0_8px_rgba(34,211,238,0.6)] transition-all duration-500 ease-linear ${
                            currentStepIndex > index ? 'h-full opacity-100' : 'h-0 opacity-0'
                         }`}></div>

                         {/* Arrow */}
                         <div className={`absolute -bottom-1 z-10 bg-citadel-900 rounded-full transition-colors duration-500 ${
                            currentStepIndex > index ? 'text-citadel-400' : 'text-slate-700'
                         }`}>
                            <ArrowDown size={14} />
                         </div>
                      </div>
                    )}
                  </React.Fragment>
                ))}

                {/* End Node */}
                 <div className="flex justify-center pt-6">
                   <div className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${
                     simulating && activeStep === null ? 'bg-green-500/20 text-green-400 border-green-500' : 'bg-slate-800 text-slate-500 border-slate-700'
                   }`}>
                      {simulating && activeStep === null ? 'PROTOCOL COMPLETE' : 'END PROTOCOL'}
                   </div>
                </div>

             </div>
          </div>
        </div>

      </div>
    </div>
  );
};