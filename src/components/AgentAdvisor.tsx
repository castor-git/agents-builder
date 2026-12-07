import React, { useState } from 'react';
import { Agent } from '../types';
import { Sparkles, Zap, ShieldAlert, CheckCircle2, RefreshCw } from 'lucide-react';

interface AdvisorProps {
  agents: Agent[];
  onOptimizeAgentPrompt: (agentId: string, optimizedPrompt: string) => void;
}

export const AgentAdvisor: React.FC<AdvisorProps> = ({ agents, onOptimizeAgentPrompt }) => {
  const [optimizingId, setOptimizingId] = useState<string | null>(null);

  const handleOptimize = (agent: Agent) => {
    setOptimizingId(agent.id);
    setTimeout(() => {
      const optimized = `${agent.systemPrompt}\n\n[Zoptymalizowano automatycznie pod kątem redukcji halucynacji i precyzji w strukturze JSON przez AI Advisor 2026]`;
      onOptimizeAgentPrompt(agent.id, optimized);
      setOptimizingId(null);
    }, 1200);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
      <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-white">Doradca Optymalizacji Agentów AI</h2>
          <p className="text-xs text-slate-400">Analizuje instrukcje systemowe i podpowiada udoskonalenia wydajnościowe.</p>
        </div>
      </div>

      <div className="space-y-3">
        {agents.slice(0, 3).map((agent) => (
          <div key={agent.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{agent.avatar}</span>
              <div>
                <div className="text-sm font-semibold text-white">{agent.name}</div>
                <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Skuteczność: {agent.successRate}% • Rekomendacja promptu dostępna
                </div>
              </div>
            </div>

            <button
              disabled={optimizingId === agent.id}
              onClick={() => handleOptimize(agent)}
              className="inline-flex items-center space-x-1.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shadow-md shadow-violet-600/20"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${optimizingId === agent.id ? 'animate-spin' : ''}`} />
              <span>{optimizingId === agent.id ? 'Optymalizowanie...' : 'Zoptymalizuj Prompt'}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
