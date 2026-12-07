import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { AgentsView } from './components/AgentsView';
import { WorkflowsView } from './components/WorkflowsView';
import { PlaygroundView } from './components/PlaygroundView';
import { LogsView } from './components/LogsView';
import { SettingsView } from './components/SettingsView';
import { LiveActivityFeed, ActivityEvent } from './components/LiveActivityFeed';
import { INITIAL_AGENTS, INITIAL_WORKFLOWS } from './data/initialData';
import { Agent, Workflow } from './types';
import { AlertTriangle, X } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState('agents');
  const [agents, setAgents] = useState<Agent[]>(() => {
    const cached = localStorage.getItem('CACHED_AGENTS');
    if (cached) {
      try { return JSON.parse(cached); } catch (e) { /* ignore */ }
    }
    return INITIAL_AGENTS;
  });

  const [workflows, setWorkflows] = useState<Workflow[]>(() => {
    const cached = localStorage.getItem('CACHED_WORKFLOWS');
    if (cached) {
      try { return JSON.parse(cached); } catch (e) { /* ignore */ }
    }
    return INITIAL_WORKFLOWS;
  });

  const [selectedAgent, setSelectedAgent] = useState<Agent>(INITIAL_AGENTS[0]);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('GEMINI_API_KEY') || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFeedOpen, setIsFeedOpen] = useState(true);
  const [currentTheme, setCurrentTheme] = useState(() => localStorage.getItem('APP_THEME') || 'slate');

  // Proactive toast alert state
  const [failureAlert, setFailureAlert] = useState<{ workflowName: string; workflowId: string } | null>(null);

  const [activityEvents, setActivityEvents] = useState<ActivityEvent[]>([
    { id: 'e-1', timestamp: '19:42:15', text: 'Zainicjalizowano potok przeglądu kodu PR #142', type: 'success' },
    { id: 'e-2', timestamp: '19:30:10', text: 'Agent Content Strategist zakończył pisanie białej księgi', type: 'info' }
  ]);

  const addActivityEvent = (text: string, type: 'success' | 'info' | 'warning' = 'info') => {
    const newEvent: ActivityEvent = {
      id: `e-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      text,
      type
    };
    setActivityEvents((prev) => [newEvent, ...prev].slice(0, 30));
  };

  const handleUpdateAgentPrompt = (id: string, systemPrompt: string) => {
    const updated = agents.map((a) => (a.id === id ? { ...a, systemPrompt } : a));
    setAgents(updated);
    localStorage.setItem('CACHED_AGENTS', JSON.stringify(updated));
    addActivityEvent(`Zoptymalizowano prompt systemowy dla agenta o ID ${id}`, 'success');
  };

  const handleAddAgent = (newAgent: Agent) => {
    const updated = [newAgent, ...agents];
    setAgents(updated);
    localStorage.setItem('CACHED_AGENTS', JSON.stringify(updated));
    addActivityEvent(`Utworzono nowego agenta: "${newAgent.name}"`, 'success');
  };

  const handleDeleteAgent = (id: string) => {
    const target = agents.find((a) => a.id === id);
    const updated = agents.filter((a) => a.id !== id);
    setAgents(updated);
    localStorage.setItem('CACHED_AGENTS', JSON.stringify(updated));
    if (target) {
      addActivityEvent(`Usunięto agenta: "${target.name}"`, 'warning');
    }
  };

  const handleDeleteMultipleAgents = (ids: string[]) => {
    const updated = agents.filter((a) => !ids.includes(a.id));
    setAgents(updated);
    localStorage.setItem('CACHED_AGENTS', JSON.stringify(updated));
    addActivityEvent(`Usunięto ${ids.length} agentów w trybie grupowym`, 'warning');
  };

  const handleUpdateAgentStatus = (ids: string[], status: 'idle' | 'active' | 'error' | 'degraded') => {
    const updated = agents.map((a) => (ids.includes(a.id) ? { ...a, status } : a));
    setAgents(updated);
    localStorage.setItem('CACHED_AGENTS', JSON.stringify(updated));
    addActivityEvent(`Zmieniono status dla ${ids.length} agentów na: ${status}`, 'info');
  };

  const handleUpdateAgentDocumentation = (id: string, documentation: string) => {
    const updated = agents.map((a) => (a.id === id ? { ...a, documentation } as any : a));
    setAgents(updated);
    localStorage.setItem('CACHED_AGENTS', JSON.stringify(updated));
    addActivityEvent(`Zaktualizowano dokumentację dla agenta o ID ${id}`, 'info');
  };

  const handleUpdateAgentColor = (id: string, cardColor: string) => {
    const updated = agents.map((a) => (a.id === id ? { ...a, cardColor } : a));
    setAgents(updated);
    localStorage.setItem('CACHED_AGENTS', JSON.stringify(updated));
  };

  const handleToggleArchiveAgent = (id: string) => {
    const updated = agents.map((a) => (a.id === id ? { ...a, isArchived: !a.isArchived } : a));
    setAgents(updated);
    localStorage.setItem('CACHED_AGENTS', JSON.stringify(updated));
    addActivityEvent(`Zmieniono stan archiwizacji agenta ${id}`, 'info');
  };

  const handleCloneAgent = (agent: Agent) => {
    const cloned: Agent = {
      ...agent,
      id: `agent-${Date.now()}`,
      name: `${agent.name} (Kopia)`,
      createdAt: new Date().toISOString().split('T')[0],
      runsCount: 0
    };
    handleAddAgent(cloned);
  };

  const handleAddWorkflow = (newWf: Workflow) => {
    const updated = [newWf, ...workflows];
    setWorkflows(updated);
    localStorage.setItem('CACHED_WORKFLOWS', JSON.stringify(updated));
    addActivityEvent(`Utworzono nowy przepływ: "${newWf.name}"`, 'success');
  };

  const handleUpdateWorkflow = (wf: Workflow) => {
    const updated = workflows.map((w) => (w.id === wf.id ? wf : w));
    setWorkflows(updated);
    localStorage.setItem('CACHED_WORKFLOWS', JSON.stringify(updated));
  };

  const handleRunWorkflow = (wfId: string) => {
    const updated = workflows.map((w) => (w.id === wfId ? { ...w, status: 'success', lastRun: new Date().toISOString().replace('T', ' ').substring(0, 16), successCount: (w.successCount || 10) + 1 } as any : w));
    setWorkflows(updated);
    localStorage.setItem('CACHED_WORKFLOWS', JSON.stringify(updated));
    const wf = workflows.find((w) => w.id === wfId);
    if (wf) {
      addActivityEvent(`Uruchomiono pomyślnie przepływ: "${wf.name}"`, 'success');
    }
  };

  const handleUpdateWorkflowSchedule = (wfId: string, schedule: string) => {
    const updated = workflows.map((w: any) => (w.id === wfId ? { ...w, schedule } : w));
    setWorkflows(updated);
    localStorage.setItem('CACHED_WORKFLOWS', JSON.stringify(updated));
    addActivityEvent(`Zaktualizowano harmonogram dla przepływu ${wfId}`, 'info');
  };

  const handleSelectForPlayground = (agent: Agent) => {
    setSelectedAgent(agent);
    setActiveTab('playground');
    addActivityEvent(`Otwarto w placu zabaw agenta: "${agent.name}"`, 'info');
  };

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('GEMINI_API_KEY', key);
    addActivityEvent('Zaktualizowano klucz API Gemini', 'success');
  };

  const handleThemeChange = (theme: string) => {
    setCurrentTheme(theme);
    localStorage.setItem('APP_THEME', theme);
    addActivityEvent(`Zmieniono motyw interfejsu na: ${theme}`, 'info');
  };

  const getThemeClass = () => {
    switch (currentTheme) {
      case 'emerald': return 'bg-emerald-950 text-emerald-50';
      case 'rose': return 'bg-rose-950 text-rose-50';
      case 'slate':
      default: return 'bg-slate-950 text-slate-100';
    }
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors ${getThemeClass()}`}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        apiKeyConfigured={Boolean(apiKey)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isFeedOpen={isFeedOpen}
        setIsFeedOpen={setIsFeedOpen}
      />

      {/* Proactive Alert Toast Notification */}
      {failureAlert && (
        <div className="fixed top-20 right-4 z-50 bg-rose-900/90 border border-rose-500 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 backdrop-blur-md animate-bounce">
          <AlertTriangle className="w-5 h-5 text-rose-300 flex-shrink-0" />
          <div className="text-xs">
            <strong>Błąd Wykonania Przepływu!</strong> Przepływ „{failureAlert.workflowName}” napotkał problem.
            <button
              onClick={() => { setActiveTab('logs'); setFailureAlert(null); }}
              className="ml-2 underline font-semibold text-rose-200 hover:text-white"
            >
              Przejdź do logów
            </button>
          </div>
          <button onClick={() => setFailureAlert(null)} className="text-rose-300 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex-1 flex relative">
        <main className={`flex-1 transition-all ${isFeedOpen ? 'mr-80' : 'mr-0'}`}>
          {activeTab === 'agents' && (
            <AgentsView
              agents={agents}
              onAddAgent={handleAddAgent}
              onDeleteAgent={handleDeleteAgent}
              onDeleteMultipleAgents={handleDeleteMultipleAgents}
              onUpdateAgentStatus={handleUpdateAgentStatus}
              onUpdateAgentDocumentation={handleUpdateAgentDocumentation}
              onUpdateAgentColor={handleUpdateAgentColor}
              onUpdateAgentPrompt={handleUpdateAgentPrompt}
              onToggleArchiveAgent={handleToggleArchiveAgent}
              onCloneAgent={handleCloneAgent}
              onSelectForPlayground={handleSelectForPlayground}
              searchQuery={searchQuery}
            />
          )}
          {activeTab === 'workflows' && (
            <WorkflowsView
              workflows={workflows}
              agents={agents}
              onAddWorkflow={handleAddWorkflow}
              onRunWorkflow={handleRunWorkflow}
              searchQuery={searchQuery}
              onUpdateWorkflowSchedule={handleUpdateWorkflowSchedule}
              onUpdateWorkflow={handleUpdateWorkflow}
            />
          )}
          {activeTab === 'playground' && (
            <PlaygroundView
              agents={agents}
              selectedAgent={selectedAgent}
              onSelectAgent={setSelectedAgent}
            />
          )}
          {activeTab === 'logs' && <LogsView />}
          {activeTab === 'settings' && (
            <SettingsView
              apiKey={apiKey}
              onSaveApiKey={handleSaveApiKey}
              currentTheme={currentTheme}
              onThemeChange={handleThemeChange}
            />
          )}
        </main>

        <LiveActivityFeed
          isOpen={isFeedOpen}
          onClose={() => setIsFeedOpen(false)}
          events={activityEvents}
        />
      </div>
    </div>
  );
}

export default App;
