import React, { useState, useRef, useEffect } from 'react';
import { Workflow, Agent, WorkflowNode } from '../types';
import { WORKFLOW_TEMPLATES, WorkflowTemplate } from '../data/templates';
import { GitBranch, Play, Plus, CheckCircle2, Clock, Trash2, ArrowRight, Sparkles, Terminal, Download, Upload, Calendar, Bell, Tag, Layers, Info, Move, Search } from 'lucide-react';

interface WorkflowsViewProps {
  workflows: Workflow[];
  agents: Agent[];
  onAddWorkflow: (wf: Workflow) => void;
  onRunWorkflow: (wfId: string) => void;
  searchQuery?: string;
  onUpdateWorkflowSchedule?: (wfId: string, schedule: string) => void;
  onUpdateWorkflow?: (wf: Workflow) => void;
}

export const WorkflowsView: React.FC<WorkflowsViewProps> = ({
  workflows,
  agents,
  onAddWorkflow,
  onRunWorkflow,
  searchQuery = '',
  onUpdateWorkflowSchedule,
  onUpdateWorkflow
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState(agents[0]?.id || '');
  const [tagInput, setTagInput] = useState('CI/CD, Automatyzacja');
  const [selectedTagFilter, setSelectedTagFilter] = useState<string>('all');
  const [workflowSearchFilter, setWorkflowSearchFilter] = useState<string>('');

  const [isRunning, setIsRunning] = useState<string | null>(null);
  const [executionOutput, setExecutionOutput] = useState<{ logs: string[]; result: any } | null>(null);

  // DAG Visualizer & Interactive Drag State
  const [isDagModalOpen, setIsDagModalOpen] = useState(false);
  const [activeWorkflowForDag, setActiveWorkflowForDag] = useState<Workflow | null>(null);
  const [selectedDagNode, setSelectedDagNode] = useState<WorkflowNode | null>(null);
  const [draggedNodeIndex, setDraggedNodeIndex] = useState<number | null>(null);

  // Schedule Modal State
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [activeWorkflowForSchedule, setActiveWorkflowForSchedule] = useState<Workflow | null>(null);
  const [scheduleCron, setScheduleCron] = useState('0 9 * * *');
  const [scheduleFrequency, setScheduleFrequency] = useState('Codziennie o 9:00');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-save active workflow changes to localStorage periodically
  useEffect(() => {
    const timer = setInterval(() => {
      if (workflows && workflows.length > 0) {
        localStorage.setItem('CACHED_WORKFLOWS', JSON.stringify(workflows));
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [workflows]);

  // Extract all unique tags
  const allTags = Array.from(
    new Set(workflows.flatMap((wf) => wf.tags || []))
  );

  const filteredWorkflows = workflows.filter((wf) => {
    const matchesGlobalSearch =
      wf.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      wf.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDedicatedSearch =
      wf.name.toLowerCase().includes(workflowSearchFilter.toLowerCase()) ||
      (wf.tags && wf.tags.some(t => t.toLowerCase().includes(workflowSearchFilter.toLowerCase())));

    const matchesTag =
      selectedTagFilter === 'all' || (wf.tags && wf.tags.includes(selectedTagFilter));

    return matchesGlobalSearch && matchesDedicatedSearch && matchesTag;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const tags = tagInput.split(',').map((t) => t.trim()).filter(Boolean);

    const newWf: Workflow = {
      id: `wf-${Date.now()}`,
      name,
      description: description || 'Sekwencyjny potok wieloagentowy.',
      nodes: [
        { id: 'n-1', name: 'Pobieranie Wejścia', type: 'transform', prompt: 'Pobierz i oczyść surowe zapytanie użytkownika', x: 50, y: 100 },
        { id: 'n-2', name: 'Główny Agent', type: 'agent', agentId: selectedAgentId, prompt: 'Wykonaj wyspecjalizowane instrukcje agenta na pobranych danych', x: 350, y: 100 },
        { id: 'n-3', name: 'Formater', type: 'output', prompt: 'Sformatuj końcowy wynik wyjściowy', x: 650, y: 100 }
      ],
      connections: [
        { id: 'c-1', from: 'n-1', to: 'n-2' },
        { id: 'c-2', from: 'n-2', to: 'n-3' }
      ],
      status: 'idle',
      schedule: 'Brak harmonogramu',
      tags: tags.length > 0 ? tags : ['Ogólne'],
      successCount: 0,
      failureCount: 0
    };

    onAddWorkflow(newWf);
    setIsModalOpen(false);
    setName('');
    setDescription('');
  };

  const handleCloneWorkflowTemplate = (tmpl: WorkflowTemplate) => {
    const newWf: Workflow = {
      id: `wf-${Date.now()}`,
      name: tmpl.name,
      description: tmpl.description,
      nodes: tmpl.nodes as any,
      connections: [
        { id: 'c1', from: tmpl.nodes[0]?.id || 'n1', to: tmpl.nodes[1]?.id || 'n2' },
        { id: 'c2', from: tmpl.nodes[1]?.id || 'n2', to: tmpl.nodes[2]?.id || 'n3' }
      ],
      status: 'idle',
      schedule: 'Brak harmonogramu',
      tags: tmpl.tags,
      successCount: 0,
      failureCount: 0
    };
    onAddWorkflow(newWf);
    setIsTemplateModalOpen(false);
  };

  const executePipeline = async (wf: Workflow) => {
    setIsRunning(wf.id);
    setExecutionOutput(null);
    try {
      const res = await fetch('/api/workflow/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workflow: wf, input: 'Przykładowy ładunek testowy do wykonania potoku' })
      });
      const data = await res.json();
      setExecutionOutput({ logs: data.logs || [], result: data.nodeResults });
      onRunWorkflow(wf.id);
    } catch (err) {
      console.error(err);
      // Proactive alert on failure
      window.dispatchEvent(new CustomEvent('workflow-failed', { detail: { workflowName: wf.name, workflowId: wf.id } }));
    } finally {
      setIsRunning(null);
    }
  };

  const exportWorkflowJson = (wf: Workflow) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(wf, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${wf.name.toLowerCase().replace(/\s+/g, '-')}-workflow.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsedWorkflow = JSON.parse(content);
        if (parsedWorkflow && parsedWorkflow.name && parsedWorkflow.nodes) {
          const importedWf: Workflow = {
            ...parsedWorkflow,
            id: `wf-${Date.now()}`,
            status: 'idle'
          };
          onAddWorkflow(importedWf);
          alert(`Pomyślnie zaimportowano przepływ: "${importedWf.name}"!`);
        } else {
          alert('Nieprawidłowy format pliku JSON dla przepływu.');
        }
      } catch (err) {
        console.error(err);
        alert('Błąd podczas parsowania pliku JSON.');
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeWorkflowForSchedule && onUpdateWorkflowSchedule) {
      onUpdateWorkflowSchedule(activeWorkflowForSchedule.id, scheduleFrequency);
    }
    setIsScheduleModalOpen(false);
    setActiveWorkflowForSchedule(null);
  };

  const handleDragStart = (index: number) => {
    setDraggedNodeIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedNodeIndex === null || draggedNodeIndex === index) return;
    if (!activeWorkflowForDag) return;

    const newNodes = [...activeWorkflowForDag.nodes];
    const draggedItem = newNodes[draggedNodeIndex];
    newNodes.splice(draggedNodeIndex, 1);
    newNodes.splice(index, 0, draggedItem);

    const updatedWf = {
      ...activeWorkflowForDag,
      nodes: newNodes
    };
    setActiveWorkflowForDag(updatedWf);
    if (onUpdateWorkflow) onUpdateWorkflow(updatedWf);
    setDraggedNodeIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedNodeIndex(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Hidden file input for import */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept=".json"
        className="hidden"
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <GitBranch className="w-7 h-7 text-indigo-400" /> Przepływy Wieloagentowe
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Połącz wyspecjalizowane agenty AI w zautomatyzowane potoki sekwencyjne lub skierowane grafy acycliczne (DAG).
          </p>
        </div>
        <div className="flex items-center space-x-3 flex-wrap gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium px-4 py-2.5 rounded-xl transition-all border border-slate-700 shadow-md text-xs"
          >
            <Upload className="w-4 h-4 text-indigo-400" />
            <span>Importuj JSON</span>
          </button>
          <button
            onClick={() => setIsTemplateModalOpen(true)}
            className="inline-flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium px-4 py-2.5 rounded-xl transition-all border border-slate-700 shadow-md text-xs"
          >
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Szablony</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-600/20 text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Nowy Potok</span>
          </button>
        </div>
      </div>

      {/* Dedicated Search Filter and Tag Filtering Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-xl">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={workflowSearchFilter}
            onChange={(e) => setWorkflowSearchFilter(e.target.value)}
            placeholder="Szukaj po nazwie lub tagu..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto pb-1">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 mr-1">
            <Tag className="w-3.5 h-3.5" /> Tagi:
          </span>
          <button
            onClick={() => setSelectedTagFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              selectedTagFilter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            Wszystkie
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTagFilter(tag)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                selectedTagFilter === tag
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {filteredWorkflows.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
          <p>Brak przepływów pasujących do kryteriów wyszukiwania lub tagu.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredWorkflows.map((wf) => {
            const success = wf.successCount ?? 10;
            const failure = wf.failureCount ?? 1;
            const total = success + failure;
            const successRatio = total > 0 ? Math.round((success / total) * 100) : 100;

            return (
              <div
                key={wf.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl transition-all hover:border-slate-700"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <div className="flex items-center space-x-3 flex-wrap gap-2">
                      <h3 className="text-lg font-semibold text-white">{wf.name}</h3>
                      <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full flex items-center gap-1 ${
                        wf.status === 'success'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                      }`}>
                        <CheckCircle2 className="w-3 h-3" /> {wf.status}
                      </span>
                      {wf.schedule && wf.schedule !== 'Brak harmonogramu' && (
                        <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {wf.schedule}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-400 mt-1">{wf.description}</p>
                    
                    {/* Success Rate Summary Card / Progress Bar */}
                    <div className="mt-4 bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 max-w-sm space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Wskaźnik sukcesu wykonań</span>
                        <span className="font-mono text-emerald-400 font-bold">{successRatio}% ({success} / {total})</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden flex">
                        <div
                          className="bg-emerald-500 h-full transition-all"
                          style={{ width: `${successRatio}%` }}
                        />
                        <div
                          className="bg-rose-500 h-full transition-all"
                          style={{ width: `${100 - successRatio}%` }}
                        />
                      </div>
                    </div>

                    {/* Workflow Tags */}
                    {wf.tags && wf.tags.length > 0 && (
                      <div className="flex items-center space-x-1.5 mt-3">
                        {wf.tags.map((t, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-slate-950 text-indigo-300 text-[10px] font-mono rounded border border-indigo-500/20">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 flex-wrap gap-2">
                    {wf.lastRun && (
                      <span className="text-xs text-slate-500 flex items-center gap-1 mr-2">
                        <Clock className="w-3.5 h-3.5" /> Bieg: {wf.lastRun}
                      </span>
                    )}
                    <button
                      onClick={() => {
                        setActiveWorkflowForDag(wf);
                        setSelectedDagNode(null);
                        setIsDagModalOpen(true);
                      }}
                      className="inline-flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-semibold transition-all border border-slate-700"
                      title="Interaktywna Wizualizacja DAG"
                    >
                      <Layers className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Wizualizuj DAG</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveWorkflowForSchedule(wf);
                        setScheduleFrequency(wf.schedule || 'Codziennie o 9:00');
                        setIsScheduleModalOpen(true);
                      }}
                      className="inline-flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-semibold transition-all border border-slate-700"
                      title="Harmonogram wykonania"
                    >
                      <Bell className="w-3.5 h-3.5 text-violet-400" />
                      <span>Harmonogram</span>
                    </button>
                    <button
                      onClick={() => exportWorkflowJson(wf)}
                      className="inline-flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-semibold transition-all border border-slate-700"
                      title="Eksportuj konfigurację jako JSON"
                    >
                      <Download className="w-3.5 h-3.5 text-indigo-400" />
                      <span>JSON</span>
                    </button>
                    <button
                      disabled={isRunning === wf.id}
                      onClick={() => executePipeline(wf)}
                      className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-md shadow-indigo-600/20"
                    >
                      <Play className={`w-3.5 h-3.5 ${isRunning === wf.id ? 'animate-spin' : ''}`} />
                      <span>{isRunning === wf.id ? 'Wykonywanie...' : 'Uruchom'}</span>
                    </button>
                  </div>
                </div>

                {/* Visual Node Chain */}
                <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800/80 overflow-x-auto">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1">
                    <Terminal className="w-3.5 h-3.5 text-indigo-400" /> Kroki Potoku DAG
                  </div>
                  <div className="flex items-center space-x-3 min-w-max py-2">
                    {wf.nodes.map((node, idx) => (
                      <React.Fragment key={node.id}>
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 min-w-[200px] shadow-md">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-mono text-indigo-400 uppercase">Krok {idx + 1}</span>
                            <span className="text-xs text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">
                              {node.type}
                            </span>
                          </div>
                          <div className="text-sm font-semibold text-white mb-1">{node.name}</div>
                          <div className="text-xs text-slate-400 line-clamp-1">{node.prompt}</div>
                        </div>
                        {idx < wf.nodes.length - 1 && (
                          <ArrowRight className="w-5 h-5 text-slate-600 flex-shrink-0" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Execution Output Preview if run */}
                {executionOutput && isRunning === null && (
                  <div className="mt-4 bg-slate-950 rounded-xl p-4 border border-indigo-500/30">
                    <div className="text-xs font-semibold text-emerald-400 mb-2 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Logi Wykonania Potoku i Wyniki
                    </div>
                    <div className="space-y-1 font-mono text-xs text-slate-300 max-h-40 overflow-y-auto">
                      {executionOutput.logs.map((log, i) => (
                        <div key={i} className="text-slate-400">{log}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive DAG Visualizer Modal with Drag-and-Drop and Click Inspector */}
      {isDagModalOpen && activeWorkflowForDag && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl p-6 shadow-2xl relative">
            <button
              onClick={() => setIsDagModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" /> Interaktywny Graf DAG (Przeciągnij aby zmienić kolejność)
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Kliknij na dowolny węzeł, aby podejrzeć jego szczegóły systemowe. Przeciągaj węzły, aby zmienić ich kolejność.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4 max-h-96 overflow-y-auto">
                {activeWorkflowForDag.nodes.map((node, idx) => (
                  <React.Fragment key={node.id}>
                    <div
                      draggable
                      onDragStart={() => handleDragStart(idx)}
                      onDragOver={(e) => handleDragOver(e, idx)}
                      onDragEnd={handleDragEnd}
                      onClick={() => setSelectedDagNode(node)}
                      className={`w-full bg-slate-900 border rounded-xl p-3 shadow-lg flex items-center justify-between cursor-pointer transition-all ${
                        selectedDagNode?.id === node.id ? 'border-indigo-500 bg-indigo-950/30' : 'border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Move className="w-4 h-4 text-slate-500 cursor-grab" />
                        <div className="w-6 h-6 rounded bg-indigo-500/20 text-indigo-300 font-mono text-[10px] flex items-center justify-center font-bold">
                          {idx + 1}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-white">{node.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono line-clamp-1">{node.prompt}</div>
                        </div>
                      </div>
                      <span className="px-1.5 py-0.5 bg-slate-800 text-slate-300 text-[9px] uppercase font-mono rounded">
                        {node.type}
                      </span>
                    </div>

                    {idx < activeWorkflowForDag.nodes.length - 1 && (
                      <div className="flex flex-col items-center">
                        <div className="w-0.5 h-3 bg-indigo-500/60"></div>
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Node Inspector Panel */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-indigo-400" /> Szczegóły Węzła
                  </h3>
                  {selectedDagNode ? (
                    <div className="space-y-3 text-xs">
                      <div>
                        <span className="text-slate-500 block">Nazwa kroku:</span>
                        <strong className="text-white text-sm">{selectedDagNode.name}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Typ:</span>
                        <span className="font-mono text-indigo-400 uppercase">{selectedDagNode.type}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Prompt / Instrukcja operacji:</span>
                        <div className="bg-slate-900 border border-slate-800 p-2 rounded font-mono text-slate-300 mt-1">
                          {selectedDagNode.prompt}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-slate-500 py-12 text-xs">
                      Wybierz węzeł z listy po lewej stronie, aby wyświetlić jego konfigurację.
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-800 text-[10px] text-slate-500">
                  Wskazówka: Możesz przeciągać kafelki pionowo, aby zmodyfikować kolejność potoku.
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setIsDagModalOpen(false)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl text-xs font-semibold transition-all shadow-md"
              >
                Gotowe
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Workflow Templates Gallery Modal */}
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
              <Sparkles className="w-5 h-5 text-indigo-400" /> Galeria Szablonów Przepływów
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Wybierz gotowy potok zadań, aby natychmiast zaimportować go do swojej biblioteki.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {WORKFLOW_TEMPLATES.map((tmpl, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-indigo-500 transition-all group"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-indigo-300 mb-1">{tmpl.name}</h3>
                    <p className="text-xs text-slate-400 line-clamp-3 mb-3">{tmpl.description}</p>
                    <div className="flex flex-wrap gap-1 mb-4">
                      {tmpl.tags.map((t, i) => (
                        <span key={i} className="px-2 py-0.5 bg-slate-900 text-indigo-300 text-[10px] font-mono rounded border border-indigo-500/20">
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => handleCloneWorkflowTemplate(tmpl)}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-lg text-xs font-medium transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Zaimportuj Szablon</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Workflow Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" /> Utwórz Potok Przepływu
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Zdefiniuj nazwę potoku, tagi i przypisz główny węzeł agenta.
            </p>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Nazwa Przepływu</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="np. Zautomatyzowana Triaża Błędów"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Opis</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Podsumowanie zautomatyzowanych kroków..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Tagi (rozdzielone przecinkami)</label>
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="CI/CD, Bezpieczeństwo, Analiza"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Główny Węzeł Agenta</label>
                <select
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  {agents.map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.avatar} {ag.name} ({ag.model})
                    </option>
                  ))}
                </select>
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
                  Utwórz Potok
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {isScheduleModalOpen && activeWorkflowForSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-violet-400" /> Harmonogram Przepływu
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Skonfiguruj cykliczny harmonogram wykonania dla potoku: <strong className="text-white">{activeWorkflowForSchedule.name}</strong>
            </p>

            <form onSubmit={handleSaveSchedule} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Częstotliwość Wykonania</label>
                <select
                  value={scheduleFrequency}
                  onChange={(e) => setScheduleFrequency(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Codziennie o 9:00">Codziennie o 9:00</option>
                  <option value="Co godzinę">Co godzinę</option>
                  <option value="Co tydzień (Poniedziałki)">Co tydzień (Poniedziałki)</option>
                  <option value="Co 15 minut">Co 15 minut</option>
                  <option value="Brak harmonogramu">Wyłączony (Brak harmonogramu)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Wyrażenie Cron (Zaawansowane)</label>
                <input
                  type="text"
                  value={scheduleCron}
                  onChange={(e) => setScheduleCron(e.target.value)}
                  placeholder="0 9 * * *"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm font-mono text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white"
                >
                  Anuluj
                </button>
                <button
                  type="submit"
                  className="bg-violet-600 hover:bg-violet-500 text-white font-medium px-5 py-2 rounded-xl text-sm transition-all shadow-lg shadow-violet-600/20"
                >
                  Zapisz Harmonogram
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
