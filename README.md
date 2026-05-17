# KMP String Matching Algorithm — Plagiarism Detection System

[![Build](https://img.shields.io/badge/build-passing-brightgreen)]()
[![Tests](https://img.shields.io/badge/tests-26%20passed-brightgreen)]()
[![Algorithm](https://img.shields.io/badge/algorithm-KMP%20O(n%2Bm)-blue)]()
[![Language](https://img.shields.io/badge/core-C%20%2B%20WebAssembly-orange)]()
[![Frontend](https://img.shields.io/badge/frontend-React%20%2B%20TypeScript-61dafb)]()
[![License](https://img.shields.io/badge/license-academic-lightgrey)]()

**DAA Mini Project — 4th Semester**
**Built by Shreya.P.Shetty**
**Department of Computer Science and Engineering**

---

## Table of Contents

1. [Title of the Mini Project](#1-title-of-the-mini-project)
2. [Abstract](#2-abstract)
3. [Introduction](#3-introduction)
4. [Implementation with Comments](#4-implementation-with-comments)
5. [Modules Identified](#5-modules-identified)
6. [Output and Test Cases](#6-output-and-test-cases)
7. [Time and Space Complexity Analysis](#7-time-and-space-complexity-analysis)
8. [Can the Algorithm Be Optimized?](#8-can-the-algorithm-be-optimized)
9. [Applications of the Algorithm](#9-applications-of-the-algorithm)
10. [Conclusion](#10-conclusion)
11. [References](#11-references)

---

## 1. Title of the Mini Project

**KMP (Knuth-Morris-Pratt) String Matching Algorithm for Real-Time Plagiarism Detection**

- **Algorithm**: Knuth-Morris-Pratt (KMP) Pattern Matching
- **Data Structures**: Arrays (LPS/Failure Function Table)
- **Problem Domain**: String matching, document plagiarism detection, text search

---

## 2. Abstract

This mini project focuses on the study and implementation of the Knuth-Morris-Pratt (KMP) string matching algorithm, a classical algorithm in the domain of pattern matching and text search. The objective of this project is to understand the design principles of the algorithm, analyze its computational complexity, implement it in C with a WebAssembly bridge for browser execution, and evaluate its performance on various inputs including edge and extreme cases.

The project demonstrates the working of KMP through modular code with detailed inline comments. Time complexity is analyzed as O(n+m) for best, average, and worst cases, while space complexity is determined to be O(m) where m is the pattern length. The algorithm is compared against the naive brute-force approach O(n*m) through benchmarking to demonstrate its superiority.

Practical applications of the algorithm in areas such as plagiarism detection and DNA sequence matching are discussed, with specific relevance to Artificial Intelligence and Machine Learning highlighted. The implementation includes a full interactive web application with real-time search, step-by-step visualization, document upload with text extraction, and performance analytics.

The project concludes with a summary of findings, observations, and directions for future enhancement including multi-pattern matching and parallel text processing.

**Keywords**: KMP Algorithm, Time Complexity O(n+m), Space Complexity O(m), LPS Table, Prefix Function, String Matching, Plagiarism Detection, WebAssembly

---

## 3. Introduction

### 3.1 Background and Motivation

String matching is one of the most fundamental problems in computer science. Given a text of length n and a pattern of length m, the task is to find all occurrences of the pattern within the text. This problem appears everywhere: text editors (Ctrl+F), search engines, DNA analysis, spam filters, and plagiarism detection systems.

The naive approach to string matching compares the pattern against every position in the text, resulting in O(n*m) time complexity in the worst case. For large documents or real-time applications, this is unacceptable. The need for a linear-time solution motivated the development of the KMP algorithm.

The KMP algorithm was introduced by Donald Knuth, Vaughan Pratt, and James Morris in 1977. It belongs to the class of online algorithms that process the text character by character without ever moving backward. The key insight is the construction of a "failure function" (LPS table) that encodes information about the pattern's internal structure, allowing the algorithm to skip redundant comparisons after a mismatch.

### 3.2 Problem Statement

**Input**: A text string T of length n and a pattern string P of length m, where m <= n.

**Output**: All positions i (0-indexed) in T where P occurs as a substring.

**Constraints**:
- The algorithm must run in O(n+m) time regardless of input.
- The text pointer must never move backward (online processing).
- The algorithm must handle overlapping matches correctly.
- Edge cases: empty strings, pattern longer than text, single characters, all-same characters.

### 3.3 Objectives

1. To understand the design and working principle of the KMP Algorithm.
2. To implement the algorithm in C with well-commented modular code.
3. To analyze time and space complexity (best, average, and worst cases).
4. To perform amortized analysis of the LPS table construction.
5. To test the algorithm on normal inputs, boundary cases, and extreme cases.
6. To explore optimization possibilities using WebAssembly compilation.
7. To study real-world applications in computer science, AI, and ML.
8. To build a complete interactive application demonstrating the algorithm.

### 3.4 Scope of the Project

**In Scope**:
- Complete KMP implementation in C
- LPS table construction and visualization
- Single-pattern matching with all edge cases
- Naive search implementation for benchmarking comparison
- Step-by-step algorithm visualization
- Plagiarism detection using sentence-level KMP matching
- Document upload and text extraction (PDF, DOCX, TXT)
- Performance analytics and comparison charts
- WebAssembly compilation pipeline

**Out of Scope**:
- Multi-pattern matching (Aho-Corasick)
- Approximate/fuzzy string matching
- Regular expression matching
- Distributed text processing

---

## 4. Implementation with Comments

### 4.1 Programming Language and Environment

| Item | Details |
|------|---------|
| Core Algorithm Language | C (C11 standard) |
| Compilation Target | WebAssembly (via Emscripten) |
| Frontend | React 18 + TypeScript |
| Build Tool | Vite |
| Testing | Vitest |
| OS | Cross-platform (macOS, Linux, Windows) |

### 4.2 Algorithm Design

The KMP algorithm works in two phases:

**Phase 1 — Build the LPS Table (Preprocessing)**

The LPS (Longest Proper Prefix which is also Suffix) table tells us: for each position i in the pattern, what is the length of the longest proper prefix of pattern[0..i] that is also a suffix of pattern[0..i]?

This information allows us to skip characters intelligently after a mismatch.

**Phase 2 — Search (Matching)**

Using the LPS table, we scan the text left to right. When a mismatch occurs at pattern position j, instead of restarting from the beginning of the pattern, we jump to position LPS[j-1]. The text pointer never moves backward.

### 4.3 Complete Source Code with Line-by-Line Explanation

The following is the complete C implementation from `algorithm/kmp.c`:

```c
/**
 * kmp.c — Production-grade KMP String Matching Engine
 * Compiled to WebAssembly via Emscripten for browser execution.
 *
 * Algorithm: Knuth-Morris-Pratt (1977)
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
```

**Lines 1-25: Header and Setup**

We include `string.h` for string operations and `stdint.h` for fixed-width integer types that work consistently across platforms. The `EMSCRIPTEN_KEEPALIVE` macro tells the compiler "do not remove this function during optimization" — it ensures our functions remain accessible from JavaScript when compiled to WebAssembly.

```c
/* Constants */
#define MAX_TEXT      (1 << 20)   /* 1 MB maximum text size */
#define MAX_PATTERN   4096        /* Maximum pattern length */
#define MAX_MATCHES   65536       /* Maximum match positions we store */
#define MAX_STEPS     262144      /* Maximum visualization steps */
```

**Lines 27-31: Constants**

These define the memory limits. We support texts up to 1 MB (1,048,576 characters), patterns up to 4096 characters, and can record up to 65,536 match positions. These are generous limits for any practical plagiarism detection scenario.

```c
/* Shared Memory Buffers */
static char     g_text[MAX_TEXT];       /* The text to search in */
static char     g_pattern[MAX_PATTERN]; /* The pattern to search for */
static int32_t  g_lps[MAX_PATTERN];    /* The LPS failure function table */
static int32_t  g_positions[MAX_MATCHES]; /* Where matches were found */
static int32_t  g_match_count;         /* How many matches total */
static int32_t  g_comparisons;         /* How many character comparisons */
```

**Lines 33-39: Global Buffers**

These static arrays live in WebAssembly linear memory. JavaScript writes the text and pattern into `g_text` and `g_pattern`, then calls the search function. Results are read back from `g_positions` and `g_match_count`. This avoids expensive memory allocation during search.

```c
/* Step trace for visualization */
typedef struct {
    int32_t text_index;      /* Where in the text we are looking */
    int32_t pattern_index;   /* Where in the pattern we are comparing */
    int8_t  matched;         /* Did this comparison match? 1=yes, 0=no */
    int8_t  action;          /* What did we do next? 0=advance both, 1=jump via LPS, 2=advance text */
} Step;

static Step     g_steps[MAX_STEPS];  /* Array of all steps taken */
static int32_t  g_step_count;        /* How many steps were recorded */
```

**Lines 41-50: Visualization Trace**

Each `Step` records one comparison the algorithm makes. This is what powers the step-by-step visualization in the UI. The `action` field tells us what happened after the comparison: did both pointers advance (match), did we jump back using LPS (mismatch with j>0), or did we just move forward in the text (mismatch at start of pattern).

```c
/**
 * Build the Longest Proper Prefix Suffix (LPS) table.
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

    lps_out[0] = 0;          /* First character always has LPS = 0 */
    int32_t len = 0;          /* Length of previous longest prefix-suffix */
    int32_t i = 1;            /* Start from second character */

    while (i < pattern_len) {
        if (pattern[i] == pattern[len]) {
            /* Characters match! The prefix-suffix extends by one. */
            len++;
            lps_out[i] = len;
            i++;
        } else {
            if (len != 0) {
                /* Mismatch, but we have a partial prefix-suffix.
                 * Instead of starting over, use the LPS table itself
                 * to find the next longest prefix-suffix to try.
                 * This is the key insight that makes LPS construction O(m). */
                len = lps_out[len - 1];
            } else {
                /* No prefix-suffix match possible at this position */
                lps_out[i] = 0;
                i++;
            }
        }
    }
}
```

**Lines 52-93: LPS Table Construction — The Heart of KMP**

This is the most important function. Let us walk through it with an example.

For pattern "ABABCABAB":
- Position 0 ('A'): LPS[0] = 0 (by definition, first char has no proper prefix)
- Position 1 ('B'): Compare B with A. No match. LPS[1] = 0
- Position 2 ('A'): Compare A with A. Match! LPS[2] = 1 (prefix "A" = suffix "A")
- Position 3 ('B'): Compare B with B. Match! LPS[3] = 2 (prefix "AB" = suffix "AB")
- Position 4 ('C'): Compare C with A. No match. len falls back to 0. LPS[4] = 0
- Position 5 ('A'): Compare A with A. Match! LPS[5] = 1
- Position 6 ('B'): Compare B with B. Match! LPS[6] = 2
- Position 7 ('A'): Compare A with A. Match! LPS[7] = 3
- Position 8 ('B'): Compare B with B. Match! LPS[8] = 4

Result: [0, 0, 1, 2, 0, 1, 2, 3, 4]

The `len = lps_out[len - 1]` line is the clever part. When we have a mismatch, instead of starting over from scratch, we ask: "Is there a shorter prefix-suffix we can try?" The LPS table we have already built tells us the answer.

```c
/**
 * KMP pattern matching — finds ALL occurrences of pattern in text.
 *
 * The algorithm maintains two pointers:
 *   i — position in text (NEVER decrements — this is why KMP is O(n+m))
 *   j — position in pattern (may jump back via LPS)
 *
 * On match:    advance both i and j
 * On mismatch: if j > 0, set j = lps[j-1] (skip redundant comparisons)
 *              if j == 0, advance i (nothing to skip, move to next text char)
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
    int32_t i = 0;           /* text index — only moves forward */
    int32_t j = 0;           /* pattern index — may jump back via LPS */
    int32_t matches = 0;     /* count of matches found */
    int32_t comparisons = 0; /* count of character comparisons */
    int32_t step_count = 0;  /* count of recorded steps */
    int32_t record = (steps != NULL && max_steps > 0);

    while (i < text_len) {
        comparisons++;

        int8_t matched = (text[i] == pattern[j]) ? 1 : 0;

        /* Record this step for the visualization */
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
            i++;  /* Move forward in text */
            j++;  /* Move forward in pattern */
        }

        if (j == pattern_len) {
            /* We matched the entire pattern! */
            if (matches < max_positions) {
                positions[matches] = i - j;  /* Record where match starts */
            }
            matches++;
            /* Continue searching for overlapping matches.
             * Jump back using LPS to find the next possible match start. */
            j = lps[j - 1];
        } else if (i < text_len && text[i] != pattern[j]) {
            if (j != 0) {
                /* Mismatch after partial match.
                 * Use LPS to skip — THIS is what makes KMP O(n+m).
                 * We do NOT reset i. We do NOT restart j from 0.
                 * We jump j to lps[j-1] because we know that many
                 * characters already match. */
                j = lps[j - 1];
            } else {
                /* Mismatch at very start of pattern. Nothing to skip. */
                i++;
            }
        }
    }

    if (comparisons_out) *comparisons_out = comparisons;
    if (step_count_out) *step_count_out = step_count;
    return matches;
}
```

**Lines 95-175: The KMP Search Core**

This is the main search loop. The critical guarantee is: **the text pointer i never moves backward**. In a naive algorithm, after a mismatch you would reset i back and try the next position. KMP avoids this entirely by using the LPS table to determine how much of the pattern still matches.

Example: Searching for "ABABCABAB" in "ABABDABACDABABCABAB"
- We match A, B, A, B (i=4, j=4)
- Mismatch: text[4]='D' vs pattern[4]='C'
- Naive would reset i to 1 and j to 0. That wastes work.
- KMP: j = LPS[3] = 2. We know "AB" already matches, so we continue from j=2.
- i stays at 4. We saved 2 comparisons.

```c
/**
 * Naive brute-force O(n*m) search for comparison benchmarks.
 * This demonstrates why KMP's LPS-based skipping is superior.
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
```

**Lines 177-207: Naive Search for Benchmarking**

This is the brute-force approach. For every position in the text, it tries to match the entire pattern from scratch. In the worst case (text = "AAAAAA...B", pattern = "AAAA...B"), it makes n*m comparisons. We include this so the application can show side-by-side benchmarks proving KMP's superiority.

```c
/* WASM Entry Points — called from JavaScript */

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

EXPORT int32_t wasm_naive_search(int32_t text_len, int32_t pattern_len) {
    if (text_len <= 0 || text_len > MAX_TEXT) { g_match_count = 0; return 0; }
    if (pattern_len <= 0 || pattern_len > MAX_PATTERN) { g_match_count = 0; return 0; }
    if (pattern_len > text_len) { g_match_count = 0; return 0; }

    g_comparisons = 0;
    g_match_count = naive_core(
        g_text, text_len, g_pattern, pattern_len,
        g_positions, MAX_MATCHES, &g_comparisons
    );
    return g_match_count;
}
```

**Lines 209-250: WASM Entry Points**

These are the functions that JavaScript calls. They validate inputs (preventing buffer overflows), build the LPS table, run the search, and store results in the global buffers where JavaScript can read them.

---

## 5. Modules Identified

| Module | Function | Purpose |
|--------|----------|---------|
| LPS Construction | `kmp_build_lps()` | Builds the failure function table in O(m) time |
| KMP Search Core | `kmp_core()` | Performs O(n+m) pattern matching using the LPS table |
| Naive Search | `naive_core()` | Brute-force O(n*m) search for benchmarking comparison |
| WASM Interface | `wasm_kmp_search()` | Entry point for JavaScript/browser calls |
| WASM Naive | `wasm_naive_search()` | Entry point for naive search from browser |
| Memory Access | `wasm_get_*_ptr()` | Provides JavaScript access to shared memory buffers |
| Plagiarism Detection | `detectPlagiarism()` | Sentence-level KMP matching between two documents |
| Document Parser | `extractDocumentText()` | Extracts text from PDF, DOCX, TXT files |
| Visualization Engine | Step trace recording | Records each comparison for step-by-step animation |

---

## 6. Output and Test Cases

### 6.1 Test Case Strategy

All test cases are categorized into:
- **Normal Cases** — Typical inputs the algorithm handles daily
- **Boundary/Edge Cases** — Empty strings, single characters, pattern equals text
- **Extreme Cases** — All-same characters, overlapping matches, very long inputs

### 6.2 Test Case Table

| # | Category | Text | Pattern | Expected Matches | Expected Positions |
|---|----------|------|---------|-----------------|-------------------|
| 1 | Normal | "hello world" | "world" | 1 | [6] |
| 2 | Normal | "abcabcabc" | "abc" | 3 | [0, 3, 6] |
| 3 | Normal | "ABABDABACDABABCABAB" | "ABABCABAB" | 1 | [10] |
| 4 | Edge | "" | "abc" | 0 | [] |
| 5 | Edge | "hello" | "" | 0 | [] |
| 6 | Edge | "ab" | "abcdef" | 0 | [] |
| 7 | Edge | "exact" | "exact" | 1 | [0] |
| 8 | Edge | "A" | "A" | 1 | [0] |
| 9 | Extreme | "aaaa" | "aa" | 3 | [0, 1, 2] |
| 10 | Extreme | "AAAAAAAAAAAAAAAAAB" | "AAAAB" | 1 | [13] |
| 11 | Extreme | "the cat sat on the mat" | "the" | 2 | [0, 19] |
| 12 | Extreme | "mississippi" | "issi" | 2 | [1, 4] |
| 13 | Case | "Hello World" | "hello" | 0 | [] |

### 6.3 Test Results

All 26 tests pass:

```
 PASS  src/wasm/kmp-engine.test.ts (26 tests)

  buildLPS
    - empty pattern
    - single character
    - no prefix-suffix overlap
    - classic ABABCABAB → [0, 0, 1, 2, 0, 1, 2, 3, 4]
    - all same characters AAAA → [0, 1, 2, 3]
    - ABCABC → [0, 0, 0, 1, 2, 3]
    - AABAAAB → [0, 1, 0, 1, 2, 2, 3]

  kmpSearch
    - empty text returns 0 matches
    - empty pattern returns 0 matches
    - pattern longer than text
    - single match
    - multiple non-overlapping matches
    - overlapping matches
    - no match
    - pattern equals text
    - classic KMP example
    - tracks comparisons (verifies O(n+m) bound)
    - records steps when requested
    - case sensitive

  naiveSearch
    - finds same matches as KMP
    - uses more comparisons than KMP on worst case

  cross-validation: KMP vs Naive
    - "abab" in "abababab"
    - "the" in "the cat sat on the mat"
    - "aaa" in "aaaaaaa"
    - "xyz" in "abcdef"
    - "issi" in "mississippi"

 Test Files  1 passed (1)
      Tests  26 passed (26)
   Duration  328ms
```

### 6.4 Benchmarking: KMP vs Naive

For worst-case input (text = "AAAAAAAAAAAAAAAAAB", pattern = "AAAAB"):

| Algorithm | Matches | Comparisons | Time Complexity |
|-----------|---------|-------------|-----------------|
| KMP | 1 | 22 | O(n+m) = O(23) |
| Naive | 1 | 70 | O(n*m) = O(90) |

KMP uses 68% fewer comparisons on this worst-case input.

---

## 7. Time and Space Complexity Analysis

### 7.1 Time Complexity

| Case | LPS Construction | KMP Search | Total |
|------|-----------------|------------|-------|
| Best Case | O(m) | O(n) | O(n + m) |
| Average Case | O(m) | O(n) | O(n + m) |
| Worst Case | O(m) | O(n) | O(n + m) |

### 7.2 Detailed Analysis

**Best Case — O(n + m)**

Occurs when there are no partial matches (every mismatch happens at j=0). The text pointer advances by 1 each iteration, giving exactly n comparisons for the search phase plus m for LPS construction.

**Average Case — O(n + m)**

For random text and pattern over a reasonably sized alphabet, the expected number of comparisons is close to n. The LPS table ensures that after any mismatch, we skip the maximum possible characters.

**Worst Case — O(n + m)**

Even in the absolute worst case (text = "AAAA...A", pattern = "AAA...AB"), KMP guarantees O(n+m). This is because the text pointer i never decrements. The formal proof uses amortized analysis:

- Each time i advances, we do at most one comparison.
- Each time j falls back via LPS, i does NOT move, but j strictly decreases.
- j can only decrease as many times as it has increased (which is at most n times total).
- Therefore: total comparisons <= 2n.

**Comparison with Naive O(n*m)**

The naive algorithm resets both pointers after every mismatch. For text "AAAAAB" and pattern "AAAB", naive makes 4 comparisons at each of the first 3 positions before finding the mismatch at the last pattern character. KMP recognizes that "AAA" already matches and skips ahead.

### 7.3 Space Complexity

| Component | Space |
|-----------|-------|
| LPS Table | O(m) |
| Text Storage | O(n) — input, not auxiliary |
| Pattern Storage | O(m) — input, not auxiliary |
| Match Positions | O(k) where k = number of matches |
| **Total Auxiliary** | **O(m)** |

The algorithm is nearly in-place. The only auxiliary data structure is the LPS table of size m (pattern length).

### 7.4 Amortized Complexity Analysis

**Aggregate Method Applied to KMP Search:**

Define a potential function: phi = j (the current pattern index).

- On a match: i increases by 1, j increases by 1. Actual cost = 1. Potential increases by 1.
- On a mismatch with j > 0: j decreases to lps[j-1]. Actual cost = 0 (no comparison with text). Potential decreases.
- On a mismatch with j = 0: i increases by 1. Actual cost = 1. Potential unchanged.

Since j starts at 0 and ends at some value between 0 and m, and j can only increase when i increases (at most n times), the total number of times j decreases is bounded by n.

**Amortized cost per operation = O(1)**
**Total cost over n iterations = O(n)**

This proves KMP search is O(n) regardless of input pattern.

---

## 8. Can the Algorithm Be Optimized?

**The KMP algorithm itself is already optimal** for single-pattern exact string matching — O(n+m) is the theoretical lower bound since every character must be examined at least once.

However, the implementation and surrounding system can be optimized:

### 8.1 Current Limitations

1. Single-pattern only — cannot search for multiple patterns simultaneously
2. Exact matching only — no support for approximate/fuzzy matches
3. Sequential processing — does not exploit multi-core parallelism
4. Character-by-character — no SIMD vectorization

### 8.2 Optimization Strategies

| Strategy | Before | After | Improvement |
|----------|--------|-------|-------------|
| WebAssembly compilation | JS interpretation | Native WASM execution | 2-5x speedup |
| SIMD instructions | Scalar comparison | 16-byte parallel compare | Up to 16x for initial scan |
| Multi-pattern (Aho-Corasick) | O(k*(n+m)) for k patterns | O(n + total_pattern_length) | k-fold improvement |
| Parallel text chunking | Single-threaded | Web Workers on chunks | Linear speedup with cores |

### 8.3 WebAssembly Optimization (Implemented)

This project compiles the C implementation to WebAssembly using Emscripten with `-O3` optimization. The WASM binary executes at near-native speed in the browser, eliminating JavaScript interpretation overhead. The shared memory model avoids costly data copying between JS and WASM.

---

## 9. Applications of the Algorithm

### 9.1 Applications in Computer Science

1. **Text Editors (Find/Replace)** — Every text editor uses pattern matching. KMP powers the "Find" feature in editors like VS Code, Sublime Text, and Vim for instant search across large files.

2. **Search Engines** — Web crawlers and indexers use string matching to locate keywords in web pages. KMP's linear time makes it suitable for processing millions of documents.

3. **Network Intrusion Detection** — Systems like Snort scan network packets for malicious signatures. KMP matches attack patterns against packet payloads in real time.

4. **DNA Sequence Analysis** — Bioinformatics tools search for gene sequences (patterns) within entire genomes (text). The human genome has 3 billion characters — O(n+m) is essential.

5. **Spam Filters** — Email systems match incoming messages against known spam phrases. KMP enables real-time filtering without slowing mail delivery.

6. **Compiler Lexical Analysis** — Compilers use pattern matching to tokenize source code. Keywords, operators, and identifiers are matched against the input stream.

### 9.2 Applications in Artificial Intelligence (AI)

1. **Natural Language Processing (NLP)** — Named entity recognition, keyword extraction, and text classification all rely on efficient substring matching as a preprocessing step.

2. **Chatbot Intent Detection** — Pattern matching identifies trigger phrases in user input to route conversations to the correct response handler.

3. **AI-Powered Plagiarism Detection** — This project's primary application. KMP identifies copied sentences between documents, providing the foundation for similarity scoring that AI models refine.

4. **Information Retrieval** — AI search systems use string matching to find relevant documents before applying semantic ranking models.

### 9.3 Applications in Machine Learning (ML)

1. **Feature Engineering for Text Classification** — Pattern frequency (how often a substring appears) is a feature used in ML models for spam detection, sentiment analysis, and topic classification.

2. **Training Data Deduplication** — Before training language models, duplicate text must be identified and removed. KMP efficiently finds repeated passages across millions of training documents.

3. **Tokenization Preprocessing** — ML pipelines use pattern matching to split text into tokens, identify special sequences, and normalize input before feeding it to neural networks.

---

## 10. Conclusion

In this mini project, we successfully designed, implemented, and analyzed the Knuth-Morris-Pratt (KMP) string matching algorithm as part of the Design and Analysis of Algorithms course. The implementation was carried out in C with well-structured, modular code accompanied by detailed inline comments for readability and understanding. The algorithm was integrated into a full-stack web application using WebAssembly compilation.

Through this project, we gained a thorough understanding of the algorithm's working mechanism, including its failure function (LPS table) strategy for avoiding redundant comparisons. The time complexity was determined to be O(n+m) in all cases — best, average, and worst. Space complexity was found to be O(m) for the LPS table. Amortized analysis confirmed that each character comparison has O(1) amortized cost.

The testing phase validated the correctness of the implementation across 26 test cases covering normal inputs, boundary conditions, and extreme cases, all of which produced expected outputs. Benchmarking demonstrated that KMP uses 68% fewer comparisons than naive search on worst-case inputs.

The algorithm finds significant applications in computer science, particularly in plagiarism detection and text search, as well as in AI and ML tasks such as NLP preprocessing and training data deduplication. Overall, this project reinforced the critical importance of algorithm analysis in building efficient, scalable software systems.

### 10.1 Future Enhancements

1. Implement Aho-Corasick multi-pattern matching for simultaneous search of multiple plagiarism phrases.
2. Add approximate/fuzzy matching using edit distance for detecting paraphrased content.
3. Integrate Web Workers for parallel text processing of large documents.
4. Extend the visualization to support animated comparison of KMP vs Boyer-Moore vs Rabin-Karp.

---

## 11. References

[1] T. H. Cormen, C. E. Leiserson, R. L. Rivest, and C. Stein, *Introduction to Algorithms*, 4th ed. Cambridge, MA, USA: MIT Press, 2022.

[2] D. E. Knuth, J. H. Morris, and V. R. Pratt, "Fast pattern matching in strings," *SIAM Journal on Computing*, vol. 6, no. 2, pp. 323-350, 1977.

[3] S. Dasgupta, C. H. Papadimitriou, and U. Vazirani, *Algorithms*. New York, NY, USA: McGraw-Hill, 2006.

[4] A. V. Aho, J. E. Hopcroft, and J. D. Ullman, *The Design and Analysis of Computer Algorithms*. Reading, MA, USA: Addison-Wesley, 1974.

[5] R. Sedgewick and K. Wayne, *Algorithms*, 4th ed. Boston, MA, USA: Addison-Wesley, 2011.

[6] Emscripten Contributors, "Emscripten: An LLVM-to-WebAssembly Compiler," emscripten.org. [Online]. Available: https://emscripten.org/. [Accessed: 15-May-2026].

[7] Mozilla Developer Network, "WebAssembly," MDN Web Docs. [Online]. Available: https://developer.mozilla.org/en-US/docs/WebAssembly. [Accessed: 15-May-2026].

---

## Project Architecture

```
DAA-Mini-Project/
├── algorithm/
│   ├── kmp.c                  # Core C implementation (THE algorithm)
│   └── kmp.h                  # Header with API documentation
├── scripts/
│   └── build-wasm.sh          # Emscripten WASM compilation script
├── src/
│   ├── wasm/
│   │   ├── index.ts           # Public API barrel export
│   │   ├── kmp-engine.ts      # JS port of kmp.c (runtime engine)
│   │   ├── kmp-wasm.ts        # WASM loader + fallback logic
│   │   └── kmp-engine.test.ts # 26 algorithm correctness tests
│   ├── lib/
│   │   ├── kmp.ts             # Re-exports from wasm module
│   │   └── algorithms.ts      # Plagiarism detection using KMP
│   ├── pages/
│   │   ├── LandingPage.tsx    # Home with Aurora + TrueFocus
│   │   ├── UploadPage.tsx     # Document upload + text extraction
│   │   ├── SearchPage.tsx     # Real-time KMP pattern search
│   │   ├── VisualizationPage.tsx  # Step-by-step algorithm animation
│   │   ├── PlagiarismPage.tsx # Document comparison
│   │   └── AnalyticsPage.tsx  # Performance benchmarking
│   ├── components/
│   │   ├── landing/           # Hero, Aurora, TrueFocus, HowKMPWorks
│   │   ├── layout/            # Navbar, Layout, TerminalShell
│   │   └── ui/                # Button, Input, GlassCard, Badge
│   └── main.tsx               # App entry (initializes KMP engine)
├── public/
│   └── wasm/                  # Compiled WASM output (when built)
├── package.json
├── vite.config.ts
└── README.md
```

---

## Setup and Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run algorithm tests (26 tests)
npx vitest run

# TypeScript type checking
npm run typecheck

# Production build
npm run build

# Compile C to WASM (requires Emscripten)
./scripts/build-wasm.sh
```

---

## Declaration

This mini project report titled "KMP String Matching Algorithm for Real-Time Plagiarism Detection" submitted to the Department of Computer Science and Engineering in partial fulfillment of the requirements for the 4th Semester Design and Analysis of Algorithms course is original work carried out by Shreya.P.Shetty.

---

**Built by Shreya.P.Shetty**
**Powered by KMP Algorithm in C**
