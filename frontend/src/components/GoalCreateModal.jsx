import { useState } from "react";
import { apiPost } from "../api"

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import CloseIcon from "@mui/icons-material/Close";
// import RemoveIcon from "@mui/icons-material/Remove";

export default function GoalCreateModal({
  open,
  onClose,
  goals,
  setGoals,
}) {
  const [newGoalType, setNewGoalType] = useState("");
  const [startingValue, setStartingValue] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [goalValue, setGoalValue] = useState("");
  const [error, setError] = useState("");

  async function addGoal(e) {
    e.preventDefault();
    setError("");

    const goal = newGoalType.trim();
    const starting_value = startingValue.trim();
    const current_value = currentValue.trim();
    const goal_value = goalValue.trim();
    if (!goal) return;
    if (!starting_value) return;
    if (!current_value) return;
    if (!goal_value) return;

    try {
        const created = await apiPost("/api/goals", {goal, starting_value, current_value, goal_value});
        setGoals((prev) => [created, ...prev]);
        setNewGoalType("");
        setStartingValue("");
        setCurrentValue("");
        setGoalValue("");
    } catch (err) {
        console.error(err);
        setError("Falied to add goal.")
    }
}

return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <span style={{ flex: 1 }}>Goals</span>
        <IconButton onClick={onClose} aria-label="Close">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {error && (
          <p className="muted" style={{ marginTop: 0 }}>
            {error}
          </p>
        )}

        <form onSubmit={addGoal}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
            <TextField
              label="Goal Type"
              placeholder="Add goal..."
              value={newGoalType}
              onChange={(e) => setNewGoalType(e.target.value)}
              size="small"
              fullWidth
            />

            <TextField
              label="Starting Value"
              placeholder="Add starting value..."
              value={startingValue}
              onChange={(e) => setStartingValue(e.target.value)}
              size="small"
              fullWidth
            />

            <TextField
              label="Current Value"
              placeholder="Add current value..."
              value={currentValue}
              onChange={(e) => setCurrentValue(e.target.value)}
              size="small"
              fullWidth
            />

            <TextField
              label="Goal Value"
              placeholder="Add Goal value..."
              value={goalValue}
              onChange={(e) => setGoalValue(e.target.value)}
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
              Add Goal
            </Button>
          </Stack>
        </form>

        <ul className="list" style={{ marginTop: 16 }}>
          {goals.map((g) => (
            <li key={g.goal_id} className="listItem">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
              </div>
            </li>
          ))}
        </ul>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
