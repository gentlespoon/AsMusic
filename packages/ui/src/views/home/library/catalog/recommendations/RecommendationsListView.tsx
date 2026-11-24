import { useMemo } from 'react';
import { useLibraryBrowseActions } from '@ui/contexts/LibraryBrowseCacheContext';
import { usePlayStatsVersion } from '@ui/contexts/libraryPlayStatsStore';
import type { RecommendationsSection } from '../../browser/libraryNavigationUrl';
import {
  selectMostPlayedSongEntries,
  selectNewestSongEntries,
  selectRecentlyPlayedSongEntries,
} from './recommendationSelectors';
import type { RecommendationsSongHandlers } from './recommendationTypes';
import { RecommendationsHubView } from './RecommendationsHubView';
import { RecommendationsNestedListView } from './RecommendationsNestedListView';

/**
 * Recommendations hub (New Songs + Recently Played + Most Played previews) or nested full list
 * (`rec=new|recent|played`). Offline-first from the library song cache — no live Subsonic catalog calls.
 */
export function RecommendationsListView({
  section,
  onOpenSection,
  onBack,
  ...handlers
}: RecommendationsSongHandlers & {
  section: RecommendationsSection | null;
  onOpenSection: (section: RecommendationsSection) => void;
  onBack: () => void;
}) {
  const { songEntries } = handlers;
  const { playStats } = useLibraryBrowseActions();
  const playStatsVersion = usePlayStatsVersion(playStats);

  // Play counts that changed since the last disk load live in the overlay, not in `songEntries`.
  const entriesWithStats = useMemo(() => {
    if (playStats.size === 0) return songEntries;
    return songEntries.map((entry) => {
      const song = playStats.applyTo(entry.song, entry.serverId, entry.artworkScope.libraryId);
      return song === entry.song ? entry : { ...entry, song };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songEntries, playStats, playStatsVersion]);

  const lists = useMemo(
    () => ({
      new: selectNewestSongEntries(entriesWithStats),
      recent: selectRecentlyPlayedSongEntries(entriesWithStats),
      played: selectMostPlayedSongEntries(entriesWithStats),
    }),
    [entriesWithStats]
  );

  if (section != null) {
    return (
      <RecommendationsNestedListView
        {...handlers}
        section={section}
        entries={lists[section]}
        onBack={onBack}
      />
    );
  }

  return (
    <RecommendationsHubView {...handlers} lists={lists} onOpenSection={onOpenSection} />
  );
}
