import { Agent, Workflow } from '../types';

export interface AgentTemplate {
  name: string;
  description: string;
  avatar: string;
  model: string;
  systemPrompt: string;
  temperature: number;
  tools: string[];
  category: string;
}

export const AGENT_TEMPLATES: AgentTemplate[] = [
  {
    name: 'Code Reviewer Pro',
    description: 'Specjalista ds. code review, wykrywający błędy typu race condition, wycieki pamięci i antynatywne wzorce.',
    avatar: '👨‍💻',
    model: 'gemini-2.5-flash',
    systemPrompt: 'Jesteś bezwzględnym recenzentem kodu i ekspert architektury czystego kodu. Wskazuj potencjalne błędy i proponuj poprawki w TypeScript / React.',
    temperature: 0.1,
    tools: ['Parser Kodu', 'Skaner Linter'],
    category: 'Inżynieria'
  },
  {
    name: 'Data Analyst Expert',
    description: 'Zaawansowany analityk danych, generujący macierze korelacji i statystyki opisowe.',
    avatar: '📈',
    model: 'gemini-2.5-flash',
    systemPrompt: 'Jesteś głównym analitykiem danych. Zwracaj precyzyjne wnioski statystyczne, wykrywaj anomalie i sugeruj metryki KPI.',
    temperature: 0.2,
    tools: ['Kalkulator Statystyk', 'Generator Wykresów'],
    category: 'Analityka'
  },
  {
    name: 'Content Copywriter',
    description: 'Profesjonalny copywriter tworzący treści marketingowe, posty na bloga i materiały PR.',
    avatar: '✍️',
    model: 'gemini-2.5-flash',
    systemPrompt: 'Jesteś ekspertem content marketingu i copywriterem. Twórz angażujące, przekonujące i zoptymalizowane pod SEO teksty.',
    temperature: 0.8,
    tools: ['Optymalizator SEO', 'Wyszukiwanie WWW'],
    category: 'Treść'
  }
];

export interface WorkflowTemplate {
  name: string;
  description: string;
  tags: string[];
  nodes: { id: string; name: string; type: 'agent' | 'transform' | 'condition' | 'output'; prompt: string; x: number; y: number }[];
}

export const WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  {
    name: 'Automatyczny Audyt Bezpieczeństwa PR',
    description: 'Pobiera zmiany kodu z Pull Requesta, uruchamia skaner podatności i generuje raport w markdown.',
    tags: ['Bezpieczeństwo', 'GitHub', 'CI/CD'],
    nodes: [
      { id: 'n1', name: 'Pobierz Git Diff', type: 'transform', prompt: 'Pobierz zmiany kodu', x: 50, y: 100 },
      { id: 'n2', name: 'Code Reviewer', type: 'agent', prompt: 'Przeprowadź audyt bezpieczeństwa OWASP', x: 350, y: 100 },
      { id: 'n3', name: 'Generuj Raport', type: 'output', prompt: 'Zapisz wynik do pliku markdown', x: 650, y: 100 }
    ]
  },
  {
    name: 'Generator Artykułów z Badań',
    description: 'Zbiera trendy rynkowe, opracowuje konspekt i pisze kompletny artykuł techniczny.',
    tags: ['Treść', 'SEO', 'Badania'],
    nodes: [
      { id: 'n1', name: 'Skanowanie Trendów', type: 'transform', prompt: 'Zbierz najnowsze publikacje', x: 50, y: 100 },
      { id: 'n2', name: 'Copywriter', type: 'agent', prompt: 'Napisz artykuł bazując na konspekcie', x: 350, y: 100 },
      { id: 'n3', name: 'Eksport', type: 'output', prompt: 'Eksportuj sformatowany tekst', x: 650, y: 100 }
    ]
  }
];
