import React, { useState } from 'react';
import { Agent } from '../types';
import { AGENT_TEMPLATES, AgentTemplate } from '../data/templates';
import { Bot, Plus, Sliders, Play, Trash2, CheckCircle2, Sparkles, Terminal, Edit3, X, Activity, AlertCircle, Circle, CheckSquare, Square, FileText, Pause, RotateCcw, Download, Network, TrendingUp, Palette, Archive, Copy, Wand2 } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { AgentAdvisor } from './AgentAdvisor';

interface AgentsViewProps {
  agents: Agent[];
  onAddAgent: (agent: Agent) => void;
  onDeleteAgent: (id: string) => void;
  onDeleteMultipleAgents?: (ids: string[]) => void;
  onUpdateAgentStatus?: (ids: string[], status: 'idle' | 'active' | 'error' | 'degraded') => void;
  onUpdateAgentDocumentation?: (id: string, doc: string) => void;
  onUpdateAgentColor?: (id: string, cardColor: string) => void;
  onUpdateAgentPrompt?: (id: string, prompt: string) => void;
  onToggleArchiveAgent?: (id: string) => void;
  onCloneAgent?: (agent: Agent) => void;
  onSelectForPlayground: (agent: Agent) => void;
  searchQuery?: string;
}

export const AgentsView: React.FC<AgentsViewProps> = ({
  agents,
  onAddAgent,
  onDeleteAgent,
  onDeleteMultipleAgents,
  onUpdateAgentStatus,
  onUpdateAgentDocumentation,
  onUpdateAgentColor,
  onUpdateAgentPrompt,
  onToggleArchiveAgent,
  onCloneAgent,
  onSelectForPlayground,
  searchQuery = ''
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isDependencyModalOpen, setIsDependencyModalOpen] = useState(false);
  const [performanceModalAgent, setPerformanceModalAgent] = useState<Agent | null>(null);

  const [editingDocAgentId, setEditingDocAgentId] = useState<string | null>(null);
  const [docContent, setDocContent] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [avatar, setAvatar] = useState('🤖');
  const [model, setModel] = useState('gemini-2.5-flash');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [temperature, setTemperature] = useState(0.7);
  const [category, setCategory] = useState('Ogólne');
  const [agentStatus, setAgentStatus] = useState<'idle' | 'active' | 'error' | 'degraded'>('idle');
  const [toolInput, setToolInput] = useState('Wyszukiwanie WWW, Parser Kodu');
  const [selectedAgentIds, setSelectedAgentIds] = useState<string[]>([]);
  const [cardColorInput, setCardColorInput] = useState('indigo');

  // Archive & Sorting state
  const [showArchived, setShowArchived] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'score' | 'recent'>('recent');

  const filteredAgents = agents.filter((agent) => {
    const matchesArchive = showArchived ? agent.isArchived : !agent.isArchived;
    const matchesSearch =
      agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesArchive && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'score') return b.successRate - a.successRate;
    return b.runsCount - a.runsCount;
  });

  // Global Insights data
  const activeCount = agents.filter((a) => !a.isArchived && a.status === 'active').length;
  const idleCount = agents.filter((a) => !a.isArchived && a.status === 'idle').length;
  const degradedCount = agents.filter((a) => !a.isArchived && a.status === 'degraded').length;
  const errorCount = agents.filter((a) => !a.isArchived && a.status === 'error').length;

  const handleToggleSelectAll = () => {
    if (selectedAgentIds.length === filteredAgents.length) {
      setSelectedAgentIds([]);
    } else {
      setSelectedAgentIds(filteredAgents.map((a) => a.id));
    }
  };

  const handleToggleSelectAgent = (id: string) => {
    if (selectedAgentIds.includes(id)) {
      setSelectedAgentIds(selectedAgentIds.filter((i) => i !== id));
    } else {
      setSelectedAgentIds([...selectedAgentIds, id]);
    }
  };

  const handleDeleteSelected = () => {
    if (onDeleteMultipleAgents && selectedAgentIds.length > 0) {
      if (confirm(`Czy na pewno chcesz usunąć ${selectedAgentIds.length} zaznaczonych agentów?`)) {
        onDeleteMultipleAgents(selectedAgentIds);
        setSelectedAgentIds([]);
      }
    }
  };

  const handlePauseSelected = () => {
    if (onUpdateAgentStatus && selectedAgentIds.length > 0) {
      onUpdateAgentStatus(selectedAgentIds, 'idle');
      setSelectedAgentIds([]);
    }
  };

  const handleResumeSelected = () => {
    if (onUpdateAgentStatus && selectedAgentIds.length > 0) {
      onUpdateAgentStatus(selectedAgentIds, 'active');
      setSelectedAgentIds([]);
    }
  };

  const exportAgentJson = (agent: Agent) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(agent, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${agent.name.toLowerCase().replace(/\s+/g, '-')}-agent-backup.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCloneTemplate = (tmpl: AgentTemplate) => {
    const newAgent: Agent = {
      id: `agent-${Date.now()}`,
      name: tmpl.name,
      description: tmpl.description,
      avatar: tmpl.avatar,
      model: tmpl.model,
      systemPrompt: tmpl.systemPrompt,
      temperature: tmpl.temperature,
      tools: tmpl.tools,
      category: tmpl.category,
      createdAt: new Date().toISOString().split('T')[0],
      runsCount: 0,
      successRate: 100,
      status: 'idle',
      taskHistory: ['success', 'success', 'success', 'success', 'success'],
      cardColor: 'indigo',
      dependsOn: [],
      dailySuccessRates: Array.from({ length: 30 }, (_, i) => ({ day: `D-${30 - i}`, rate: 95 + Math.random() * 4 })),
      isArchived: false
    };
    onAddAgent(newAgent);
    setIsTemplateModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !systemPrompt) return;

    const newAgent: Agent = {
      id: `agent-${Date.now()}`,
      name,
      description: description || 'Niestandardowo skonfigurowany agent AI.',
      avatar,
      model,
      systemPrompt,
      temperature,
      tools: toolInput.split(',').map((t) => t.trim()).filter(Boolean),
      category,
      createdAt: new Date().toISOString().split('T')[0],
      runsCount: 0,
      successRate: 100,
      status: agentStatus,
      taskHistory: ['success', 'success', 'success', 'success', 'success'],
      cardColor: cardColorInput,
      dependsOn: [],
      dailySuccessRates: Array.from({ length: 30 }, (_, i) => ({ day: `D-${30 - i}`, rate: 95 + Math.random() * 4 })),
      isArchived: false
    };

    onAddAgent(newAgent);
    setIsModalOpen(false);
    setName('');
    setDescription('');
    setSystemPrompt('');
  };

  const renderStatusBadge = (status?: 'idle' | 'active' | 'error' | 'degraded') => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Aktywny</span>
          </span>
        );
      case 'degraded':
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span>Upośledzony</span>
          </span>
        );
      case 'error':
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full">
            <span className="w-2 h-2 rounded-full bg-rose-400"></span>
            <span>Błąd</span>
          </span>
        );
      case 'idle':
      default:
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700 rounded-full">
            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
            <span>Bezczynny</span>
          </span>
        );
    }
  };

  const getCardBorderColor = (color?: string) => {
    switch (color) {
      case 'emerald': return 'border-emerald-500/50 bg-emerald-950/10';
      case 'rose': return 'border-rose-500/50 bg-rose-950/10';
      case 'amber': return 'border-amber-500/50 bg-amber-950/10';
      case 'violet': return 'border-violet-500/50 bg-violet-950/10';
      case 'indigo':
      default: return 'border-slate-800 hover:border-slate-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bot className="w-7 h-7 text-indigo-400" /> Rejestr Agentów i Studio
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Buduj, konfiguruj i orkiestruj wyspecjalizowane autonomiczne agenty napędzane przez Gemini.
          </p>
        </div>

        <div className="flex items-center space-x-3 flex-wrap gap-2">
          {selectedAgentIds.length > 0 && (
            <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 p-1.5 rounded-xl shadow-md">
              <span className="text-xs text-slate-400 px-2">Zaznaczone ({selectedAgentIds.length}):</span>
              <button
                onClick={handleResumeSelected}
                className="bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-all border border-emerald-500/30"
              >
                Wznów
              </button>
              <button
                onClick={handlePauseSelected}
                className="bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-all border border-amber-500/30"
              >
                Pauzuj
              </button>
              <button
                onClick={handleDeleteSelected}
                className="bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-all border border-rose-500/30"
              >
                Usuń
              </button>
            </div>
          )}

          <button
            onClick={() => setIsDependencyModalOpen(true)}
            className="inline-flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium px-4 py-2.5 rounded-xl transition-all border border-slate-700 text-xs shadow-md"
          >
            <Network className="w-4 h-4 text-indigo-400" />
            <span>Wizualizator Zależności</span>
          </button>

          <button
            onClick={() => setIsTemplateModalOpen(true)}
            className="inline-flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium px-4 py-2.5 rounded-xl transition-all border border-slate-700 text-xs shadow-md"
          >
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Szablony</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-600/20 text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Utwórz Agenta</span>
          </button>
        </div>
      </div>

      {/* AI Advisor Component */}
      <AgentAdvisor agents={agents} onOptimizeAgentPrompt={(id, prompt) => onUpdateAgentPrompt && onUpdateAgentPrompt(id, prompt)} />

      {/* Global Insights Dashboard Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
        <div>
          <h2 className="text-sm font-semibold text-white flex items-center gap-2 mb-1">
            <Activity className="w-4 h-4 text-indigo-400" /> Globalne Statystyki Systemu
          </h2>
          <p className="text-xs text-slate-400">Podsumowanie stanów wszystkich zarejestrowanych agentów w czasie rzeczywistym.</p>
        </div>
        <div className="flex items-center space-x-6 md:col-span-3 justify-around bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <div className="text-center">
            <div className="text-2xl font-bold text-emerald-400">{activeCount}</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Aktywne</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-slate-300">{idleCount}</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Bezczynne</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-amber-400">{degradedCount}</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Upośledzone</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-rose-400">{errorCount}</div>
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Błędy</div>
          </div>
        </div>
      </div>

      {/* Usage Heatmap Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-white flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-indigo-400" /> Mapa Cieplna Użycia Agentów (Godzinowa)
          </h2>
          <p className="text-xs text-slate-400">Poziom intensywności żądań i aktywności systemowej w ciągu doby.</p>
        </div>
        <div className="grid grid-cols-12 gap-1.5 pt-2">
          {Array.from({ length: 24 }).map((_, hour) => {
            const intensity = (hour >= 8 && hour <= 18) ? (hour % 3 === 0 ? 'bg-indigo-600' : 'bg-indigo-500') : (hour % 2 === 0 ? 'bg-indigo-900/60' : 'bg-slate-800');
            return (
              <div
                key={hour}
                className={`h-9 rounded-lg ${intensity} flex flex-col items-center justify-center text-[10px] font-mono text-white/80 border border-slate-800 shadow-sm`}
                title={`Godzina ${hour}:00 - Aktywność wysokogodzinowa`}
              >
                <span>{hour}:00</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters and Sorting Bar */}
      <div className="flex items-center justify-between flex-wrap gap-4 px-1">
        <div className="flex items-center space-x-3">
          <button
            onClick={handleToggleSelectAll}
            className="flex items-center space-x-2 text-xs text-slate-400 hover:text-white"
          >
            {selectedAgentIds.length === filteredAgents.length && filteredAgents.length > 0 ? (
              <CheckSquare className="w-4 h-4 text-indigo-400" />
            ) : (
              <Square className="w-4 h-4 text-slate-500" />
            )}
            <span>Zaznacz widoczne</span>
          </button>

          <button
            onClick={() => setShowArchived(!showArchived)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 border ${
              showArchived
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>{showArchived ? 'Wyświetlanie: Zarchiwizowane' : 'Pokaż Zarchiwizowane'}</span>
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-400">Sortuj według:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="recent">Ostatnio używane / Uruchomienia</option>
            <option value="score">Wynik skuteczności (Score)</option>
            <option value="name">Nazwa (alfabetycznie)</option>
          </select>
        </div>
      </div>

      {filteredAgents.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
          <p>Brak agentów pasujących do kryteriów wyszukiwania.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {filteredAgents.map((agent: any) => {
            const isSelected = selectedAgentIds.includes(agent.id);
            const isEditingDoc = editingDocAgentId === agent.id;

            return (
              <div
                key={agent.id}
                className={`bg-slate-900/80 border rounded-2xl p-6 transition-all flex flex-col justify-between group shadow-xl relative ${
                  isSelected ? 'border-indigo-500 bg-indigo-950/20' : getCardBorderColor(agent.cardColor)
                }`}
              >
                {/* Checkbox overlay button */}
                <button
                  onClick={() => handleToggleSelectAgent(agent.id)}
                  className="absolute top-4 right-20 text-slate-500 hover:text-indigo-400"
                >
                  {isSelected ? (
                    <CheckSquare className="w-5 h-5 text-indigo-400" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-600" />
                  )}
                </button>

                {/* Clone Agent Button */}
                <button
                  onClick={() => onCloneAgent && onCloneAgent(agent)}
                  className="absolute top-4 right-12 text-slate-500 hover:text-indigo-400"
                  title="Sklonuj agenta"
                >
                  <Copy className="w-4 h-4" />
                </button>

                {/* Export JSON Button */}
                <button
                  onClick={() => exportAgentJson(agent)}
                  className="absolute top-4 right-4 text-slate-500 hover:text-indigo-400"
                  title="Eksportuj konfigurację jako JSON"
                >
                  <Download className="w-4 h-4" />
                </button>

                <div>
                  <div className="flex items-start justify-between mb-4 pr-24">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-2xl shadow-inner">
                        {agent.avatar}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white group-hover:text-indigo-300 transition-colors">
                          {agent.name} {agent.isArchived && <span className="text-xs text-amber-400 font-normal">(Zarchiwizowany)</span>}
                        </h3>
                        <div className="flex items-center space-x-2 mt-1 flex-wrap gap-1">
                          <span className="px-2 py-0.5 text-xs bg-slate-800 text-slate-300 rounded-md border border-slate-700">
                            {agent.category}
                          </span>
                          {renderStatusBadge(agent.status)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-slate-300 mb-4 line-clamp-2">
                    {agent.description}
                  </p>

                  {/* Color tag assignment */}
                  <div className="flex items-center space-x-2 mb-4">
                    <Palette className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-[10px] text-slate-400">Kolor karty:</span>
                    {(['indigo', 'emerald', 'rose', 'amber', 'violet'] as const).map((col) => (
                      <button
                        key={col}
                        onClick={() => onUpdateAgentColor && onUpdateAgentColor(agent.id, col)}
                        className={`w-3.5 h-3.5 rounded-full transition-all ${
                          col === 'indigo' ? 'bg-indigo-500' : col === 'emerald' ? 'bg-emerald-500' : col === 'rose' ? 'bg-rose-500' : col === 'amber' ? 'bg-amber-500' : 'bg-violet-500'
                        } ${agent.cardColor === col ? 'ring-2 ring-white' : 'opacity-60 hover:opacity-100'}`}
                        title={`Ustaw kolor ${col}`}
                      />
                    ))}
                  </div>

                  {/* Task completion history mini status bar */}
                  <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800/80 mb-4">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span>Ostatnia historia zadań</span>
                      <button
                        onClick={() => setPerformanceModalAgent(agent)}
                        className="font-mono text-indigo-400 hover:underline flex items-center gap-1"
                      >
                        <TrendingUp className="w-3 h-3" /> {agent.successRate}% sukcesu
                      </button>
                    </div>
                    <div className="flex items-center space-x-1 h-2.5">
                      {(agent.taskHistory || ['success', 'success', 'success', 'success', 'success']).map((res: string, i: number) => (
                        <div
                          key={i}
                          className={`flex-1 rounded-sm h-full transition-all ${
                            res === 'success' ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                          title={res === 'success' ? 'Zadanie zakończone sukcesem' : 'Zadanie nie powiodło się'}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Rich Text / Note Editor for documentation */}
                  <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800/80 mb-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <FileText className="w-3 h-3 text-indigo-400" /> Dokumentacja i Notatki
                      </span>
                      <button
                        onClick={() => {
                          if (isEditingDoc) {
                            if (onUpdateAgentDocumentation) {
                              onUpdateAgentDocumentation(agent.id, docContent);
                            }
                            setEditingDocAgentId(null);
                          } else {
                            setEditingDocAgentId(agent.id);
                            setDocContent(agent.documentation || '');
                          }
                        }}
                        className="text-[10px] text-indigo-400 hover:underline"
                      >
                        {isEditingDoc ? 'Zapisz' : 'Edytuj'}
                      </button>
                    </div>

                    {isEditingDoc ? (
                      <textarea
                        rows={3}
                        value={docContent}
                        onChange={(e) => setDocContent(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500 mt-1 font-mono"
                        placeholder="Dodaj notatki lub wytyczne persona..."
                      />
                    ) : (
                      <p className="text-xs text-slate-400 italic">
                        {agent.documentation || 'Brak dodatkowej dokumentacji. Kliknij "Edytuj", aby dodać notatki.'}
                      </p>
                    )}
                  </div>

                  {/* System prompt preview */}
                  <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800/80 mb-4">
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Terminal className="w-3 h-3 text-indigo-400" /> Instrukcje Systemowe
                    </div>
                    <p className="text-xs text-slate-400 font-mono line-clamp-2">
                      {agent.systemPrompt}
                    </p>
                  </div>

                  {/* Tools & Model tags */}
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-300 text-xs font-mono rounded border border-indigo-500/20">
                      {agent.model}
                    </span>
                    <span className="px-2 py-0.5 bg-slate-800 text-slate-400 text-xs font-mono rounded border border-slate-700">
                      temp: {agent.temperature}
                    </span>
                    {agent.tools.map((tool: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-slate-800 text-slate-300 text-xs rounded border border-slate-700"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer metrics and action */}
                <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                  <div className="flex items-center space-x-3 text-xs text-slate-400">
                    <span><strong className="text-white">{agent.runsCount}</strong> uruchomień</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onToggleArchiveAgent && onToggleArchiveAgent(agent.id)}
                      className="p-1.5 text-slate-500 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors"
                      title={agent.isArchived ? 'Przywróć z archiwum' : 'Archiwizuj agenta'}
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteAgent(agent.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      title="Usuń"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onSelectForPlayground(agent)}
                      className="inline-flex items-center space-x-1.5 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border border-indigo-500/30"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Testuj</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dependency Visualizer Modal */}
      {isDependencyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative">
            <button
              onClick={() => setIsDependencyModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
              <Network className="w-5 h-5 text-indigo-400" /> Wizualizator Zależności Agentów
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Mapa powiązań i przepływów danych między poszczególnymi agentami w systemie.
            </p>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 space-y-4">
              {agents.map((ag) => (
                <div key={ag.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{ag.avatar}</div>
                    <div>
                      <div className="text-sm font-semibold text-white">{ag.name}</div>
                      <div className="text-xs text-slate-400">Kategoria: {ag.category}</div>
                    </div>
                  </div>
                  <div>
                    {ag.dependsOn && ag.dependsOn.length > 0 ? (
                      <div className="flex items-center space-x-1">
                        <span className="text-[10px] text-slate-400">Zależy od:</span>
                        {ag.dependsOn.map((depId) => {
                          const depAgent = agents.find((a) => a.id === depId);
                          return (
                            <span key={depId} className="px-2 py-0.5 bg-indigo-500/10 text-indigo-300 text-[10px] rounded border border-indigo-500/20">
                              {depAgent?.name || depId}
                            </span>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-500 italic">Brak zależności (Samodzielny)</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setIsDependencyModalOpen(false)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl text-xs font-semibold transition-all shadow-md"
              >
                Zamknij
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Performance Insight Modal (30-day success rate trend) */}
      {performanceModalAgent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative">
            <button
              onClick={() => setPerformanceModalAgent(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" /> Analiza Wydajności: {performanceModalAgent.name}
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Trend wskaźnika sukcesu w ciągu ostatnich 30 dni.
            </p>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceModalAgent.dailySuccessRates || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis domain={[80, 100]} stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff' }}
                  />
                  <Line type="monotone" dataKey="rate" stroke="#6366f1" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setPerformanceModalAgent(null)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl text-xs font-semibold transition-all shadow-md"
              >
                Zamknij
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Templates Gallery Modal */}
      {isTemplateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative">
            <button
              onClick={() => setIsTemplateModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" /> Galeria Szablonów Agentów
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Wybierz wstępnie skonfigurowanego agenta, aby natychmiast sklonować go do swojego rejestru.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {AGENT_TEMPLATES.map((tmpl, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-indigo-500 transition-all group"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-xl mb-3">
                      {tmpl.avatar}
                    </div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-indigo-300 mb-1">{tmpl.name}</h3>
                    <p className="text-xs text-slate-400 line-clamp-3 mb-4">{tmpl.description}</p>
                  </div>
                  <button
                    onClick={() => handleCloneTemplate(tmpl)}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-lg text-xs font-medium transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Użyj Szablonu</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Agent Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" /> Utwórz Niestandardowego Agenta AI
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Skonfiguruj instrukcje systemowe, parametry modelu oraz narzędzia operacyjne.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="col-span-3">
                  <label className="block text-xs font-medium text-slate-300 mb-1">Nazwa Agenta</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="np. Optymalizator Bazy Danych"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Awatar</label>
                  <input
                    type="text"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-center text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Opis</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Krótkie podsumowanie tego, co robi ten agent..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Model Gemini</label>
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                    <option value="gemini-2.5-pro">gemini-2.5-pro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Kategoria</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Początkowy Status</label>
                  <select
                    value={agentStatus}
                    onChange={(e) => setAgentStatus(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="idle">Bezczynny (Idle)</option>
                    <option value="active">Aktywny (Active)</option>
                    <option value="degraded">Upośledzony (Degraded)</option>
                    <option value="error">Błąd (Error)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Kolor karty</label>
                  <select
                    value={cardColorInput}
                    onChange={(e) => setCardColorInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="indigo">Indigo</option>
                    <option value="emerald">Emerald</option>
                    <option value="rose">Rose</option>
                    <option value="amber">Amber</option>
                    <option value="violet">Violet</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Instrukcje Systemowe / Prompt</label>
                <textarea
                  required
                  rows={4}
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  placeholder="Jesteś ekspertem AI wyspecjalizowanym w..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Temperatura: {temperature}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-full accent-indigo-500 mt-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Narzędzia (rozdzielone przecinkami)</label>
                  <input
                    type="text"
                    value={toolInput}
                    onChange={(e) => setToolInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white"
                >
                  Anuluj
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-5 py-2 rounded-xl text-sm transition-all shadow-lg shadow-indigo-600/20"
                >
                  Zapisz Agenta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
