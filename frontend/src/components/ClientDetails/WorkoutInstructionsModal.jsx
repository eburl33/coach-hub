import { useState, useEffect } from "react";
import { apiPatch } from "../../utils/api";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";

export default function WorkoutInstructionsModal({
  open,
  onClose,
  workout,
  setWorkouts,
}) {
  const [description, setDescription] = useState("");
  const [instructions, setInstructions] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!workout) return;
    setDescription(workout.description || "");
    setInstructions(workout.instructions || "");
    setError("");
  }, [workout]);

  async function handleSave(e) {
    e.preventDefault();
    if (!workout) return;

    try {
      setError("");
      const payload = {
        description: description.trim(),
        instructions: instructions.trim(),
      };

      const updated = await apiPatch(
        `/api/workouts/${workout.workout_id}`,
        payload,
      );

      if (typeof setWorkouts === "function") {
        setWorkouts((prev) =>
          prev.map((w) => (w.workout_id === updated.workout_id ? updated : w)),
        );
      }
      onClose();
    } catch (err) {
      console.error(err);
      setError("Failed to save instructions.");
    }
  }

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth>
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <span style={{ flex: 1 }}>{description || "Workout"}</span>
          <IconButton onClick={onClose} aria-label="Close">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <form onSubmit={handleSave}>
          <DialogContent dividers>
            {error ? (
              <p className="muted" style={{ color: "crimson", marginTop: 0 }}>
                {error}
              </p>
            ) : null}

            <TextField
              label="Workout name"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              fullWidth
              size="small"
              sx={{ mb: 2 }}
            />

            <TextField
              label="Instructions"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              fullWidth
              multiline
              minRows={6}
            />
          </DialogContent>

          <DialogActions
            sx={{
              display: "flex",
              justifyContent: "space-between",
              px: 3,
              py: 2,
            }}
          >
            <Button onClick={onClose}>Close</Button>
            <Button type="submit" variant="contained">
              Save
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
