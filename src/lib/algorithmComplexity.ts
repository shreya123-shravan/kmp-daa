export type AlgorithmKey = 'kmp';

export interface ComplexityMetric {
  metric: 'Time Complexity' | 'Space Complexity';
  bestCase: string;
  averageCase: string;
  worstCase: string;
}

export interface AlgorithmProfile {
  key: AlgorithmKey;
  label: string;
  description: string;
  cFile: string;
  metrics: ComplexityMetric[];
}

export const algorithmProfiles: Record<AlgorithmKey, AlgorithmProfile> = {
  kmp: {
    key: 'kmp',
    label: 'KMP Search',
    description: 'Best for fast pattern matching with a prefix table.',
    cFile: 'algorithm/kmp.c',
    metrics: [
      {
        metric: 'Time Complexity',
        bestCase: 'O(n + m)',
        averageCase: 'O(n + m)',
        worstCase: 'O(n + m)',
      },
      {
        metric: 'Space Complexity',
        bestCase: 'O(m)',
        averageCase: 'O(m)',
        worstCase: 'O(m)',
      },
    ],
  },
};

export const algorithmOptions = Object.values(algorithmProfiles);

export function getAlgorithmProfile(key: AlgorithmKey) {
  return algorithmProfiles[key];
}