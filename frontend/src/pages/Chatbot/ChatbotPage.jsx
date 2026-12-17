import React, { useState, useRef, useEffect } from 'react';
import MainLayout from '../../layouts/MainLayout';
import chatbotService from '../../services/chatbotService';
import { Send } from 'lucide-react';

const ChatbotPage = () => {
  const [messages, setMessages] = useState([
    { id: 1, text: "Welcome to ClimaXTwin AI. I can analyze real-time telemetry, explain anomalies, or forecast environmental events. What is your query?", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endOfMessagesRef = useRef(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMsgText = input.trim();
    const userMsgId = Date.now();
    setMessages(prev => [...prev, { id: userMsgId, text: userMsgText, sender: 'user' }]);
    setInput('');
    setSending(true);

    try {
      const res = await chatbotService.sendMessage(userMsgText);
      const reply = res?.assistant_reply || "Telemetry link acknowledged. No response payload.";
      setMessages(prev => [...prev, { id: Date.now(), text: reply, sender: 'bot' }]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        id: Date.now(), 
        text: err.userFriendlyMessage || "Unable to reach ClimaXTwin AI Assistant backend. Please check FastAPI server.",
        sender: 'bot' 
      }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <MainLayout hideEarth={true}>
      <div className="max-w-4xl mx-auto h-[80vh] flex flex-col pt-8">
        <div className="flex items-center gap-6 mb-6">
          <div className="w-16 h-16 rounded-full bg-cyan-500/20 border border-cyan-400 flex items-center justify-center animate-pulse shadow-[0_0_20px_rgba(6,182,212,0.4)] relative">
            <div className="absolute inset-0 bg-cyan-400/20 blur-md rounded-full"></div>
            <span className="text-2xl z-10">🤖</span>
          </div>
          <div>
            <h1 className="text-4xl font-bold text-slate-100 tracking-tight text-glow-cyan">AI Climate Orb</h1>
            <p className="text-cyan-400/80 font-mono tracking-widest text-sm uppercase mt-1">Holographic Intelligence Interface</p>
          </div>
        </div>

        <div className="glass-panel flex-1 rounded-2xl p-6 flex flex-col relative overflow-hidden">
          <div className="flex-1 overflow-y-auto mb-4 space-y-6 pr-2">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl p-4 ${
                  msg.sender === 'user' 
                    ? 'bg-cyan-600/30 text-cyan-50 border border-cyan-500/30 rounded-tr-sm font-light' 
                    : 'bg-slate-800/60 text-slate-200 border border-slate-700/50 rounded-tl-sm font-light'
                }`}>
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="bg-slate-800/50 text-cyan-400 border border-cyan-500/30 rounded-2xl p-4 font-mono text-xs animate-pulse">
                  Analyzing spatial telemetry context...
                </div>
              </div>
            )}
            <div ref={endOfMessagesRef} />
          </div>

          <form onSubmit={handleSend} className="relative mt-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Query planetary intelligence (e.g. 'What is the current temperature?')..."
              className="w-full bg-slate-950/60 border border-cyan-900/50 text-slate-100 rounded-xl px-6 py-4 pr-16 focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-slate-600 text-sm font-mono"
            />
            <button 
              type="submit"
              disabled={sending}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-cyan-500/20 hover:bg-cyan-500/40 text-cyan-400 p-2.5 rounded-lg transition-colors disabled:opacity-40"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </MainLayout>
  );
};

export default ChatbotPage;
