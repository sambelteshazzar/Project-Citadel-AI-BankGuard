import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, Image as ImageIcon, Loader2, Shield, Paperclip, Sparkles, Mic, MicOff, Volume2, VolumeX, Trash2 } from 'lucide-react';
import { GeminiService } from '../services/gemini';
import { CitadelAPI } from '../services/api';

interface Message {
  id: string;
  sender: 'USER' | 'AI';
  text: string;
  image?: string;
}

const SUGGESTIONS = [
  "Summarize current threat level",
  "Analyze recent blocked transactions",
  "Check system compliance status",
  "Draft a security incident report"
];

// Helper for Speech Recognition Type
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

export const GeminiAdvisor: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 'init', sender: 'AI', text: 'Citadel Core Online. I am monitoring the global mesh. How can I assist you with security operations today?' }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  // Voice State
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false); // Default to FALSE for silent operation
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis>(window.speechSynthesis);
  const mountedRef = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, isOpen]);

  // Initialize Speech Recognition & Cleanup
  useEffect(() => {
    mountedRef.current = true;
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result) => result.transcript)
          .join('');
        if (mountedRef.current) setInput(transcript);
      };

      recognitionRef.current.onend = () => {
        if (mountedRef.current) setIsListening(false);
      };
    }

    // Force voice loading for Chrome
    const loadVoices = () => {
      synthRef.current.getVoices();
    };
    loadVoices();
    if (synthRef.current.onvoiceschanged !== undefined) {
      synthRef.current.onvoiceschanged = loadVoices;
    }
    
    // Cleanup: Stop speaking when unmounted/closed
    return () => {
      mountedRef.current = false;
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  // Text-to-Speech Handler
  const speakText = (text: string) => {
    if (!voiceEnabled || !synthRef.current) return;
    
    // Cancel existing speech
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    // Try to find a "technological" sounding voice
    const voices = synthRef.current.getVoices();
    const techVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Samantha')) || voices[0];
    if (techVoice) utterance.voice = techVoice;
    
    utterance.rate = 1.05; // Slightly faster
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      if (mountedRef.current) setIsSpeaking(true);
    };
    utterance.onend = () => {
      if (mountedRef.current) setIsSpeaking(false);
    };
    
    synthRef.current.speak(utterance);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      // Clear input and start
      setInput('');
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (mountedRef.current) setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearChat = () => {
    setMessages([
      { id: 'init', sender: 'AI', text: 'Citadel Core Online. I am monitoring the global mesh. How can I assist you with security operations today?' }
    ]);
  };

  const sendMessage = async (text: string, image?: string) => {
    if (isThinking) return;

    // Stop any current speech
    synthRef.current.cancel();
    setIsSpeaking(false);

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'USER',
      text: text,
      image: image
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setSelectedImage(null); // Clear image immediately
    setIsThinking(true);

    // Gather Context
    let context = "System Status: NORMAL.";
    try {
      const stats = await CitadelAPI.getDashboardStats();
      context = `Current Dashboard Stats: ${JSON.stringify(stats)}`;
    } catch (err) {
      console.warn("Could not fetch context for AI");
    }

    // Call Gemini
    const responseText = await GeminiService.chatWithCitadel(
      userMsg.text || "Analyze this image.",
      context,
      userMsg.image
    );

    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      sender: 'AI',
      text: responseText
    };

    if (mountedRef.current) {
      setMessages(prev => [...prev, aiMsg]);
      setIsThinking(false);
      speakText(responseText);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && !selectedImage) return;
    sendMessage(input, selectedImage || undefined);
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-citadel-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg shadow-citadel-500/40 hover:scale-110 transition-transform z-50 group border border-white/20"
      >
        <Bot className="text-white w-8 h-8 group-hover:animate-bounce" />
        <span className="absolute -top-2 -right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-citadel-900 animate-pulse"></span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-[400px] h-[600px] bg-citadel-900 border border-citadel-600 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-citadel-800 to-citadel-900 border-b border-citadel-700 flex justify-between items-center relative overflow-hidden">
        {/* Audio Visualizer Background */}
        {(isListening || isSpeaking) && (
           <div className="absolute inset-0 flex items-center justify-center gap-1 opacity-20 pointer-events-none">
              {[1,2,3,4,5,6,7,8,9,10].map(i => (
                 <div key={i} className="w-2 bg-citadel-500 animate-[pulse_0.5s_ease-in-out_infinite]" style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 0.1}s` }}></div>
              ))}
           </div>
        )}

        <div className="flex items-center gap-3 relative z-10">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center border transition-all ${isListening || isSpeaking ? 'bg-citadel-500 border-white shadow-[0_0_15px_#06b6d4]' : 'bg-citadel-500/20 border-citadel-500/50'}`}>
            <Bot size={24} className={isListening || isSpeaking ? 'text-white animate-pulse' : 'text-citadel-400'} />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Citadel AI Advisor</h3>
            <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${isListening ? 'bg-red-500 animate-pulse' : isSpeaking ? 'bg-green-500 animate-pulse' : 'bg-citadel-500'}`}></span>
              {isListening ? 'LISTENING...' : isSpeaking ? 'SPEAKING...' : 'GEMINI PRO 3 ACTIVE'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 relative z-10">
          <button 
            onClick={handleClearChat}
            className="p-1.5 rounded hover:bg-white/10 text-slate-500 hover:text-white transition-colors"
            title="Clear History"
          >
            <Trash2 size={16} />
          </button>
          <button 
            onClick={() => setVoiceEnabled(!voiceEnabled)} 
            className={`p-1.5 rounded hover:bg-white/10 ${voiceEnabled ? 'text-citadel-400' : 'text-slate-500'}`}
            title={voiceEnabled ? "Mute Voice Output" : "Enable Voice Output"}
          >
            {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button 
            onClick={() => {
               synthRef.current.cancel();
               setIsOpen(false);
            }}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'USER' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-xl p-3 text-sm ${
              msg.sender === 'USER' 
                ? 'bg-citadel-600 text-white rounded-br-none' 
                : 'bg-citadel-800 border border-citadel-700 text-slate-200 rounded-bl-none'
            }`}>
              {msg.image && (
                <img src={msg.image} alt="User upload" className="w-full rounded-lg mb-2 border border-white/10" />
              )}
              <div className="prose prose-invert prose-sm">
                {msg.text.split('\n').map((line, i) => (
                  <p key={i} className="mb-1">{line}</p>
                ))}
              </div>
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="flex justify-start">
            <div className="bg-citadel-800 border border-citadel-700 rounded-xl rounded-bl-none p-3 flex items-center gap-2">
              <Loader2 size={16} className="text-citadel-500 animate-spin" />
              <span className="text-xs text-slate-400">Reasoning...</span>
            </div>
          </div>
        )}
        
        {/* Suggestion Chips (Only show if few messages) */}
        {messages.length < 3 && !isThinking && (
           <div className="flex flex-wrap gap-2 mt-4">
              {SUGGESTIONS.map(s => (
                 <button 
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="text-xs bg-citadel-800 hover:bg-citadel-700 border border-citadel-600 text-citadel-400 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1"
                 >
                    <Sparkles size={10} /> {s}
                 </button>
              ))}
           </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-citadel-800 border-t border-citadel-700">
        {selectedImage && (
          <div className="mb-2 flex items-center gap-2 bg-citadel-900 p-2 rounded border border-citadel-700">
            <div className="w-8 h-8 rounded overflow-hidden">
               <img src={selectedImage} alt="Selected" className="w-full h-full object-cover" />
            </div>
            <span className="text-xs text-slate-300 flex-1 truncate">Image Attached</span>
            <button onClick={() => setSelectedImage(null)} className="text-slate-500 hover:text-red-400">
               <X size={14} />
            </button>
          </div>
        )}
        <form onSubmit={handleSend} className="flex gap-2">
          {/* Mic Button */}
          <button 
            type="button"
            onClick={toggleListening}
            className={`p-2 rounded-lg transition-all ${
              isListening 
                ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/30' 
                : 'text-slate-400 hover:text-citadel-400 hover:bg-citadel-700'
            }`}
            title="Voice Command"
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
          </button>

          <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-slate-400 hover:text-citadel-400 hover:bg-citadel-700 rounded-lg transition-colors"
            title="Upload Evidence for Analysis"
          >
            <Paperclip size={20} />
          </button>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleImageSelect}
          />
          
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isListening ? "Listening..." : "Ask Citadel..."}
            className={`flex-1 bg-citadel-900 border rounded-lg px-4 py-2 text-sm text-white focus:outline-none transition-all ${isListening ? 'border-red-500/50' : 'border-citadel-600 focus:border-citadel-500'}`}
          />
          
          <button 
            type="submit" 
            disabled={(!input && !selectedImage) || isThinking}
            className="p-2 bg-citadel-500 hover:bg-citadel-400 text-citadel-900 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};