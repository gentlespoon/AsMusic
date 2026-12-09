import { useSyncExternalStore } from 'react';
import type { Child } from 'subsonic-api';

export type TrackPlayStats = {
  playCount: number;
  /** ISO timestamp of the latest listen, when known. */
  played?: string;
};

export function playStatsKey(serverId: string, libraryId: string, trackId: string): string {
  return `${serverId}|${libraryId}|${trackId}`;
}

/**
 * Play counts changed since the library slices were last read from disk.
 *
 * Kept outside `slices` so a track starting or finishing does not rebuild every catalog
 * list (albums, artists, sorted songs). Disk is patched at the same time, so the overlay
 * is cleared whenever slices are reloaded.
 */
export class LibraryPlayStatsStore {
  private overrides = new Map<string, TrackPlayStats>();
  private version = 0;
  private listeners = new Set<() => void>();

  get(key: string): TrackPlayStats | undefined {
    return this.overrides.get(key);
  }

  set(key: string, stats: TrackPlayStats): void {
    const prev = this.overrides.get(key);
    if (prev && prev.playCount === stats.playCount && prev.played === stats.played) return;
    this.overrides.set(key, stats);
    this.bump();
  }

  clear(): void {
    if (this.overrides.size === 0) return;
    this.overrides.clear();
    this.bump();
  }

  get size(): number {
    return this.overrides.size;
  }

  /** Changes whenever any override changes; use as a memo dependency. */
  getVersion = (): number => this.version;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  /** Returns `song` with any newer play stats applied (same object when unchanged). */
  applyTo(song: Child, serverId: string, libraryId: string): Child {
    const o = this.overrides.get(playStatsKey(serverId, libraryId, String(song.id)));
    if (!o) return song;
    return { ...song, playCount: o.playCount, played: o.played ?? song.played };
  }

  private bump(): void {
    this.version += 1;
    this.listeners.forEach((l) => l());
  }
}

/** Re-renders when any play stat changes and returns the current overlay version. */
export function usePlayStatsVersion(store: LibraryPlayStatsStore): number {
  return useSyncExternalStore(store.subscribe, store.getVersion, store.getVersion);
}
