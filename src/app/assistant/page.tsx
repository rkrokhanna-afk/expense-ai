'use client';

import React, { useState, useRef, useEffect } from 'react';
import LayoutWrapper from '@/components/ui/layout-wrapper';
import Card from '@/components/ui/card';
import { Bot, Send, User, Sparkles, MessageSquare, AlertCircle } from 'lucide-react';

interface ChatMessage {
  sender: 'ai' | 'user';
  text: string;
  time: string;
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize with welcome message
  useEffect(() => {
    setMessages([
      {
        sender: 'ai',
        text: "Hello Rohit! I am MoneyMind, your personal finance assistant. I have cross-referenced your bank ledger and active budgets. Ask me anything about your finances.\n\nExamples you can try:\n• 'Where did I overspend?'\n• 'How much did I spend on food?'\n• 'Can I save money on subscriptions?'\n• 'Can I afford a vacation?'",
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  }, []);

  // Scroll to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    // Add user message
    const userMsg: ChatMessage = {
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: query }),
      });

      if (!res.ok) throw new Error('API failed to respond');

      const data = await res.json();
      
      const aiMsg: ChatMessage = {
        sender: 'ai',
        text: data.answer,
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      const errMsg: ChatMessage = {
        sender: 'ai',
        text: "Apologies, I encountered an issue querying the model. Please check your internet connection or verify your API configuration in settings.",
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setSending(false);
    }
  };

  const handleSuggestionClick = (prompt: string) => {
    handleSendMessage(prompt);
  };

  return (
    <LayoutWrapper>
      <div className="h-[calc(100vh-140px)] flex flex-col justify-between max-w-4xl mx-auto space-y-6">
        
        {/* Header banner */}
        <div className="shrink-0 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center space-x-2">
              <Bot className="h-6 w-6 text-indigo-500" />
              <span>MoneyMind AI Chat</span>
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Converse with your accounts. Query trends, budgets, and savings recommendations.</p>
          </div>
          
          <div className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-500 font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            <span>LLM-Powered Insights</span>
          </div>
        </div>

        {/* Chat log window */}
        <Card className="flex-1 overflow-y-auto p-6 flex flex-col space-y-4 no-scrollbar border border-slate-200/80 dark:border-slate-850">
          {messages.map((msg, index) => {
            const isAi = msg.sender === 'ai';
            return (
              <div 
                key={index} 
                className={`flex items-start space-x-3.5 max-w-[85%] ${
                  isAi ? 'self-start' : 'self-end flex-row-reverse space-x-reverse'
                }`}
              >
                {/* Avatar Icon */}
                <div className={`p-2 rounded-xl shrink-0 ${
                  isAi 
                    ? 'bg-indigo-500/10 text-indigo-500' 
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}>
                  {isAi ? <Bot className="h-4.5 w-4.5" /> : <User className="h-4.5 w-4.5" />}
                </div>

                {/* Message Bubble */}
                <div className="space-y-1">
                  <div className={`p-4 rounded-2xl text-xs font-semibold leading-relaxed whitespace-pre-line ${
                    isAi 
                      ? 'bg-slate-100/60 dark:bg-slate-900/40 text-slate-800 dark:text-slate-200 border border-slate-200/40 dark:border-slate-800/40' 
                      : 'bg-indigo-600 text-white shadow-md'
                  }`}>
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-400 block px-1">{msg.time}</span>
                </div>

              </div>
            );
          })}

          {sending && (
            <div className="flex items-start space-x-3.5 max-w-[85%] self-start animate-pulse">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500 shrink-0">
                <Bot className="h-4.5 w-4.5" />
              </div>
              <div className="space-y-1">
                <div className="p-4 rounded-2xl bg-slate-100/60 dark:bg-slate-900/40 border border-slate-200/40 dark:border-slate-800/40 text-slate-500 text-xs font-semibold flex items-center space-x-2">
                  <span className="h-1.5 w-1.5 bg-slate-500 rounded-full animate-bounce delay-75"></span>
                  <span className="h-1.5 w-1.5 bg-slate-500 rounded-full animate-bounce delay-150"></span>
                  <span className="h-1.5 w-1.5 bg-slate-500 rounded-full animate-bounce delay-300"></span>
                </div>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </Card>

        {/* Input box & quick options */}
        <div className="shrink-0 space-y-3">
          
          {/* Quick templates (only show on empty input) */}
          {messages.length === 1 && !sending && (
            <div className="flex flex-wrap gap-2 text-[10px] font-bold">
              {[
                "Where did I spend most?",
                "How much spent on Food?",
                "Can I save money on bills?",
                "Analyze my savings goals"
              ].map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-900/60 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-all cursor-pointer flex items-center space-x-1.5"
                >
                  <MessageSquare className="h-3 w-3" />
                  <span>{suggestion}</span>
                </button>
              ))}
            </div>
          )}

          {/* Form input */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ask MoneyMind, e.g., 'Compare my coffee spend in June vs July...'"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 px-4.5 py-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-xs text-slate-800 dark:text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
              disabled={sending}
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={sending || !input.trim()}
              className="px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-md disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

      </div>
    </LayoutWrapper>
  );
}
