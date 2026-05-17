/**
 * Algorithm utilities — all powered by the C KMP implementation.
 * See algorithm/kmp.c for the source algorithm.
 */

import { kmpSearch, buildPrefixTable, analyzeDocumentText } from '../wasm';
import type { KMPResult, KMPStep } from '../wasm';

export { buildPrefixTable, kmpSearch, analyzeDocumentText };
export type { KMPResult, KMPStep };

export type AlgorithmResult = KMPResult;
export type AlgorithmStep = KMPStep;

/* ─── Plagiarism Detection (uses KMP internally) ────────────── */

export interface PlagiarismMatch {
  text: string;
  positionA: number;
  positionB: number;
  length: number;
  type: 'exact' | 'partial';
}

/**
 * Detect plagiarism between two texts using KMP pattern matching.
 * Splits textA into sentences and searches for each in textB.
 */
export function detectPlagiarism(textA: string, textB: string, minMatchLength = 6): {
  matches: PlagiarismMatch[];
  score: number;
  kmpMetrics: AlgorithmResult;
} {
  const sentencesA = textA.split(/[.!?]+/).filter(s => s.trim().length >= minMatchLength);
  const matches: PlagiarismMatch[] = [];
  let totalKmpComparisons = 0;
  let totalKmpTime = 0;

  for (const sentence of sentencesA) {
    const trimmed = sentence.trim();
    if (trimmed.length < minMatchLength) continue;

    const kmpResult = kmpSearch(textB, trimmed);
    totalKmpComparisons += kmpResult.comparisons;
    totalKmpTime += kmpResult.executionTimeMs;

    if (kmpResult.matches > 0) {
      for (const pos of kmpResult.matchPositions) {
        matches.push({
          text: trimmed,
          positionA: textA.indexOf(trimmed),
          positionB: pos,
          length: trimmed.length,
          type: 'exact',
        });
      }
    } else {
      const words = trimmed.split(/\s+/);
      if (words.length >= 3) {
        for (let i = 0; i <= words.length - 3; i++) {
          const phrase = words.slice(i, i + 3).join(' ');
          const phraseResult = kmpSearch(textB, phrase);
          if (phraseResult.matches > 0) {
            for (const pos of phraseResult.matchPositions) {
              matches.push({
                text: phrase,
                positionA: textA.indexOf(phrase),
                positionB: pos,
                length: phrase.length,
                type: 'partial',
              });
            }
          }
        }
      }
    }
  }

  const uniqueMatches = matches.filter((m, i, arr) =>
    arr.findIndex(x => x.text === m.text && x.positionB === m.positionB) === i
  );

  const totalCharsA = textA.length;
  const matchedChars = uniqueMatches.reduce((sum, m) => sum + m.length, 0);
  const score = Math.min(100, (matchedChars / totalCharsA) * 100);

  return {
    matches: uniqueMatches,
    score: Math.round(score * 100) / 100,
    kmpMetrics: {
      matches: uniqueMatches.length,
      matchPositions: [],
      comparisons: totalKmpComparisons,
      executionTimeMs: totalKmpTime,
      prefixTable: [],
    },
  };
}

/**
 * Highlight matches in text — used by SearchPage.
 */
export function highlightMatches(text: string, positions: number[], patternLength: number): { text: string; isHighlight: boolean }[] {
  const result: { text: string; isHighlight: boolean }[] = [];
  const highlightSet = new Set<number>();

  for (const pos of positions) {
    for (let i = pos; i < pos + patternLength; i++) {
      highlightSet.add(i);
    }
  }

  let i = 0;
  while (i < text.length) {
    const isHighlighted = highlightSet.has(i);
    let j = i;
    while (j < text.length && highlightSet.has(j) === isHighlighted) {
      j++;
    }
    result.push({ text: text.slice(i, j), isHighlight: isHighlighted });
    i = j;
  }

  return result;
}
