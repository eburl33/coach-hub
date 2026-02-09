import { useState } from "react";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import WorkoutInstructionsModal from "./WorkoutInstructionsModal";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";

import { apiDelete, apiPatch } from "../../utils/api";

export default function ClientWorkouts({
  workouts,
  setWorkouts,
  instructions,
  setInstructions,
  description,
  setDescription,
  addNewWorkout,
  isWorkoutInstructionsModalOpen,
  setIsWorkoutInstructionsModalOpen,
}) {
  const [selectedWorkout, setSelectedWorkout] = useState(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const openInstructions = (workout) => {
    setSelectedWorkout(workout);
    setIsWorkoutInstructionsModalOpen(true);
  };

  async function saveWorkoutEdit(workoutId) {
    if (!editWorkoutText) {
      handleDeleteWorkout(workoutId);
      setEditWorkoutId(null);
      setEditWorkoutText("");
      return;
    }
    const updated = await apiPatch(`/api/workouts/${workoutId}`, {
      description: editWorkoutText,
    });

    setWorkouts((workouts) =>
      workouts.map((w) => (w.workout_id === workoutId ? updated : w)),
    );
    setEditWorkoutId(null);
    setEditWorkoutText("");
  }

  const handleDeleteWorkout = async (workoutId) => {
    try {
      await apiDelete(`/api/workouts/${workoutId}`);
      setWorkouts((prev) => prev.filter((w) => w.workout_id !== workoutId));
    } catch (err) {
      console.error("Failed to delete workout", err);
      alert("Could not delete workout.");
    }
  };

  const requestDeleteWorkout = (workout, e) => {
    if (e) e.stopPropagation();
    setPendingDelete(workout);
    setIsDeleteOpen(true);
  };

  const cancelDelete = () => {
    setIsDeleteOpen(false);
    setPendingDelete(null);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    await handleDeleteWorkout(pendingDelete.workout_id);
    cancelDelete();
  };

  return (
    <section
      className="panel workoutsPanel"
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        boxShadow: "var(--shadow)",
        padding: "14px",
        paddingBottom: 8,
      }}
    >
      <div className="panelHeader workoutsHeader">
        <h2>Workouts</h2>
        <span className="hoverHint workoutsHoverHint">
          Double-click for details
        </span>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        {workouts.length === 0 ? (
          <p className="muted">No workouts yet.</p>
        ) : (
          <ul
            style={{
              margin: "0",
              padding: "0",
              listStyle: "none",
              display: "grid",
              gap: "8px",
              maxHeight: "300px",
              overflowY: "auto",
              minHeight: "0",
            }}
          >
            {workouts.map((w) => (
              <li
                key={w.workout_id}
                className="listItem workoutItem"
                onDoubleClick={() => openInstructions(w)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span className="todoText">
                    {w.description || "no workout"}
                  </span>
                </div>

                <IconButton
                  aria-label="Delete workout"
                  onClick={(e) => requestDeleteWorkout(w, e)}
                  size="small"
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form onSubmit={addNewWorkout} style={{ marginTop: "auto" }}>
        <Stack
          direction="row"
          spacing={1.25}
          alignItems="stretch"
          sx={{ mt: 1 }}
        >
          <TextField
            label="Add Workout"
            placeholder="Add Workout..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            size="small"
            fullWidth
          />

          <Button
            type="submit"
            variant="contained"
            sx={{
              bgcolor: "var(--accent)",
              "&:hover": { bgcolor: "var(--accent-hover)" },
              fontWeight: 700,
              whiteSpace: "nowrap",
              minWidth: 140,
            }}
          >
            Add Workout
          </Button>
        </Stack>
      </form>

      <WorkoutInstructionsModal
        open={isWorkoutInstructionsModalOpen}
        onClose={() => setIsWorkoutInstructionsModalOpen(false)}
        workout={selectedWorkout}
        setWorkouts={setWorkouts}
      />

      <Dialog open={isDeleteOpen} onClose={cancelDelete}>
        <DialogTitle>Delete workout?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will permanently delete{" "}
            <strong>{pendingDelete?.description || "this workout"}</strong>.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={cancelDelete} variant="outlined">
            Cancel
          </Button>
          <Button onClick={confirmDelete} variant="contained" color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </section>
  );
}
