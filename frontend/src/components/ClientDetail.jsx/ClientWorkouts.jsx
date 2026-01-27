import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";

export default function ClientWorkouts({
  workouts,
  description,
  setDescription,
  addNewWorkout,
}) {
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
            <li key={w.workout_id} className="listItem">
              {w.description}
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={addNewWorkout}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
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
              "&:hover": { bgcolor: "var(--accent)" },
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            Add Workout
          </Button>
        </Stack>
      </form>
    </section>
  );
}
