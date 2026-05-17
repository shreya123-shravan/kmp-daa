/**
 * KMP Algorithm Module — Public API
 *
 * This module exposes the KMP string matching algorithm that is
 * implemented in C (algorithm/kmp.c) and runs in the browser via
 * either native WebAssembly or a direct JS port of the C code.
 *
 * All pattern matching in this application is powered by this module.
 */

export {
  initKMPEngine,
  getEngineType,
  buildPrefixTable,
  kmpSearch,
  naiveSearch,
  analyzeDocumentText,
  highlightMatches,
} from './kmp-wasm';

export type { KMPResult, KMPStep, HighlightSegment } from './kmp-wasm';
