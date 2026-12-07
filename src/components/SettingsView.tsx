import React, { useState } from 'react';
import { Settings, Key, ShieldCheck, Sparkles, Check, AlertCircle, Palette } from 'lucide-react';

interface SettingsViewProps {
  apiKey: string;
  onSaveApiKey: (key: string) => void;
  currentTheme: string;
  onThemeChange: (theme: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  apiKey,
  onSaveApiKey,
  currentTheme,
  onThemeChange
}) => {
  const [keyInput, setKeyInput] = useState(apiKey);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveApiKey(keyInput);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Settings className="w-7 h-7 text-indigo-400" /> Ustawienia Platformy i Motywy
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Skonfiguruj klucze API Gemini, motyw kolorystyczny oraz parametry systemowe.
        </p>
      </div>

      {/* Theme Switcher Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Motyw Kolorystyczny aplikacji</h2>
            <p className="text-xs text-slate-400">Wybierz paletę kolorów przewodnich całego interfejsu.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { id: 'slate', name: 'Slate (Standardowy)', color: 'bg-slate-800 border-indigo-500' },
            { id: 'emerald', name: 'Emerald (Zielony)', color: 'bg-emerald-950 border-emerald-500' },
            { id: 'rose', name: 'Rose (Różowy)', color: 'bg-rose-950 border-rose-500' }
          ].map((th) => (
            <button
              key={th.id}
              onClick={() => onThemeChange(th.id)}
              className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
                currentTheme === th.id
                  ? 'border-indigo-500 bg-indigo-950/30 text-white shadow-lg'
                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-4 h-4 rounded-full border ${th.color}`} />
                <span className="text-xs font-semibold">{th.name}</span>
              </div>
              {currentTheme === th.id && <Check className="w-4 h-4 text-indigo-400" />}
            </button>
          ))}
        </div>
      </div>

      {/* API Key Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex items-center space-x-3 pb-6 border-b border-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Key className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Konfiguracja Klucza API Google Gemini</h2>
            <p className="text-xs text-slate-400">
              Podaj swój klucz API Gemini, aby włączyć generowanie AI na żywo dla agentów i przepływów.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">GEMINI_API_KEY</label>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-indigo-500"
            />
            <p className="text-xs text-slate-500 mt-1">
              Twój klucz jest przechowywany bezpiecznie w pamięci sesji przeglądarki na potrzeby żądań wnioskowania.
            </p>
          </div>

          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center space-x-2">
              {apiKey ? (
                <span className="flex items-center gap-1 text-xs text-emerald-400">
                  <ShieldCheck className="w-4 h-4" /> Aktywne API Gemini na żywo
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs text-amber-400">
                  <AlertCircle className="w-4 h-4" /> Działa w trybie inteligentnej symulacji
                </span>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-indigo-600/20"
            >
              {saved ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Zapisano!</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Zapisz Konfigurację</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
