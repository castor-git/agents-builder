import React from 'react';
import { Activity, Radio, X } from 'lucide-react';

export interface ActivityEvent {
  id: string;
  timestamp: string;
  text: string;
  type: 'success' | 'info' | 'warning';
}

interface LiveActivityFeedProps {
  isOpen: boolean;
  onClose: () => void;
  events: ActivityEvent[];
}

export const LiveActivityFeed: React.FC<LiveActivityFeedProps> = ({ isOpen, onClose, events }) => {
  if (!isOpen) return null;

  return (
    <aside className="fixed right-0 top-16 bottom-0 w-80 bg-slate-900 border-l border-slate-800 z-40 shadow-2xl flex flex-col">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
          <h2 className="text-sm font-bold text-white">Strumień Aktywności na Żywo</h2>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {events.length === 0 ? (
          <div className="text-center text-xs text-slate-500 py-8">
            Brak aktywności. Uruchom zadanie lub potok, aby zobaczyć zdarzenia.
          </div>
        ) : (
          events.map((ev) => (
            <div
              key={ev.id}
              className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 text-xs space-y-1 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-slate-500">{ev.timestamp}</span>
                <span className={`w-2 h-2 rounded-full ${
                  ev.type === 'success' ? 'bg-emerald-400' : ev.type === 'warning' ? 'bg-amber-400' : 'bg-indigo-400'
                }`} />
              </div>
              <p className="text-slate-200">{ev.text}</p>
            </div>
          ))
        )}
      </div>

      <div className="p-3 border-t border-slate-800 bg-slate-950 text-center text-[10px] text-slate-500">
        Połączenie WebSocket z monitorem agentów aktywne
      </div>
    </aside>
  );
};
