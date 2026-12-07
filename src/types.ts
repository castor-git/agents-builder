export interface Agent {
  id: string;
  name: string;
  description: string;
  avatar: string;
  model: string;
  systemPrompt: string;
  temperature: number;
  tools: string[];
  category: string;
  createdAt: string;
  runsCount: number;
  successRate: number;
  status?: 'idle' | 'active' | 'error' | 'degraded';
  taskHistory?: ('success' | 'success' | 'success' | 'fail' | 'success')[];
  documentation?: string;
  cardColor?: string;
  dependsOn?: string[];
  dailySuccessRates?: { day: string; rate: number }[];
  isArchived?: boolean;
}

export interface WorkflowNode {
  id: string;
  name: string;
  type: 'agent' | 'transform' | 'condition' | 'output';
  agentId?: string;
  prompt: string;
  x: number;
  y: number;
}

export interface WorkflowConnection {
  id: string;
  from: string;
  to: string;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  lastRun?: string;
  status: 'idle' | 'running' | 'success' | 'failed';
  schedule?: string;
  tags?: string[];
  successCount?: number;
  failureCount?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  timestamp: string;
  steps?: { title: string; detail: string }[];
  tokens?: { prompt: number; completion: number };
}

export interface ExecutionLog {
  id: string;
  timestamp: string;
  agentName: string;
  action: string;
  status: 'success' | 'error' | 'running';
  durationMs: number;
}
