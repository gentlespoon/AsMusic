import { describe, expect, it, vi } from 'vitest';
import type { Child } from 'subsonic-api';
import { LibraryPlayStatsStore, playStatsKey } from './libraryPlayStatsStore';

const song = { id: 't1', title: 'Song', playCount: 2, played: '2024-01-01T00:00:00.000Z' } as Child;

describe('LibraryPlayStatsStore', () => {
  it('returns the same song object when there is no override', () => {
    const store = new LibraryPlayStatsStore();
    expect(store.applyTo(song, 's', 'l')).toBe(song);
  });

  it('applies an override and notifies subscribers', () => {
    const store = new LibraryPlayStatsStore();
    const listener = vi.fn();
    store.subscribe(listener);
    const before = store.getVersion();
    store.set(playStatsKey('s', 'l', 't1'), { playCount: 3, played: '2024-02-01T00:00:00.000Z' });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getVersion()).not.toBe(before);
    const next = store.applyTo(song, 's', 'l');
    expect(next).toMatchObject({ id: 't1', title: 'Song', playCount: 3, played: '2024-02-01T00:00:00.000Z' });
    expect(store.applyTo(song, 's', 'other')).toBe(song);
  });

  it('skips notifying when the stats are unchanged', () => {
    const store = new LibraryPlayStatsStore();
    const key = playStatsKey('s', 'l', 't1');
    store.set(key, { playCount: 3 });
    const listener = vi.fn();
    store.subscribe(listener);
    store.set(key, { playCount: 3 });
    expect(listener).not.toHaveBeenCalled();
  });

  it('keeps the existing played date when the override has none', () => {
    const store = new LibraryPlayStatsStore();
    store.set(playStatsKey('s', 'l', 't1'), { playCount: 5 });
    expect(store.applyTo(song, 's', 'l').played).toBe(song.played);
  });

  it('clear drops overrides and notifies once', () => {
    const store = new LibraryPlayStatsStore();
    store.set(playStatsKey('s', 'l', 't1'), { playCount: 5 });
    const listener = vi.fn();
    store.subscribe(listener);
    store.clear();
    store.clear();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.size).toBe(0);
  });
});
