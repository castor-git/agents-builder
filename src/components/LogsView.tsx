import React, { useState } from 'react';
import { Activity, CheckCircle2, Clock, Zap, ShieldCheck, BarChart2, Download, Upload, Trash2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

export const LogsView: React.FC = () => {
  const metrics = [
    { label: 'Wszystkie Uruchomienia', value: '5,004', change: '+12.4%', icon: Activity },
    { label: 'Wskaźnik Sukcesu', value: '98.2%', change: '+0.4%', icon: ShieldCheck },
    { label: 'Średnie Opóźnienie', value: '1.42s', change: '-0.2s', icon: Clock },
    { label: 'Przetworzone Tokeny', value: '1.4M', change: '+18%', icon: Zap },
  ];

  const agentTaskCounts = [
    { name: 'CodeAudit Pro', Sukcesy: 1398, Błędy: 22 },
    { name: 'Content Strategist', Sukcesy: 856, Błędy: 34 },
    { name: 'Data Analyst Bot', Sukcesy: 648, Błędy: 6 },
    { name: 'Customer Success', Sukcesy: 2259, Błędy: 51 },
  ];

  const comparisonData = [
    { metric: 'Wskaźnik Sukcesu (%)', 'CodeAudit Pro': 98.4, 'Content Strategist': 96.2, 'Data Analyst Bot': 99.1, 'Customer Success': 97.8 },
    { metric: 'Wydajność (skala 0-100)', 'CodeAudit Pro': 95, 'Content Strategist': 90, 'Data Analyst Bot': 98, 'Customer Success': 92 },
  ];

  const [recentLogs, setRecentLogs] = useState([
    { id: 'l-1', time: '19:42:15', agent: 'CodeAudit Pro', action: 'Skan bezpieczeństwa OWASP na PR #142', duration: '1,240ms', status: 'sukces' },
    { id: 'l-2', time: '19:30:10', agent: 'Content Strategist AI', action: 'Wygenerowano zarys białej księgi technicznej', duration: '1,890ms', status: 'sukces' },
    { id: 'l-3', time: '19:15:02', agent: 'Data Analyst Bot', action: 'Wykrywanie anomalii i korelacji JSON', duration: '950ms', status: 'sukces' },
    { id: 'l-4', time: '18:50:44', agent: 'Customer Success Copilot', action: 'Rozwiązano zgłoszenie eskalacji SLA #889', duration: '1,120ms', status: 'sukces' },
    { id: 'l-5', time: '18:12:30', agent: 'CodeAudit Pro', action: 'Audyt restrykcyjności typów TypeScript', duration: '1,450ms', status: 'sukces' },
  ]);

  const logFileInputRef = React.useRef<HTMLInputElement>(null);

  const exportLogsCsv = () => {
    const headers = ['ID', 'Czas', 'Agent', 'Działanie', 'Czas trwania', 'Status'];
    const rows = recentLogs.map((l) => [l.id, l.time, `"${l.agent}"`, `"${l.action}"`, l.duration, l.status]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `agent-activity-logs-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const exportAllHistoryJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(recentLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `all-activity-history-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportLogs = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split('\n').slice(1);
        const imported = lines.filter(Boolean).map((line, idx) => {
          const parts = line.split(',');
          return {
            id: `imported-${idx}`,
            time: parts[1] || '00:00:00',
            agent: parts[2]?.replace(/"/g, '') || 'Agent',
            action: parts[3]?.replace(/"/g, '') || 'Zadanie',
            duration: parts[4] || '1,000ms',
            status: parts[5] || 'sukces'
          };
        });
        if (imported.length > 0) {
          setRecentLogs(imported);
          alert(`Pomyślnie zaimportowano ${imported.length} wpisów logów.`);
        }
      } catch (err) {
        console.error(err);
        alert('Błąd podczas importu pliku CSV.');
      }
      if (logFileInputRef.current) {
        logFileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleClearAllLogs = () => {
    if (confirm('Czy na pewno chcesz wyczyścić całą historię logów? Ta operacja jest nieodwracalna.')) {
      setRecentLogs([]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hidden file input for logs import */}
      <input
        type="file"
        ref={logFileInputRef}
        onChange={handleImportLogs}
        accept=".csv"
        className="hidden"
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Activity className="w-7 h-7 text-indigo-400" /> Logi Wykonania i Wydajność
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitoruj uruchomienia agentów, zużycie tokenów, metryki opóźnień oraz ścieżki audytu w czasie rzeczywistym.
          </p>
        </div>
        <div className="flex items-center space-x-3 flex-wrap gap-2">
          {recentLogs.length > 0 && (
            <button
              onClick={handleClearAllLogs}
              className="inline-flex items-center space-x-2 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all border border-rose-500/30 shadow-md"
              title="Wyczyść wszystkie logi"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Wyczyść Logi</span>
            </button>
          )}
          <button
            onClick={() => logFileInputRef.current?.click()}
            className="inline-flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-xs font-semibold transition-all border border-slate-700 shadow-md"
          >
            <Upload className="w-3.5 h-3.5 text-indigo-400" />
            <span>Importuj CSV</span>
          </button>
          <button
            onClick={exportAllHistoryJson}
            className="inline-flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-xs font-semibold transition-all border border-slate-700 shadow-md"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>Eksportuj Całość (JSON)</span>
          </button>
          <button
            onClick={exportLogsCsv}
            className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-md shadow-indigo-600/20"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Eksportuj CSV</span>
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m, idx) => {
          const Icon = m.icon;
          return (
            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-slate-400">{m.label}</span>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-white">{m.value}</span>
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  {m.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recharts Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Success vs Failed Tasks per Agent */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-indigo-400" /> Zadania (Sukcesy vs. Błędy)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agentTaskCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff' }}
                />
                <Bar dataKey="Sukcesy" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Błędy" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Side-by-Side Comparison Grouped Bar Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-indigo-400" /> Porównanie Agentów obok siebie
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="metric" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis domain={[80, 100]} stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', color: '#fff' }}
                />
                <Legend />
                <Bar dataKey="CodeAudit Pro" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Content Strategist" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Data Analyst Bot" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Customer Success" fill="#ec4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-400" /> Ostatnia Ścieżka Audytu Agentów
        </h2>

        {recentLogs.length === 0 ? (
          <div className="text-center text-xs text-slate-500 py-12">
            Brak historii logów.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase">
                  <th className="py-3 px-4">Czas</th>
                  <th className="py-3 px-4">Agent</th>
                  <th className="py-3 px-4">Działanie / Podsumowanie Promptu</th>
                  <th className="py-3 px-4">Czas trwania</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-sm">
                {recentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-400">{log.time}</td>
                    <td className="py-3.5 px-4 font-medium text-white">{log.agent}</td>
                    <td className="py-3.5 px-4 text-slate-300">{log.action}</td>
                    <td className="py-3.5 px-4 font-mono text-xs text-indigo-400">{log.duration}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{log.status}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
