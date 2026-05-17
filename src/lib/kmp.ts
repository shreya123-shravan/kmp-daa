/**
 * KMP Algorithm — powered by algorithm/kmp.c
 *
 * This file re-exports the KMP engine which is a direct port of the
 * C implementation in algorithm/kmp.c. When compiled to WASM via
 * scripts/build-wasm.sh, the native binary runs instead.
 *
 * All exports maintain backward compatibility with existing consumers.
 */

export {
  buildPrefixTable,
  kmpSearch,
  naiveSearch,
  analyzeDocumentText,
  highlightMatches,
  initKMPEngine,
  getEngineType,
} from '../wasm';

export type { KMPResult, KMPStep, HighlightSegment } from '../wasm';
