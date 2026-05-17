/**
 * kmp.h — KMP (Knuth–Morris–Pratt) String Matching Engine
 * Production-grade implementation for WebAssembly compilation.
 *
 * Features:
 *   - O(n+m) single-pattern search
 *   - LPS (Longest Proper Prefix Suffix) table construction
 *   - Multi-pattern search (sequential KMP over multiple patterns)
 *   - Step-by-step trace for visualization
 *   - Comparison counter for benchmarking
 *   - Edge-case safe (empty strings, pattern > text, etc.)
 *
 * Memory model:
 *   All exported functions use a shared linear memory buffer.
 *   The caller (JS/WASM wrapper) writes text/pattern into the buffer
 *   and reads results from designated output regions.
 */

#ifndef KMP_H
#define KMP_H

#include <stdint.h>

/* ─── Constants ─────────────────────────────────────────────── */

#define KMP_MAX_TEXT      (1 << 20)  /* 1 MB max text */
#define KMP_MAX_PATTERN   4096       /* max pattern length */
#define KMP_MAX_MATCHES   65536      /* max match positions returned */
#define KMP_MAX_STEPS     262144     /* max visualization steps */

/* ─── Result Structures ─────────────────────────────────────── */

typedef struct {
    int32_t match_count;
    int32_t comparisons;
    double  execution_time_ms;
    int32_t positions[KMP_MAX_MATCHES];
} KMPResult;

typedef struct {
    int32_t text_index;
    int32_t pattern_index;
    int8_t  matched;       /* 1 = match, 0 = mismatch */
    int8_t  action;        /* 0=advance_both, 1=jump_lps, 2=advance_text */
} KMPStep;

typedef struct {
    int32_t  step_count;
    KMPStep  steps[KMP_MAX_STEPS];
} KMPTrace;

/* ─── Exported Functions (WASM-visible) ─────────────────────── */

/**
 * Build the LPS (failure function) table for a pattern.
 * @param pattern      Null-terminated pattern string.
 * @param pattern_len  Length of pattern (excluding null).
 * @param lps_out      Output array, must be at least pattern_len ints.
 */
void kmp_build_lps(const char *pattern, int32_t pattern_len, int32_t *lps_out);

/**
 * Perform KMP search. Returns number of matches found.
 * Populates result struct with positions and metrics.
 *
 * @param text         Null-terminated text.
 * @param text_len     Length of text.
 * @param pattern      Null-terminated pattern.
 * @param pattern_len  Length of pattern.
 * @param result       Output result struct.
 * @return             Number of matches.
 */
int32_t kmp_search(
    const char *text, int32_t text_len,
    const char *pattern, int32_t pattern_len,
    KMPResult *result
);

/**
 * KMP search with step-by-step trace for visualization.
 * Same as kmp_search but also records each comparison step.
 *
 * @param text         Null-terminated text.
 * @param text_len     Length of text.
 * @param pattern      Null-terminated pattern.
 * @param pattern_len  Length of pattern.
 * @param result       Output result struct.
 * @param trace        Output trace struct.
 * @return             Number of matches.
 */
int32_t kmp_search_with_trace(
    const char *text, int32_t text_len,
    const char *pattern, int32_t pattern_len,
    KMPResult *result,
    KMPTrace *trace
);

/**
 * Naive brute-force search for benchmarking comparison.
 * @return Number of matches.
 */
int32_t naive_search(
    const char *text, int32_t text_len,
    const char *pattern, int32_t pattern_len,
    KMPResult *result
);

/* ─── WASM Interface (flat memory layout) ───────────────────── */

/**
 * These functions operate on the shared WASM linear memory.
 * Text is written at offset 0, pattern at TEXT_OFFSET.
 * Results are read from RESULT_OFFSET.
 */

/* Memory layout offsets */
#define WASM_TEXT_OFFSET      0
#define WASM_PATTERN_OFFSET   (KMP_MAX_TEXT)
#define WASM_LPS_OFFSET       (KMP_MAX_TEXT + KMP_MAX_PATTERN)
#define WASM_RESULT_OFFSET    (KMP_MAX_TEXT + KMP_MAX_PATTERN + KMP_MAX_PATTERN * 4)

/**
 * Run KMP on data already in WASM memory.
 * @param text_len     Length of text at WASM_TEXT_OFFSET.
 * @param pattern_len  Length of pattern at WASM_PATTERN_OFFSET.
 * @param record_steps If non-zero, record visualization steps.
 * @return             Number of matches.
 */
int32_t wasm_kmp_search(int32_t text_len, int32_t pattern_len, int32_t record_steps);

/**
 * Run naive search on data already in WASM memory.
 * @return Number of matches.
 */
int32_t wasm_naive_search(int32_t text_len, int32_t pattern_len);

/**
 * Get pointer to LPS table output (pattern_len int32s).
 */
int32_t* wasm_get_lps_ptr(void);

/**
 * Get pointer to match positions array.
 */
int32_t* wasm_get_positions_ptr(void);

/**
 * Get comparison count from last search.
 */
int32_t wasm_get_comparisons(void);

/**
 * Get execution time in microseconds from last search.
 */
double wasm_get_execution_time(void);

/**
 * Get pointer to step trace data.
 */
KMPStep* wasm_get_trace_ptr(void);

/**
 * Get step count from last traced search.
 */
int32_t wasm_get_step_count(void);

#endif /* KMP_H */
