import { useState } from "react";
import { apiPost } from "../../utils/api";
import { useParams } from "react-router-dom";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import CloseIcon from "@mui/icons-material/Close";

export default function GoalCreateModal({ open, onClose, goals, setGoals }) {
  const { id } = useParams();

  const [newGoalType, setNewGoalType] = useState("");
  const [startingValue, setStartingValue] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [goalValue, setGoalValue] = useState("");
  const [error, setError] = useState("");

  async function addGoal(e) {
    e.preventDefault();
    setError("");

    const goal_type = newGoalType.trim();
    const starting_value = startingValue.trim();
    const current_value = currentValue.trim();
    const goal_value = goalValue.trim();

    if (!goal_type || !starting_value || !current_value || !goal_value) return;

    try {
      const created = await apiPost("/api/goals", {
        goal_type,
        starting_value,
        current_value,
        goal_value,
        client_id: id,
      });

      setGoals((prev) => [created, ...prev]);
      setNewGoalType("");
      setStartingValue("");
      setCurrentValue("");
      setGoalValue("");
      onClose();
    } catch (err) {
      console.error(err);
      setError("Failed to add goal.");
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

      <DialogContent dividers sx={{ pt: 2 }}>
        {error && (
          <p className="muted" style={{ marginTop: 0 }}>
            {error}
          </p>
        )}

        <form onSubmit={addGoal}>
          <Stack spacing={2}>
            <TextField
              label="Goal Type"
              value={newGoalType}
              onChange={(e) => setNewGoalType(e.target.value)}
              size="small"
              margin="dense"
              fullWidth
            />

            <TextField
              label="Starting Value"
              type="number"
              value={startingValue}
              onChange={(e) => setStartingValue(e.target.value)}
              size="small"
              margin="dense"
              fullWidth
            />

            <TextField
              label="Current Value"
              type="number"
              value={currentValue}
              onChange={(e) => setCurrentValue(e.target.value)}
              size="small"
              margin="dense"
              fullWidth
            />

            <TextField
              label="Goal Value"
              type="number"
              value={goalValue}
              onChange={(e) => setGoalValue(e.target.value)}
              size="small"
              margin="dense"
              fullWidth
            />

            <Button
              type="submit"
              variant="contained"
              sx={{
                alignSelf: "flex-start",
                bgcolor: "var(--accent)",
                "&:hover": { bgcolor: "var(--accent-hover)" },
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              Add Goal
            </Button>
          </Stack>
        </form>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
