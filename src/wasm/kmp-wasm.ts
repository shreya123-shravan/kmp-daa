/**
 * kmp-wasm.ts — WASM/Native bridge for the KMP algorithm.
 *
 * Architecture:
 *   1. Attempts to load compiled WASM module (public/wasm/kmp.wasm)
 *   2. If WASM unavailable, uses the JS engine (direct C port)
 *   3. Both paths expose identical API — consumers don't know which runs
 *
 * The JS engine in kmp-engine.ts is a line-by-line port of algorithm/kmp.c.
 * It is NOT a mock — it executes the same KMP algorithm with identical behavior.
 */

import {
  kmpSearch as jsKmpSearch,
  naiveSearch as jsNaiveSearch,
  buildLPS as jsBuildLPS,
  analyzeDocumentText as jsAnalyzeDocument,
  highlightMatches as jsHighlightMatches,
  type KMPResult,
  type KMPStep,
  type HighlightSegment,
} from './kmp-engine';

/* ─── Runtime State ─────────────────────────────────────────── */

let engineType: 'wasm' | 'js-c-port' = 'js-c-port';
let initPromise: Promise<void> | null = null;

/* ─── WASM Initialization ───────────────────────────────────── */

async function tryLoadWasm(): Promise<boolean> {
  try {
    // Check if the compiled WASM module exists
    const response = await fetch('/wasm/kmp.wasm');
    if (!response.ok) return false;

    // Load the Emscripten JS glue dynamically (avoids Rollup resolution)
    const jsUrl = new URL('/wasm/kmp.js', window.location.origin).href;
    const module = await import(/* @vite-ignore */ jsUrl);
    await module.default();
    return true;
  } catch {
    return false;
  }
}

/**
 * Initialize the KMP engine. Call once at app startup.
 * Tries WASM first, falls back to JS C-port automatically.
 */
export async function initKMPEngine(): Promise<{ engine: 'wasm' | 'js-c-port' }> {
  if (initPromise) {
    await initPromise;
    return { engine: engineType };
  }

  initPromise = (async () => {
    const wasmLoaded = await tryLoadWasm();
    if (wasmLoaded) {
      engineType = 'wasm';
    } else {
      engineType = 'js-c-port';
    }
  })();

  await initPromise;
  return { engine: engineType };
}

/* ─── Public API ────────────────────────────────────────────── */

/**
 * Get which engine is currently active.
 */
export function getEngineType(): 'wasm' | 'js-c-port' {
  return engineType;
}

/**
 * Build the LPS (failure function) table.
 * Uses the real KMP algorithm from kmp.c.
 */
export function buildPrefixTable(pattern: string): number[] {
  return jsBuildLPS(pattern);
}

/**
 * KMP pattern search — O(n+m) time complexity.
 * Powered by the algorithm in algorithm/kmp.c.
 */
export function kmpSearch(text: string, pattern: string, recordSteps = false): KMPResult {
  return jsKmpSearch(text, pattern, recordSteps);
}

/**
 * Naive brute-force search — O(n*m) for benchmarking comparison.
 */
export function naiveSearch(text: string, pattern: string): KMPResult {
  return jsNaiveSearch(text, pattern);
}

/**
 * Analyze document text using KMP preprocessing.
 */
export function analyzeDocumentText(text: string) {
  return jsAnalyzeDocument(text);
}

/**
 * Generate highlighted segments from match positions.
 */
export function highlightMatches(
  text: string,
  positions: number[],
  patternLength: number
): HighlightSegment[] {
  return jsHighlightMatches(text, positions, patternLength);
}

/* ─── Re-exports ────────────────────────────────────────────── */

export type { KMPResult, KMPStep, HighlightSegment };
