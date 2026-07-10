import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Bot, User, Sparkles, Loader2, HelpCircle, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playRelayClick, playNotificationChime } from '../utils/audio';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export default function AegisChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Welcome to the AEGIS Cores Engineering Hub! 🛡️ I am your automated safety systems officer. Ask me any technical doubts regarding our MQ2 gas arrays, SIL-3 certification, the FreeRTOS offline decision loops, or our mechanical solenoid couplings!"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    "How does AEGIS operate without Wi-Fi?",
    "Explain the EV runaway heat mitigation system.",
    "What core sensors are integrated into the PCB?",
    "Is the AEGIS platform certified for heavy industrial use?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleToggle = () => {
    playRelayClick();
    setIsOpen(!isOpen);
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    
    playRelayClick();
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: textToSend
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Build conversational history in the schema expected by the endpoint
      const chatHistory = messages.map(m => ({
        role: m.role,
        text: m.text
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: textToSend,
          history: chatHistory
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to contact the AEGIS core secure hub.");
      }

      const data = await response.json();
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: data.text || "I was unable to retrieve a response from the security matrix. Please try again."
      };

      setMessages(prev => [...prev, assistantMessage]);
      playNotificationChime();
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: "🚨 SECURITY MATRIX ERROR: Connection to local edge-AI node timed out. Please ensure the GEMINI_API_KEY is configured under Settings > Secrets."
      };
      setMessages(prev => [...prev, errorMessage]);
      playNotificationChime();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end font-sans">
      {/* CHAT WINDOW CONTAINER */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="w-[360px] sm:w-[400px] h-[520px] bg-slate-950/95 border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden mb-4 backdrop-blur-md"
            id="aegis-chat-window"
          >
            {/* HEADER */}
            <div className="p-4 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border-b border-slate-900 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-aegis-cyan">
                    <Shield className="w-4 h-4 text-[#ff9d00]" />
                  </div>
                  {/* Glowing online state beacon */}
                  <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-slate-950 animate-pulse" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-display font-black text-white uppercase tracking-wider">AEGIS Safety Hub</h4>
                  <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Autonomous Support Node</p>
                </div>
              </div>
              
              <button 
                onClick={handleToggle}
                className="p-1.5 rounded-lg hover:bg-slate-900/60 text-slate-400 hover:text-white transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* MESSAGE FEED */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex gap-2.5 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                >
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border text-[10px] ${
                    msg.role === 'user' 
                      ? 'bg-blue-950 border-blue-900 text-blue-400' 
                      : 'bg-slate-900 border-slate-800 text-[#ff9d00]'
                  }`}>
                    {msg.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                  </div>

                  <div className={`p-3 rounded-2xl text-xs leading-relaxed text-left font-sans ${
                    msg.role === 'user'
                      ? 'bg-blue-600/10 border border-blue-500/20 text-blue-100 rounded-tr-none'
                      : 'bg-slate-900/60 border border-slate-900 text-slate-300 rounded-tl-none'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                </div>
              ))}

              {/* LOADING STATE */}
              {isLoading && (
                <div className="flex gap-2.5 max-w-[85%] mr-auto">
                  <div className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 text-[#ff9d00]">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-900/40 border border-slate-900/60 rounded-tl-none flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 text-[#ff9d00] animate-spin" />
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Analyzing Queries...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* SUGGESTION CHIPS */}
            {messages.length === 1 && !isLoading && (
              <div className="px-4 py-2 border-t border-slate-900/50 bg-slate-950/40">
                <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest text-left mb-2 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#ff9d00]" />
                  Common Queries
                </p>
                <div className="flex flex-wrap gap-1.5 justify-start">
                  {suggestions.map((sug, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(sug)}
                      className="text-[10px] text-left text-slate-300 bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700/80 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer active:scale-95"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* CHAT INPUT FORM */}
            <form onSubmit={handleSubmit} className="p-4 border-t border-slate-900 bg-slate-950 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                placeholder="Ask about sensors, safety grids, or offline tech..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#ff9d00] disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="px-3.5 py-2 bg-[#ff9d00] hover:bg-[#ff9d00]/95 text-black rounded-xl transition-all flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer active:scale-95"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING BUTTON TRIGGER */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleToggle}
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl relative transition-all duration-300 cursor-pointer ${
          isOpen 
            ? 'bg-slate-900 border border-slate-800 text-[#ff9d00]' 
            : 'bg-gradient-to-r from-[#ff9d00] to-amber-500 text-black hover:shadow-amber-500/10'
        }`}
        id="aegis-chatbot-trigger"
      >
        {isOpen ? (
          <X className="w-6 h-6 animate-fade-in" />
        ) : (
          <>
            <MessageSquare className="w-6 h-6" />
            {/* Soft pulsing halo ring */}
            <div className="absolute inset-0 rounded-full border-2 border-amber-500/40 animate-ping pointer-events-none" />
          </>
        )}
      </motion.button>
    </div>
  );
}
