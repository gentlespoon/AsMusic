import { useEffect, useMemo, useState } from "react";
import { useT } from "@asmusic/i18n";
import {
  useLibraryBrowseActions,
  useLibraryBrowseCache,
} from "@ui/contexts/LibraryBrowseCacheContext";
import { playStatsKey, usePlayStatsVersion } from "@ui/contexts/libraryPlayStatsStore";
import {
  usePlayerActions,
  usePlayerShell,
  usePlayerTransportState,
} from "@ui/contexts/PlayerContext";
import { useServerTranscodeEnabled } from "@ui/preferences/serverTranscodePreference";
import { buildPlayerFullScreenTrackMeta } from "./buildPlayerFullScreenTrackMeta";
import { PlayerFullScreenAddToPlaylistDialog } from "./PlayerFullScreenAddToPlaylistDialog";
import { PlayerFullScreenAppBar } from "./PlayerFullScreenAppBar";
import { PlayerFullScreenBody } from "./PlayerFullScreenBody";
import { PlayerFullScreenErrorAlerts } from "./PlayerFullScreenErrorAlerts";
import { PlayerFullScreenShell } from "./PlayerFullScreenShell";
import { PlayerFullScreenTrackInfoDialog } from "./PlayerFullScreenTrackInfoDialog";
import { usePlayerFullScreenTrackActions } from "./usePlayerFullScreenTrackActions";

export function PlayerFullScreen() {
  const t = useT();
  const state = usePlayerTransportState();
  const { fullPlayerOpen } = usePlayerShell();
  const { closeFullPlayer } = usePlayerActions();
  const { slices } = useLibraryBrowseCache();
  const { refreshTrackPlayCount, playStats } = useLibraryBrowseActions();
  const playStatsVersion = usePlayStatsVersion(playStats);
  const serverTranscodeEnabled = useServerTranscodeEnabled();
  const item = state.currentItem;

  const [trackInfoOpen, setTrackInfoOpen] = useState(false);
  const actions = usePlayerFullScreenTrackActions(item);

  const playCount = useMemo(() => {
    if (!item) return null;
    const override = playStats.get(
      playStatsKey(item.serverId, item.libraryId, item.trackId),
    );
    if (override) return override.playCount;
    const slice = slices.find(
      (s) => s.serverId === item.serverId && s.libraryId === item.libraryId,
    );
    const song = slice?.songs.find((s) => String(s.id) === item.trackId);
    if (!song) return null;
    return song.playCount ?? 0;
    // playStatsVersion: re-read the overlay when any play count changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item, slices, playStats, playStatsVersion]);

  const metaRows = buildPlayerFullScreenTrackMeta(
    item,
    t,
    serverTranscodeEnabled,
    { playCount },
  );

  useEffect(() => {
    if (!item) setTrackInfoOpen(false);
  }, [item]);

  useEffect(() => {
    if (!trackInfoOpen || !item) return;
    void refreshTrackPlayCount({
      serverId: item.serverId,
      libraryId: item.libraryId,
      trackId: item.trackId,
      force: true,
    });
  }, [trackInfoOpen, item, refreshTrackPlayCount]);

  return (
    <PlayerFullScreenShell
      open={fullPlayerOpen}
      onClose={() => closeFullPlayer()}
    >
      <PlayerFullScreenAppBar
        onClose={() => closeFullPlayer()}
        item={item}
        actions={actions}
        onTrackInfo={() => setTrackInfoOpen(true)}
      />
      <PlayerFullScreenErrorAlerts actions={actions} />
      <PlayerFullScreenAddToPlaylistDialog actions={actions} />
      <PlayerFullScreenTrackInfoDialog
        open={trackInfoOpen}
        onClose={() => setTrackInfoOpen(false)}
        metaRows={metaRows}
      />
      <PlayerFullScreenBody
        item={item}
        state={state}
        onClose={() => closeFullPlayer()}
      />
    </PlayerFullScreenShell>
  );
}
