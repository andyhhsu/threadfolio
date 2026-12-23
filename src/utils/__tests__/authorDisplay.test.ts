import { describe, expect, it } from 'vitest';
import { cleanAuthorDisplayName, getAuthorMonogram } from '@/src/utils/authorDisplay';

describe('authorDisplay', () => {
  it('cleans Traditional Chinese Threads prefix and full-width handle suffix', () => {
    expect(
      cleanAuthorDisplayName('Threads 上的 Victor Coo（@victorcoo_lvup）', 'victorcoo_lvup')
    ).toBe('Victor Coo');
    expect(
      cleanAuthorDisplayName('Threads 上的 Leo（@yushuo_o811）', 'yushuo_o811')
    ).toBe('Leo');
    expect(
      cleanAuthorDisplayName('Threads 上的 Make it possible!（@kelvinso37）', 'kelvinso37')
    ).toBe('Make it possible!');
  });

  it('cleans English "on Threads" and ASCII parens', () => {
    expect(
      cleanAuthorDisplayName('Jane Doe (@janedoe) on Threads', 'janedoe')
    ).toBe('Jane Doe');
    expect(
      cleanAuthorDisplayName('林森設計筆記 (@ui.craft) • Threads', 'ui.craft')
    ).toBe('林森設計筆記');
  });

  it('returns null if cleaned name duplicates handle or is boilerplate', () => {
    expect(cleanAuthorDisplayName('@andyhsu', 'andyhsu')).toBeNull();
    expect(cleanAuthorDisplayName('Threads', 'andyhsu')).toBeNull();
  });

  it('extracts accurate monograms without falling back to "T" from "Threads 上的"', () => {
    expect(
      getAuthorMonogram('Threads 上的 Victor Coo（@victorcoo_lvup）', 'victorcoo_lvup')
    ).toBe('V');
    expect(
      getAuthorMonogram('Threads 上的 林森筆記（@linsen）', 'linsen')
    ).toBe('林');
    expect(getAuthorMonogram(null, 'coffee_notes')).toBe('C');
  });
});
