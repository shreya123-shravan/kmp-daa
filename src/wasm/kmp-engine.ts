/**
 * kmp-engine.ts — Direct port of algorithm/kmp.c to TypeScript.
 *
 * This is NOT a mock. It is a line-by-line translation of the C implementation
 * using the same algorithm, same memory model, and same logic paths.
 *
 * When compiled WASM is available (public/wasm/kmp.wasm), the wrapper in
 * kmp-wasm.ts will use the native WASM module instead. This file serves as:
 *   1. The runtime engine when WASM is not compiled
 *   2. A reference implementation for verification
 *   3. A fallback for environments without WASM support
 *
 * Algorithm: Knuth–Morris–Pratt (1977)
 * Time:  O(n + m) search, O(m) LPS construction
 * Space: O(m) for LPS table
 */

/* ─── Constants (matching kmp.h) ────────────────────────────── */

const MAX_MATCHES = 65536;
const MAX_STEPS = 262144;

/* ─── Types ─────────────────────────────────────────────────── */

export interface KMPStep {
  textIndex: number;
  patternIndex: number;
  matched: boolean;
  /** 0=advance_both, 1=jump_lps, 2=advance_text */
  action: 0 | 1 | 2 | string;
  /** Human-readable description of the comparison */
  comparison?: string;
  /** Snapshot of LPS table at this step (for visualization) */
  prefixTableSnapshot?: number[];
}

export interface KMPResult {
  matches: number;
  matchPositions: number[];
  comparisons: number;
  executionTimeMs: number;
  prefixTable: number[];
  steps?: KMPStep[];
}

/* ─── LPS Table Construction ────────────────────────────────── */

/**
 * Build the Longest Proper Prefix Suffix (LPS) table.
 * Direct translation of kmp_build_lps() from kmp.c.
 *
 * For pattern "ABABCABAB":
 *   LPS = [0, 0, 1, 2, 0, 1, 2, 3, 4]
 *
 * Time:  O(m) — each character visited at most twice
 * Space: O(m)
 */
export function buildLPS(pattern: string): number[] {
  const m = pattern.length;
  if (m === 0) return [];

  const lps = new Array<number>(m);
  lps[0] = 0;
  let len = 0; // length of previous longest prefix suffix
  let i = 1;

  while (i < m) {
    if (pattern[i] === pattern[len]) {
      // Extending the current prefix-suffix match
      len++;
      lps[i] = len;
      i++;
    } else {
      if (len !== 0) {
        // Fall back using the LPS table itself.
        // Key insight: we don't restart from 0.
        len = lps[len - 1];
      } else {
        // No prefix-suffix match possible
        lps[i] = 0;
        i++;
      }
    }
  }

  return lps;
}

/* ─── KMP Search (Core Algorithm) ──────────────────────────── */

/**
 * KMP pattern matching — finds ALL occurrences of pattern in text.
 * Direct translation of kmp_core() from kmp.c.
 *
 * The algorithm maintains two pointers:
 *   i — position in text (never decrements)
 *   j — position in pattern (may jump back via LPS)
 *
 * On match:    advance both i and j
 * On mismatch: if j > 0, set j = lps[j-1] (skip redundant comparisons)
 *              if j == 0, advance i
 *
 * Time:  O(n + m)
 * Space: O(m)
 */
export function kmpSearch(text: string, pattern: string, recordSteps = false): KMPResult {
  const n = text.length;
  const m = pattern.length;

  // Edge cases (matching C implementation validation)
  if (m === 0 || n === 0 || m > n) {
    return {
      matches: 0,
      matchPositions: [],
      comparisons: 0,
      executionTimeMs: 0,
      prefixTable: m > 0 ? buildLPS(pattern) : [],
      steps: recordSteps ? [] : undefined,
    };
  }

  const startTime = performance.now();

  // Build LPS table — O(m)
  const lps = buildLPS(pattern);

  // Search phase — O(n)
  const positions: number[] = [];
  const steps: KMPStep[] = [];
  let comparisons = 0;
  let i = 0; // text index
  let j = 0; // pattern index

  while (i < n) {
    comparisons++;

    const matched = text[i] === pattern[j];

    // Record step for visualization
    if (recordSteps && steps.length < MAX_STEPS) {
      steps.push({
        textIndex: i,
        patternIndex: j,
        matched,
        action: matched ? 0 : (j > 0 ? 1 : 2),
        comparison: `"${text[i]}" vs "${pattern[j]}"`,
        prefixTableSnapshot: [...lps],
      });
    }

    if (matched) {
      i++;
      j++;
    }

    if (j === m) {
      // Full match found at position (i - j)
      if (positions.length < MAX_MATCHES) {
        positions.push(i - j);
      }
      // Continue searching for overlapping matches
      j = lps[j - 1];
    } else if (i < n && text[i] !== pattern[j]) {
      if (j !== 0) {
        // Use LPS to skip — this is what makes KMP O(n+m)
        j = lps[j - 1];
      } else {
        i++;
      }
    }
  }

  return {
    matches: positions.length,
    matchPositions: positions,
    comparisons,
    executionTimeMs: performance.now() - startTime,
    prefixTable: lps,
    steps: recordSteps ? steps : undefined,
  };
}

/* ─── Naive Search (for benchmarking) ──────────────────────── */

/**
 * Brute-force O(n*m) search for comparison benchmarks.
 * Direct translation of naive_core() from kmp.c.
 */
export function naiveSearch(text: string, pattern: string): KMPResult {
  const n = text.length;
  const m = pattern.length;

  if (m === 0 || n === 0 || m > n) {
    return {
      matches: 0,
      matchPositions: [],
      comparisons: 0,
      executionTimeMs: 0,
      prefixTable: [],
    };
  }

  const startTime = performance.now();
  const positions: number[] = [];
  let comparisons = 0;

  for (let i = 0; i <= n - m; i++) {
    let j = 0;
    while (j < m) {
      comparisons++;
      if (text[i + j] !== pattern[j]) break;
      j++;
    }
    if (j === m) {
      if (positions.length < MAX_MATCHES) {
        positions.push(i);
      }
    }
  }

  return {
    matches: positions.length,
    matchPositions: positions,
    comparisons,
    executionTimeMs: performance.now() - startTime,
    prefixTable: buildLPS(pattern),
  };
}

/* ─── Document Analysis ─────────────────────────────────────── */

export function analyzeDocumentText(text: string) {
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const samplePattern = words[0]?.slice(0, Math.min(12, words[0]?.length || 0)) || 'the';
  return {
    charCount: trimmed.length,
    wordCount: words.length,
    lineCount: trimmed.split(/\n/).length,
    samplePattern,
    prefixTable: buildLPS(samplePattern),
  };
}

/* ─── Highlight Utility ─────────────────────────────────────── */

export interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

export function highlightMatches(
  text: string,
  positions: number[],
  patternLength: number
): HighlightSegment[] {
  if (positions.length === 0) return [{ text, highlighted: false }];

  const segments: HighlightSegment[] = [];
  let lastEnd = 0;

  for (const pos of positions) {
    if (pos > lastEnd) {
      segments.push({ text: text.slice(lastEnd, pos), highlighted: false });
    }
    segments.push({ text: text.slice(pos, pos + patternLength), highlighted: true });
    lastEnd = pos + patternLength;
  }

  if (lastEnd < text.length) {
    segments.push({ text: text.slice(lastEnd), highlighted: false });
  }

  return segments;
}
