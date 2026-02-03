import { useState } from "react";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import Tooltip from "@mui/material/Tooltip";

import { apiDelete, apiPatch } from "../../api";

export default function ClientWorkouts({
  workouts,
  setWorkouts,
  description,
  setDescription,
  addNewWorkout,
}) {
  const [editWorkoutId, setEditWorkoutId] = useState(null);
  const [editWorkoutText, setEditWorkoutText] = useState("");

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

      // remove from UI
      setWorkouts((prev) => prev.filter((w) => w.workout_id !== workoutId));
    } catch (err) {
      console.error("Failed to delete workout", err);
      alert("Could not delete workout.");
    }
  };

  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>Workouts</h2>
      </div>

      {workouts.length === 0 ? (
        <p className="muted">No workouts yet.</p>
      ) : (
        <ul className="list">
          {workouts.map((w) => (
            <li
              key={w.workout_id}
              className="listItem"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              {editWorkoutId === w.workout_id ? (
                <TextField
                  size="small"
                  value={editWorkoutText}
                  autoFocus
                  onChange={(e) => setEditWorkoutText(e.target.value)}
                  onBlur={() => saveWorkoutEdit(w.workout_id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveWorkoutEdit(w.workout_id);
                  }}
                  sx={{ flex: 1 }}
                />
              ) : (
                <Tooltip
                  title={w.description || "(no description)"}
                  placement="top"
                  arrow
                >
                  <span
                    className="todoText"
                    onDoubleClick={() => {
                      setEditWorkoutId(w.workout_id);
                      setEditWorkoutText(w.description ?? "");
                    }}
                  >
                    {w.description || "no workout"}
                  </span>
                </Tooltip>
              )}

              <IconButton
                aria-label="Delete workout"
                onClick={() => handleDeleteWorkout(w.workout_id)}
                size="small"
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={addNewWorkout}>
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
    </section>
  );
}
