/**
 * KMP Algorithm Correctness Tests
 * Run: npx vitest run src/wasm/kmp-engine.test.ts
 */

import { describe, it, expect } from 'vitest';
import { buildLPS, kmpSearch, naiveSearch } from './kmp-engine';

describe('buildLPS', () => {
  it('empty pattern', () => {
    expect(buildLPS('')).toEqual([]);
  });

  it('single character', () => {
    expect(buildLPS('A')).toEqual([0]);
  });

  it('no prefix-suffix overlap', () => {
    expect(buildLPS('ABCD')).toEqual([0, 0, 0, 0]);
  });

  it('classic ABABCABAB', () => {
    expect(buildLPS('ABABCABAB')).toEqual([0, 0, 1, 2, 0, 1, 2, 3, 4]);
  });

  it('all same characters', () => {
    expect(buildLPS('AAAA')).toEqual([0, 1, 2, 3]);
  });

  it('ABCABC', () => {
    expect(buildLPS('ABCABC')).toEqual([0, 0, 0, 1, 2, 3]);
  });

  it('AABAAAB', () => {
    expect(buildLPS('AABAAAB')).toEqual([0, 1, 0, 1, 2, 2, 3]);
  });
});

describe('kmpSearch', () => {
  it('empty text returns 0 matches', () => {
    const r = kmpSearch('', 'abc');
    expect(r.matches).toBe(0);
  });

  it('empty pattern returns 0 matches', () => {
    const r = kmpSearch('hello', '');
    expect(r.matches).toBe(0);
  });

  it('pattern longer than text', () => {
    const r = kmpSearch('ab', 'abcdef');
    expect(r.matches).toBe(0);
  });

  it('single match', () => {
    const r = kmpSearch('hello world', 'world');
    expect(r.matches).toBe(1);
    expect(r.matchPositions).toEqual([6]);
  });

  it('multiple non-overlapping matches', () => {
    const r = kmpSearch('abcabcabc', 'abc');
    expect(r.matches).toBe(3);
    expect(r.matchPositions).toEqual([0, 3, 6]);
  });

  it('overlapping matches', () => {
    const r = kmpSearch('aaaa', 'aa');
    expect(r.matches).toBe(3);
    expect(r.matchPositions).toEqual([0, 1, 2]);
  });

  it('no match', () => {
    const r = kmpSearch('abcdefgh', 'xyz');
    expect(r.matches).toBe(0);
    expect(r.matchPositions).toEqual([]);
  });

  it('pattern equals text', () => {
    const r = kmpSearch('exact', 'exact');
    expect(r.matches).toBe(1);
    expect(r.matchPositions).toEqual([0]);
  });

  it('classic KMP example', () => {
    const r = kmpSearch('ABABDABACDABABCABAB', 'ABABCABAB');
    expect(r.matches).toBe(1);
    expect(r.matchPositions).toEqual([10]);
  });

  it('tracks comparisons', () => {
    const r = kmpSearch('ABABDABACDABABCABAB', 'ABABCABAB');
    expect(r.comparisons).toBeGreaterThan(0);
    expect(r.comparisons).toBeLessThanOrEqual(18 + 9); // O(n+m)
  });

  it('records steps when requested', () => {
    const r = kmpSearch('ABAB', 'AB', true);
    expect(r.steps).toBeDefined();
    expect(r.steps!.length).toBeGreaterThan(0);
    expect(r.steps![0]).toHaveProperty('textIndex');
    expect(r.steps![0]).toHaveProperty('matched');
  });

  it('case sensitive', () => {
    const r = kmpSearch('Hello World', 'hello');
    expect(r.matches).toBe(0);
  });
});

describe('naiveSearch', () => {
  it('finds same matches as KMP', () => {
    const text = 'ABABDABACDABABCABAB';
    const pattern = 'ABAB';
    const kmp = kmpSearch(text, pattern);
    const naive = naiveSearch(text, pattern);
    expect(kmp.matches).toBe(naive.matches);
    expect(kmp.matchPositions).toEqual(naive.matchPositions);
  });

  it('uses more comparisons than KMP on worst case', () => {
    const text = 'AAAAAAAAAAAAAAAAAB';
    const pattern = 'AAAAB';
    const kmp = kmpSearch(text, pattern);
    const naive = naiveSearch(text, pattern);
    expect(kmp.matches).toBe(naive.matches);
    expect(naive.comparisons).toBeGreaterThanOrEqual(kmp.comparisons);
  });
});

describe('cross-validation: KMP vs Naive', () => {
  const cases = [
    { text: 'abababab', pattern: 'abab' },
    { text: 'the cat sat on the mat', pattern: 'the' },
    { text: 'aaaaaaa', pattern: 'aaa' },
    { text: 'abcdef', pattern: 'xyz' },
    { text: 'mississippi', pattern: 'issi' },
  ];

  cases.forEach(({ text, pattern }) => {
    it(`"${pattern}" in "${text.slice(0, 20)}"`, () => {
      const kmp = kmpSearch(text, pattern);
      const naive = naiveSearch(text, pattern);
      expect(kmp.matches).toBe(naive.matches);
      expect(kmp.matchPositions).toEqual(naive.matchPositions);
    });
  });
});
