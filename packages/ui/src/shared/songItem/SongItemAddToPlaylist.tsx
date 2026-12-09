import { Alert, Snackbar } from "@mui/material";
import { AddToPlaylistDialog } from "@ui/shared/AddToPlaylistDialog";
import type { useSongItemAddToPlaylist } from "./useSongItemAddToPlaylist";

export function SongItemAddToPlaylist({
  state,
}: {
  state: ReturnType<typeof useSongItemAddToPlaylist>;
}) {
  return (
    <>
      <AddToPlaylistDialog
        open={state.open}
        playlists={state.playlists}
        onClose={state.closeDialog}
        onPick={state.add}
      />
      <Snackbar
        open={state.error != null}
        autoHideDuration={6000}
        onClose={state.clearError}
      >
        <Alert severity="error" onClose={state.clearError}>
          {state.error}
        </Alert>
      </Snackbar>
    </>
  );
}
