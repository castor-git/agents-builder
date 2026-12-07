import React, { useState } from 'react';
import { Agent, ChatMessage } from '../types';
import { Terminal, Send, Bot, User, Sparkles, Cpu, CheckCircle2, RotateCcw } from 'lucide-react';

interface PlaygroundViewProps {
  agents: Agent[];
  selectedAgent: Agent;
  onSelectAgent: (agent: Agent) => void;
}

export const PlaygroundView: React.FC<PlaygroundViewProps> = ({
  agents,
  selectedAgent,
  onSelectAgent
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      role: 'assistant',
      content: `Witaj! Jestem **${selectedAgent.name}**, napędzanym przez ${selectedAgent.model}. W czym mogę Ci dzisiaj pomóc przy Twoim zadaniu?`,
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString()
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/agent/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent: selectedAgent,
          prompt: userMsg.content,
          history: newMessages.slice(0, -1)
        })
      });

      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        content: data.response || 'Brak wygenerowanej odpowiedzi.',
        timestamp: new Date().toLocaleTimeString(),
        steps: data.steps,
        tokens: data.tokensUsed
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now() + 1}`,
          role: 'assistant',
          content: 'Błąd komunikacji z punktem końcowym agenta.',
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 h-[calc(100vh-4rem)] flex flex-col">
      {/* Top Bar for Agent Selection */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-xl">
            {selectedAgent.avatar}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-semibold text-white">{selectedAgent.name}</h2>
              <span className="px-2 py-0.5 text-xs font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded">
                {selectedAgent.model}
              </span>
            </div>
            <p className="text-xs text-slate-400 line-clamp-1">{selectedAgent.systemPrompt}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
          <label className="text-xs text-slate-400 whitespace-nowrap">Przełącz agenta:</label>
          <select
            value={selectedAgent.id}
            onChange={(e) => {
              const found = agents.find((a) => a.id === e.target.value);
              if (found) {
                onSelectAgent(found);
                setMessages([
                  {
                    id: `m-${Date.now()}`,
                    role: 'assistant',
                    content: `Przełączono kontekst na **${found.name}**. Gotowy na Twoje polecenie!`,
                    timestamp: new Date().toLocaleTimeString()
                  }
                ]);
              }
            }}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            {agents.map((ag) => (
              <option key={ag.id} value={ag.id}>
                {ag.avatar} {ag.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => setMessages([{
              id: `m-${Date.now()}`,
              role: 'assistant',
              content: `Zresetowano sesję czatu dla **${selectedAgent.name}**.`,
              timestamp: new Date().toLocaleTimeString()
            }])}
            className="p-2 text-slate-400 hover:text-white bg-slate-950 border border-slate-800 rounded-xl"
            title="Resetuj Czat"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 overflow-y-auto space-y-6 shadow-xl mb-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start space-x-3 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 border border-slate-700 text-indigo-400'
              }`}
            >
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div className={`max-w-2xl space-y-2 ${msg.role === 'user' ? 'items-end' : ''}`}>
              <div
                className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-slate-950 text-slate-100 border border-slate-800/80 rounded-tl-none shadow-md'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.content}</div>

                {/* Execution Steps Inspector */}
                {msg.steps && msg.steps.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-800 space-y-1.5">
                    <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                      <Terminal className="w-3.5 h-3.5" /> Śledzenie Wykonania i Wywołania Narzędzi
                    </div>
                    {msg.steps.map((st, i) => (
                      <div key={i} className="text-xs font-mono bg-slate-900/80 p-2 rounded border border-slate-800 text-slate-300">
                        <span className="text-indigo-300 font-bold">[{st.title}]</span> {st.detail}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={`flex items-center space-x-3 text-xs text-slate-500 px-1 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                <span>{msg.timestamp}</span>
                {msg.tokens && (
                  <span className="text-indigo-400 font-mono">
                    {msg.tokens.prompt + msg.tokens.completion} tokenów
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start space-x-3">
            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 text-indigo-400 flex items-center justify-center animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl rounded-tl-none text-sm text-slate-400 flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce"></div>
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.4s]"></div>
              <span className="text-xs font-mono ml-2">Agent analizuje i wykonuje narzędzia...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSend} className="relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Napisz do ${selectedAgent.name}... (np. Przeaudytuj ten moduł uwierzytelniania pod kątem ataków typu timing attack)`}
          className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-4 pr-28 py-3.5 text-sm text-white focus:outline-none focus:border-indigo-500 shadow-xl"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="absolute right-2 top-2 bottom-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-4 rounded-xl text-xs font-medium transition-all flex items-center space-x-1.5 shadow-md shadow-indigo-600/20"
        >
          <span>Wyślij</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
