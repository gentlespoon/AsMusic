import { useCallback, useState } from "react";
import Container from "@mui/material/Container";
import { libraryFlexFillSx } from "@ui/shared/LibraryVirtuosoFill";
import { useNavigate } from "react-router-dom";
import {
  usePlayerActions,
  usePlayerTransportState,
} from "@ui/contexts/PlayerContext";
import { PlayingQueueViewAppBar } from "./PlayingQueueViewAppBar";
import { PlayingQueueViewClearDialog } from "./PlayingQueueViewClearDialog";
import { PlayingQueueViewList } from "./PlayingQueueViewList";
import { PlayingQueueViewShell } from "./PlayingQueueViewShell";
import { PLAYING_QUEUE_PATH } from "./playingQueuePath";

export { PLAYING_QUEUE_PATH };

export type PlayingQueueViewProps = {
  /**
   * When true, renders only the queue body (toolbar + list + dialogs) so a parent can supply its own chrome.
   * When false (default), renders a full-page shell with AppBar and back navigation.
   */
  embedded?: boolean;
  /** Called when the user taps back in full-page mode. Defaults to `navigate(-1)`. */
  onBack?: () => void;
};

/**
 * Playback queue: toolbar actions, virtualized list, row menu, and clear confirmation.
 * Use as a **route** (`embedded={false}`) or embed inside another layout (`embedded`).
 */
export function PlayingQueueView({
  embedded = false,
  onBack,
}: PlayingQueueViewProps) {
  const navigate = useNavigate();
  const state = usePlayerTransportState();
  const {
    playQueueIndex,
    removeQueueIndex,
    duplicateQueueIndexToEnd,
    moveQueueIndexToPlayNext,
    clearQueueExceptCurrent,
    reshuffleQueuePreservingCurrent,
    toggleLoopQueue,
    toggleLoopOne,
  } = usePlayerActions();

  const [clearOpen, setClearOpen] = useState(false);

  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
      return;
    }
    navigate(-1);
  }, [navigate, onBack]);

  const handlePlayIndex = useCallback(
    (index: number) => void playQueueIndex(index),
    [playQueueIndex],
  );
  const handleRemoveIndex = useCallback(
    (index: number) => void removeQueueIndex(index),
    [removeQueueIndex],
  );
  const toolbar = {
    queueLength: state.queue.length,
    loopQueue: state.loopQueue,
    loopOne: state.loopOne,
    onShuffle: () => void reshuffleQueuePreservingCurrent(),
    onToggleLoopQueue: () => toggleLoopQueue(),
    onToggleLoopOne: () => toggleLoopOne(),
    onClearClick: () => setClearOpen(true),
  };

  return (
    <PlayingQueueViewShell embedded={embedded}>
      {embedded ? null : (
        <PlayingQueueViewAppBar onBack={handleBack} toolbar={toolbar} />
      )}
      <Container
        component="main"
        maxWidth={embedded ? false : "md"}
        disableGutters={embedded}
        sx={{
          ...libraryFlexFillSx,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          px: embedded ? 0 : { xs: 2, sm: 3 },
        }}
      >
        <PlayingQueueViewList
          state={state}
          onPlayIndex={handlePlayIndex}
          onPlayNextIndex={moveQueueIndexToPlayNext}
          onDuplicateIndex={duplicateQueueIndexToEnd}
          onRemoveIndex={handleRemoveIndex}
        />
      </Container>
      <PlayingQueueViewClearDialog
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        onConfirm={() => {
          clearQueueExceptCurrent();
          setClearOpen(false);
        }}
      />
    </PlayingQueueViewShell>
  );
}
