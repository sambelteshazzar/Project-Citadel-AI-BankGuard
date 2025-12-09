import React, { useState, useEffect, useRef } from 'react';
import { Shield, Lock, Scan, CheckCircle, Globe, Smartphone, User as UserIcon } from 'lucide-react';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

type LoginStage = 'IDLE' | 'ANALYZING' | 'BIOMETRIC' | 'SUCCESS';

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [stage, setStage] = useState<LoginStage>('IDLE');
  const [checks, setChecks] = useState({
    location: false,
    device: false,
    network: false
  });
  const [cameraError, setCameraError] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  // Use refs to track timers so we can clear them on unmount
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const addTimer = (callback: () => void, delay: number) => {
    const timer = setTimeout(callback, delay);
    timers.current.push(timer);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setStage('ANALYZING');
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
      setCameraError(false);
    } catch (err) {
      console.warn("Camera access denied or unavailable, switching to simulation mode.", err);
      setCameraError(true);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    // Cleanup function
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      stopCamera();
    };
  }, []);

  useEffect(() => {
    if (stage === 'ANALYZING') {
      // Simulate environment checks
      addTimer(() => setChecks(prev => ({ ...prev, location: true })), 800);
      addTimer(() => setChecks(prev => ({ ...prev, device: true })), 1600);
      addTimer(() => setChecks(prev => ({ ...prev, network: true })), 2200);
      addTimer(() => setStage('BIOMETRIC'), 3000);
    }
    
    if (stage === 'BIOMETRIC') {
      // Start Camera for scanning
      startCamera();
      // Simulate biometric processing time - advances regardless of camera success
      addTimer(() => {
        setStage('SUCCESS');
        stopCamera();
      }, 4000);
    }

    if (stage === 'SUCCESS') {
      const user: User = {
        id: 'ADM-8821-X',
        name: 'Alice Freeman',
        role: 'Senior Security Analyst'
      };
      // Set dummy token for API authentication logic
      localStorage.setItem('citadel_token', 'mock_jwt_token_safe_mode');
      localStorage.setItem('citadel_user', JSON.stringify(user));
      addTimer(() => onLogin(user), 1500);
    }
  }, [stage, onLogin]);

  return (
    <div className="min-h-screen bg-citadel-900 flex items-center justify-center relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.9),rgba(15,23,42,0.9)),url('https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=1920&auto=format&fit=crop')] bg-cover bg-center opacity-40"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.1)_0%,transparent_70%)]"></div>

      <div className="w-full max-w-md z-10 p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-citadel-500 to-blue-600 rounded-xl mx-auto flex items-center justify-center shadow-lg shadow-citadel-500/30 mb-4">
            <Shield className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">CITADEL</h1>
          <p className="text-citadel-400 font-mono text-sm tracking-widest mt-1">AI BANKGUARD SYSTEM</p>
        </div>

        <div className="bg-citadel-800/80 backdrop-blur-xl border border-citadel-700 rounded-2xl p-8 shadow-2xl relative overflow-hidden transition-all duration-500">
          
          {stage === 'IDLE' && (
            <form onSubmit={handleLogin} className="space-y-6 animate-in fade-in zoom-in duration-300">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Officer ID</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                  <input 
                    type="text" 
                    defaultValue="ADM-8821-X"
                    className="w-full bg-citadel-900 border border-citadel-700 rounded-lg py-3 pl-10 pr-4 text-slate-200 focus:outline-none focus:border-citadel-500 transition-colors font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Secure Key</label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                  <input 
                    type="password" 
                    defaultValue="password123"
                    className="w-full bg-citadel-900 border border-citadel-700 rounded-lg py-3 pl-10 pr-4 text-slate-200 focus:outline-none focus:border-citadel-500 transition-colors font-mono"
                  />
                </div>
              </div>
              <button className="w-full bg-citadel-500 hover:bg-citadel-400 text-citadel-900 font-bold py-3 rounded-lg transition-all shadow-lg shadow-citadel-500/20 flex items-center justify-center gap-2 group">
                Initiate Handshake
                <Scan size={18} className="group-hover:scale-110 transition-transform" />
              </button>
            </form>
          )}

          {stage === 'ANALYZING' && (
            <div className="space-y-6 py-4">
              <div className="flex flex-col gap-4">
                 <CheckItem label="Geolocating Officer..." active={true} completed={checks.location} icon={Globe} />
                 <CheckItem label="Device Integrity Scan..." active={checks.location} completed={checks.device} icon={Smartphone} />
                 <CheckItem label="Verifying Network Protocol..." active={checks.device} completed={checks.network} icon={Shield} />
              </div>
              <div className="h-1 w-full bg-citadel-900 rounded-full overflow-hidden">
                <div className="h-full bg-citadel-500 animate-[loading_2s_ease-in-out_infinite]"></div>
              </div>
            </div>
          )}

          {stage === 'BIOMETRIC' && (
            <div className="text-center py-2 animate-in fade-in zoom-in duration-300">
               <h3 className="text-white font-bold text-lg mb-4 flex items-center justify-center gap-2">
                 <Scan className="text-citadel-500 animate-pulse" /> Facial Verification
               </h3>
               
               <div className="relative w-48 h-48 mx-auto rounded-full overflow-hidden border-4 border-citadel-500/30 shadow-[0_0_30px_rgba(6,182,212,0.3)] bg-black">
                  {cameraError ? (
                    <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden bg-black">
                       {/* Fallback Simulation */}
                       <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-citadel-500/20 to-transparent animate-pulse"></div>
                       <div className="relative z-10 p-4 border-2 border-dashed border-citadel-500/50 rounded-lg">
                          <UserIcon size={48} className="text-citadel-400 opacity-80" />
                       </div>
                       <p className="text-[10px] text-citadel-400 mt-4 font-mono z-10 animate-pulse">DIGITAL ID SIMULATION</p>
                    </div>
                  ) : (
                    <>
                      <video 
                        ref={videoRef} 
                        autoPlay 
                        muted 
                        playsInline 
                        className="w-full h-full object-cover scale-150"
                      />
                    </>
                  )}
                  
                  {/* Common HUD Overlay (Applies to both Video and Simulation) */}
                  <div className="absolute inset-0 pointer-events-none">
                     <div className="absolute top-0 left-0 w-full h-1 bg-citadel-500/80 animate-[scan_2s_linear_infinite] shadow-[0_0_10px_#06b6d4]"></div>
                     <div className="absolute inset-0 border border-citadel-500/20 rounded-full"></div>
                     
                     <div className="absolute top-1/2 left-2 w-2 h-2 bg-citadel-500"></div>
                     <div className="absolute top-1/2 right-2 w-2 h-2 bg-citadel-500"></div>
                     <div className="absolute top-2 left-1/2 w-2 h-2 bg-citadel-500"></div>
                     <div className="absolute bottom-2 left-1/2 w-2 h-2 bg-citadel-500"></div>
                     
                     <div className="absolute bottom-4 w-full text-center">
                        <span className="text-[10px] font-mono text-citadel-400 bg-black/50 px-2 py-0.5 rounded">MATCHING... 98%</span>
                     </div>
                  </div>
               </div>
               
               <p className="text-slate-400 text-xs mt-4 animate-pulse">
                 Confirming biometric identity against ledger...
               </p>
            </div>
          )}

          {stage === 'SUCCESS' && (
            <div className="text-center py-8 animate-in zoom-in duration-300">
               <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-green-500 shadow-[0_0_20px_#22c55e]">
                  <CheckCircle size={40} />
               </div>
               <h3 className="text-white font-bold text-xl">Identity Confirmed</h3>
               <p className="text-slate-400 text-sm mt-2">Officer: Alice Freeman (Level 5)</p>
               <p className="text-green-400 text-sm mt-4 font-mono font-bold animate-pulse">Decrypting Command Center...</p>
            </div>
          )}

          {/* Footer Security Badge */}
          <div className="absolute bottom-0 left-0 w-full p-3 bg-citadel-900/50 border-t border-citadel-700 flex justify-center items-center gap-2 text-[10px] text-slate-500 uppercase tracking-wider">
             <Lock size={10} />
             Zero Trust Architecture Enabled
          </div>
        </div>
      </div>
    </div>
  );
};

interface CheckItemProps {
  label: string;
  active: boolean;
  completed: boolean;
  icon: any;
}

const CheckItem: React.FC<CheckItemProps> = ({ label, active, completed, icon: Icon }) => (
  <div className={`flex items-center justify-between p-3 rounded-lg border transition-all duration-500 ${
    completed ? 'bg-green-500/10 border-green-500/30' : 
    active ? 'bg-citadel-700/30 border-citadel-500/50' : 
    'opacity-30 border-transparent'
  }`}>
    <div className="flex items-center gap-3">
      <Icon size={18} className={completed ? 'text-green-500' : 'text-slate-400'} />
      <span className={`text-sm font-medium ${completed ? 'text-green-400' : 'text-slate-300'}`}>{label}</span>
    </div>
    {completed && <CheckCircle size={16} className="text-green-500" />}
    {!completed && active && <div className="w-4 h-4 border-2 border-citadel-500 border-t-transparent rounded-full animate-spin"></div>}
  </div>
);