import { useCallback, useEffect, useMemo, useState } from "react";
import {
  libraryCacheScope,
  offlineMediaKeyId,
  subscribeOfflineMediaReady,
  type LibraryCacheScope,
} from "@asmusic/core";
import { useOfflineDownload } from "@ui/contexts/OfflineDownloadContext";
import { useServerAndLibrary } from "@ui/contexts/ServerAndLibraryContext";
import { useHost } from "@ui/host/HostContext";
import {
  offlineMediaVariantForCurrentStream,
  useServerTranscodeEnabled,
} from "@ui/preferences/serverTranscodePreference";

export type SongItemOfflineScope = {
  serverId: string;
  libraryId: string;
};

export function useSongItemOfflineActions(
  opts: (SongItemOfflineScope & { trackId: string; trackTitle?: string }) | null,
): {
  onDownload?: () => void;
  onRemoveDownload?: () => void;
  isDownloaded: boolean;
  showDownloadIndicator: boolean;
} {
  const host = useHost();
  const { servers, getStreamUrl } = useServerAndLibrary();
  const { enqueueTrackDownload } = useOfflineDownload();
  const serverTranscodeEnabled = useServerTranscodeEnabled();
  const streamVariant = offlineMediaVariantForCurrentStream();
  const [isReady, setIsReady] = useState(false);
  const [isWriting, setIsWriting] = useState(false);

  const offlineEnabled = host.offlineMedia.backend !== "noop";

  // `opts` is usually a fresh object per render; depend on its primitives only.
  const serverId = opts?.serverId;
  const libraryId = opts?.libraryId;
  const trackId = opts?.trackId;
  const trackTitle = opts?.trackTitle;
  const hasOpts = opts != null;
  const scope = useMemo((): LibraryCacheScope | null => {
    if (!serverId || libraryId == null) return null;
    const server = servers.find((s) => s.id === serverId);
    if (!server) return null;
    return libraryCacheScope(server.serverUrl, server.username, libraryId);
  }, [serverId, libraryId, servers]);

  const cacheKey =
    scope && trackId != null
      ? offlineMediaKeyId({
          scope,
          trackId,
          variant: streamVariant,
        })
      : null;

  useEffect(() => {
    if (!scope || trackId == null || !offlineEnabled) {
      setIsReady(false);
      setIsWriting(false);
      return;
    }

    let cancelled = false;

    const check = async () => {
      const st = await host.offlineMedia.getStatus({
        scope,
        trackId,
        variant: streamVariant,
      });
      if (cancelled) return;
      setIsReady(st.status === "ready");
      setIsWriting(st.status === "writing");
    };

    void check();

    if (!cacheKey) return () => {
      cancelled = true;
    };

    const unsub = subscribeOfflineMediaReady((key) => {
      if (key === cacheKey) void check();
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, [
    cacheKey,
    host.offlineMedia,
    offlineEnabled,
    trackId,
    scope,
    streamVariant,
    serverTranscodeEnabled,
  ]);

  const onDownload = useCallback(() => {
    if (!serverId || libraryId == null || trackId == null) return;
    enqueueTrackDownload({
      serverId,
      libraryId,
      trackTitle: trackTitle?.trim() || trackId,
      trackId,
    });
  }, [enqueueTrackDownload, serverId, libraryId, trackId, trackTitle]);

  const onRemoveDownload = useCallback(() => {
    if (!scope || trackId == null) return;
    void host.offlineMedia.delete({
      scope,
      trackId,
      variant: offlineMediaVariantForCurrentStream(),
    });
  }, [host.offlineMedia, trackId, scope]);

  if (!hasOpts || !scope || trackId == null || !offlineEnabled) {
    return {
      isDownloaded: false,
      showDownloadIndicator: false,
    };
  }

  const canDownload =
    !isReady && !isWriting && Boolean(getStreamUrl(serverId!, trackId));

  return {
    onDownload: canDownload ? onDownload : undefined,
    onRemoveDownload: isReady ? onRemoveDownload : undefined,
    isDownloaded: isReady,
    showDownloadIndicator: true,
  };
}
