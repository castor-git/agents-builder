import { Agent, Workflow } from '../types';

export const INITIAL_AGENTS: Agent[] = [
  {
    id: 'agent-1',
    name: 'CodeAudit Pro',
    description: 'Ekspert ds. przeglądu kodu specjalizujący się w bezpieczeństwie, wydajności oraz czystej architekturze.',
    avatar: '🛡️',
    model: 'gemini-2.5-flash',
    systemPrompt: 'Jesteś CodeAudit Pro, głównym inżynierem oprogramowania i audytorem bezpieczeństwa. Analizuj kod skrupulatnie, wskazuj podatności i zapewniaj zoptymalizowane poprawki.',
    temperature: 0.2,
    tools: ['Analizator Kodu', 'Skaner Bezpieczeństwa', 'Generator Diff'],
    category: 'Inżynieria',
    createdAt: '2026-09-10',
    runsCount: 1420,
    successRate: 98.4,
    status: 'idle',
    taskHistory: ['success', 'success', 'success', 'success', 'success', 'fail', 'success', 'success', 'success', 'success'],
    cardColor: 'indigo',
    dependsOn: [],
    dailySuccessRates: Array.from({ length: 30 }, (_, i) => ({ day: `D-${30 - i}`, rate: 95 + Math.random() * 4 })),
    isArchived: false
  },
  {
    id: 'agent-2',
    name: 'Content Strategist AI',
    description: 'Autonomiczny agent badawczy i generujący treści dla technicznych blogów, whitepaperów i dokumentacji.',
    avatar: '✍️',
    model: 'gemini-2.5-flash',
    systemPrompt: 'Jesteś mistrzem pisarstwa technicznego i strategiem treści. Twórz jasne, angażujące i autorytatywne teksty poparte uporządkowanym formatowaniem markdown.',
    temperature: 0.7,
    tools: ['Wyszukiwanie WWW', 'Generator Zarysu', 'Optymalizator SEO'],
    category: 'Treść',
    createdAt: '2026-09-12',
    runsCount: 890,
    successRate: 96.2,
    status: 'active',
    taskHistory: ['success', 'success', 'fail', 'success', 'success', 'success', 'success', 'success', 'fail', 'success'],
    cardColor: 'emerald',
    dependsOn: ['agent-1'],
    dailySuccessRates: Array.from({ length: 30 }, (_, i) => ({ day: `D-${30 - i}`, rate: 92 + Math.random() * 6 })),
    isArchived: false
  },
  {
    id: 'agent-3',
    name: 'Data Analyst Bot',
    description: 'Wyciąga wnioski, wykrywa anomalie i generuje podsumowania statystyczne z surowych zbiorów danych CSV lub JSON.',
    avatar: '📊',
    model: 'gemini-2.5-flash',
    systemPrompt: 'Jesteś ekspertem ds. nauki o danych. Zapewniaj precyzyjne podsumowania statystyczne, analizy korelacji i praktyczne rekomendacje biznesowe.',
    temperature: 0.1,
    tools: ['Parser JSON', 'Kalkulator Statystyk', 'Generator Wykresów'],
    category: 'Analityka',
    createdAt: '2026-09-15',
    runsCount: 654,
    successRate: 99.1,
    status: 'idle',
    taskHistory: ['success', 'success', 'success', 'success', 'success', 'success', 'success', 'success', 'success', 'success'],
    cardColor: 'amber',
    dependsOn: [],
    dailySuccessRates: Array.from({ length: 30 }, (_, i) => ({ day: `D-${30 - i}`, rate: 97 + Math.random() * 3 })),
    isArchived: false
  },
  {
    id: 'agent-4',
    name: 'Customer Success Copilot',
    description: 'Empatyczny i precyzyjny agent wsparcia wyszkolony w rozwiązywaniu problemów technicznych i SLA.',
    avatar: '💡',
    model: 'gemini-2.5-flash',
    systemPrompt: 'Jesteś współczującym i niezwykle bystrym liderem wsparcia. Rozwiązuj problemy klientów metodycznie, udzielając wskazówek krok po kroku.',
    temperature: 0.4,
    tools: ['Baza Wiedzy', 'Eskalator Zgłoszeń'],
    category: 'Wsparcie',
    createdAt: '2026-09-20',
    runsCount: 2310,
    successRate: 97.8,
    status: 'active',
    taskHistory: ['success', 'success', 'success', 'fail', 'success', 'success', 'success', 'success', 'success', 'fail'],
    cardColor: 'rose',
    dependsOn: ['agent-2'],
    dailySuccessRates: Array.from({ length: 30 }, (_, i) => ({ day: `D-${30 - i}`, rate: 94 + Math.random() * 5 })),
    isArchived: false
  }
];

export const INITIAL_WORKFLOWS: Workflow[] = [
  {
    id: 'wf-1',
    name: 'Zautomatyzowany Przegląd Kodu i Rurociąg Bezpieczeństwa',
    description: 'Pobiera kod PR, przeprowadza audyt bezpieczeństwa przez CodeAudit Pro, generuje notatki z poprawek i powiadamia zespół.',
    nodes: [
      { id: 'node-1', name: 'Pobierz Pull Request', type: 'transform', prompt: 'Pobierz ostatni git diff i zmienione pliki', x: 50, y: 100 },
      { id: 'node-2', name: 'CodeAudit Pro', type: 'agent', agentId: 'agent-1', prompt: 'Przeanalizuj kod pod kątem podatności OWASP i wąskich gardeł wydajnościowych', x: 350, y: 100 },
      { id: 'node-3', name: 'Generuj Raport Podsumowujący', type: 'output', prompt: 'Sformatuj wyniki audytu w podsumowanie markdown', x: 650, y: 100 }
    ],
    connections: [
      { id: 'c-1', from: 'node-1', to: 'node-2' },
      { id: 'c-2', from: 'node-2', to: 'node-3' }
    ],
    lastRun: '2026-09-28 19:42',
    status: 'success',
    schedule: 'Codziennie o 9:00',
    tags: ['Bezpieczeństwo', 'GitHub', 'CI/CD'],
    successCount: 42,
    failureCount: 1
  },
  {
    id: 'wf-2',
    name: 'Głębokie Badania i Generator Artykułów Technicznych',
    description: 'Badany temat, tworzy zarys struktury, pisze szkic z Content Strategist i uruchamia sprawdzanie SEO.',
    nodes: [
      { id: 'node-10', name: 'Badania WWW', type: 'transform', prompt: 'Zbierz najnowsze trendy i dokumentację na dany temat', x: 50, y: 100 },
      { id: 'node-11', name: 'Content Strategist', type: 'agent', agentId: 'agent-2', prompt: 'Napisz kompleksowy przewodnik techniczny na podstawie badań', x: 350, y: 100 },
      { id: 'node-12', name: 'Gotowy do Publikacji Wynik', type: 'output', prompt: 'Eksportuj ostatecznie dopracowany markdown', x: 650, y: 100 }
    ],
    connections: [
      { id: 'c-10', from: 'node-10', to: 'node-11' },
      { id: 'c-11', from: 'node-11', to: 'node-12' }
    ],
    lastRun: '2026-09-27 14:15',
    status: 'success',
    schedule: 'Brak harmonogramu',
    tags: ['Treść', 'SEO', 'Badania'],
    successCount: 19,
    failureCount: 3
  }
];
