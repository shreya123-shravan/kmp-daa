export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

export interface Document {
  id: string;
  user_id: string;
  title: string;
  content: string;
  file_type: string;
  file_size: number;
  created_at: string;
}

export interface AnalysisReport {
  id: string;
  user_id: string;
  doc_a_id: string;
  doc_b_id: string | null;
  report_type: 'plagiarism' | 'pattern_search' | 'semantic';
  plagiarism_score: number;
  results: Record<string, unknown>;
  algorithm_metrics: AlgorithmMetrics;
  ai_insights: string | null;
  created_at: string;
}

export interface AlgorithmMetrics {
  kmpComparisons: number;
  kmpTimeMs: number;
}

export interface SearchHistoryEntry {
  id: string;
  user_id: string;
  document_id: string;
  pattern: string;
  algorithm: string;
  matches: number;
  comparisons: number;
  execution_time_ms: number;
  created_at: string;
}

export type ThemeMode = 'dark' | 'light';
