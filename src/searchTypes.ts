import { Agent, Workflow } from '../types';

export interface GlobalSearchProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}
