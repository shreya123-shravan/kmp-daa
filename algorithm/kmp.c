/**
 * kmp.c — Production-grade KMP String Matching Engine
 * Compiled to WebAssembly via Emscripten for browser execution.
 *
 * Algorithm: Knuth–Morris–Pratt (1977)
 * Time Complexity:  O(n + m) for search, O(m) for LPS construction
 * Space Complexity: O(m) for LPS table
 *
 * This implementation powers the entire application's pattern matching:
 *   - Document search
 *   - Plagiarism detection
 *   - Algorithm visualization
 *   - Performance benchmarking
 */

#include <string.h>
#include <stdint.h>

#ifdef __EMSCRIPTEN__
#include <emscripten/emscripten.h>
#define EXPORT EMSCRIPTEN_KEEPALIVE
#else
#define EXPORT
#endif

/* ─── Constants ─────────────────────────────────────────────── */

#define MAX_TEXT      (1 << 20)   /* 1 MB */
#define MAX_PATTERN   4096
#define MAX_MATCHES   65536
#define MAX_STEPS     262144

/* ─── Shared Memory Buffers ─────────────────────────────────── */

static char     g_text[MAX_TEXT];
static char     g_pattern[MAX_PATTERN];
static int32_t  g_lps[MAX_PATTERN];
static int32_t  g_positions[MAX_MATCHES];
static int32_t  g_match_count;
static int32_t  g_comparisons;
static double   g_exec_time;

/* Step trace for visualization */
typedef struct {
    int32_t text_index;
    int32_t pattern_index;
    int8_t  matched;
    int8_t  action;  /* 0=advance_both, 1=jump_lps, 2=advance_text */
} Step;

static Step     g_steps[MAX_STEPS];
static int32_t  g_step_count;

/* ─── LPS Table Construction ────────────────────────────────── */

/**
 * Build the Longest Proper Prefix which is also Suffix (LPS) table.
 *
 * For pattern "ABABCABAB":
 *   LPS = [0, 0, 1, 2, 0, 1, 2, 3, 4]
 *
 * The LPS table encodes the failure function: when a mismatch occurs
 * at position j, we can safely skip to lps[j-1] without missing matches.
 *
 * Time:  O(m) — each character is visited at most twice
 * Space: O(m) — the LPS array itself
 */
EXPORT void kmp_build_lps(const char *pattern, int32_t pattern_len, int32_t *lps_out) {
    if (pattern_len <= 0) return;

    lps_out[0] = 0;
    int32_t len = 0;  /* length of previous longest prefix suffix */
    int32_t i = 1;

    while (i < pattern_len) {
        if (pattern[i] == pattern[len]) {
            /* Extending the current prefix-suffix match */
            len++;
            lps_out[i] = len;
            i++;
        } else {
            if (len != 0) {
                /* Fall back using the LPS table itself.
                 * This is the key insight: we don't restart from 0,
                 * we use previously computed information. */
                len = lps_out[len - 1];
            } else {
                /* No prefix-suffix match possible at this position */
                lps_out[i] = 0;
                i++;
            }
        }
    }
}

/* ─── KMP Search (Core Algorithm) ──────────────────────────── */

/**
 * KMP pattern matching — finds ALL occurrences of pattern in text.
 *
 * The algorithm maintains two pointers:
 *   i — position in text (never decrements)
 *   j — position in pattern (may jump back via LPS)
 *
 * On match:    advance both i and j
 * On mismatch: if j > 0, set j = lps[j-1] (skip redundant comparisons)
 *              if j == 0, advance i
 *
 * When j reaches pattern_len, a full match is found at position (i - j).
 *
 * Time:  O(n + m) — text pointer never goes backward
 * Space: O(m) — only the LPS table
 */
static int32_t kmp_core(
    const char *text, int32_t text_len,
    const char *pattern, int32_t pattern_len,
    const int32_t *lps,
    int32_t *positions, int32_t max_positions,
    int32_t *comparisons_out,
    Step *steps, int32_t max_steps, int32_t *step_count_out
) {
    int32_t i = 0;           /* text index */
    int32_t j = 0;           /* pattern index */
    int32_t matches = 0;
    int32_t comparisons = 0;
    int32_t step_count = 0;
    int32_t record = (steps != NULL && max_steps > 0);

    while (i < text_len) {
        comparisons++;

        int8_t matched = (text[i] == pattern[j]) ? 1 : 0;

        /* Record step for visualization */
        if (record && step_count < max_steps) {
            steps[step_count].text_index = i;
            steps[step_count].pattern_index = j;
            steps[step_count].matched = matched;

            if (matched) {
                steps[step_count].action = 0; /* advance both */
            } else if (j > 0) {
                steps[step_count].action = 1; /* jump via LPS */
            } else {
                steps[step_count].action = 2; /* advance text */
            }
            step_count++;
        }

        if (matched) {
            i++;
            j++;
        }

        if (j == pattern_len) {
            /* Full match found */
            if (matches < max_positions) {
                positions[matches] = i - j;
            }
            matches++;
            /* Continue searching for overlapping matches */
            j = lps[j - 1];
        } else if (i < text_len && text[i] != pattern[j]) {
            if (j != 0) {
                /* Use LPS to skip — this is what makes KMP O(n+m) */
                j = lps[j - 1];
            } else {
                i++;
            }
        }
    }

    if (comparisons_out) *comparisons_out = comparisons;
    if (step_count_out) *step_count_out = step_count;
    return matches;
}

/* ─── Naive Search (for benchmarking comparison) ────────────── */

/**
 * Brute-force O(n*m) search for comparison benchmarks.
 * Demonstrates why KMP's LPS-based skipping is superior.
 */
static int32_t naive_core(
    const char *text, int32_t text_len,
    const char *pattern, int32_t pattern_len,
    int32_t *positions, int32_t max_positions,
    int32_t *comparisons_out
) {
    int32_t matches = 0;
    int32_t comparisons = 0;

    for (int32_t i = 0; i <= text_len - pattern_len; i++) {
        int32_t j = 0;
        while (j < pattern_len) {
            comparisons++;
            if (text[i + j] != pattern[j]) break;
            j++;
        }
        if (j == pattern_len) {
            if (matches < max_positions) {
                positions[matches] = i;
            }
            matches++;
        }
    }

    if (comparisons_out) *comparisons_out = comparisons;
    return matches;
}

/* ─── WASM Exported Interface ───────────────────────────────── */

/**
 * Get pointer to text buffer — JS writes text here.
 */
EXPORT char* wasm_get_text_ptr(void) {
    return g_text;
}

/**
 * Get pointer to pattern buffer — JS writes pattern here.
 */
EXPORT char* wasm_get_pattern_ptr(void) {
    return g_pattern;
}

/**
 * Get pointer to LPS output array.
 */
EXPORT int32_t* wasm_get_lps_ptr(void) {
    return g_lps;
}

/**
 * Get pointer to match positions array.
 */
EXPORT int32_t* wasm_get_positions_ptr(void) {
    return g_positions;
}

/**
 * Get comparison count from last search.
 */
EXPORT int32_t wasm_get_comparisons(void) {
    return g_comparisons;
}

/**
 * Get execution time (microseconds) from last search.
 */
EXPORT double wasm_get_execution_time(void) {
    return g_exec_time;
}

/**
 * Get pointer to visualization step trace.
 */
EXPORT Step* wasm_get_trace_ptr(void) {
    return g_steps;
}

/**
 * Get step count from last traced search.
 */
EXPORT int32_t wasm_get_step_count(void) {
    return g_step_count;
}

/**
 * Get match count from last search.
 */
EXPORT int32_t wasm_get_match_count(void) {
    return g_match_count;
}

/* ─── High-level WASM entry points ─────────────────────────── */

/**
 * Build LPS table for pattern already in g_pattern.
 * Results written to g_lps.
 */
EXPORT void wasm_build_lps(int32_t pattern_len) {
    if (pattern_len <= 0 || pattern_len > MAX_PATTERN) return;
    kmp_build_lps(g_pattern, pattern_len, g_lps);
}

/**
 * Run KMP search on text/pattern already in buffers.
 * @param text_len     Length of text in g_text.
 * @param pattern_len  Length of pattern in g_pattern.
 * @param record_steps Non-zero to record visualization trace.
 * @return             Number of matches found.
 */
EXPORT int32_t wasm_kmp_search(int32_t text_len, int32_t pattern_len, int32_t record_steps) {
    /* Validate inputs */
    if (text_len <= 0 || text_len > MAX_TEXT) { g_match_count = 0; return 0; }
    if (pattern_len <= 0 || pattern_len > MAX_PATTERN) { g_match_count = 0; return 0; }
    if (pattern_len > text_len) { g_match_count = 0; return 0; }

    /* Build LPS table */
    kmp_build_lps(g_pattern, pattern_len, g_lps);

    /* Reset state */
    g_step_count = 0;
    g_comparisons = 0;

    /* Execute KMP */
    g_match_count = kmp_core(
        g_text, text_len,
        g_pattern, pattern_len,
        g_lps,
        g_positions, MAX_MATCHES,
        &g_comparisons,
        record_steps ? g_steps : NULL,
        record_steps ? MAX_STEPS : 0,
        &g_step_count
    );

    return g_match_count;
}

/**
 * Run naive brute-force search for benchmarking.
 * @return Number of matches found.
 */
EXPORT int32_t wasm_naive_search(int32_t text_len, int32_t pattern_len) {
    if (text_len <= 0 || text_len > MAX_TEXT) { g_match_count = 0; return 0; }
    if (pattern_len <= 0 || pattern_len > MAX_PATTERN) { g_match_count = 0; return 0; }
    if (pattern_len > text_len) { g_match_count = 0; return 0; }

    g_comparisons = 0;

    g_match_count = naive_core(
        g_text, text_len,
        g_pattern, pattern_len,
        g_positions, MAX_MATCHES,
        &g_comparisons
    );

    return g_match_count;
}
