import { useState } from "react";
import { apiPost, apiGet } from "../api";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import { useParams } from "react-router-dom";
import RemoveIcon from "@mui/icons-material/Remove";

export default function GoalUpdateModal({ open, onClose, goals, setGoals }) {
  const { id } = useParams();

  const [selectedGoal, setSelectedGoal] = useState("");

  const [beginningValues, setBeginningValues] = useState([]);
  const [upadateGoalType, setUpdateGoalType] = useState("");
  const [updateStartingValue, setUpdateStartingValue] = useState("");
  const [updateCurrentValue, setUpdateCurrentValue] = useState("");
  const [updateGoalValue, setUpdateGoalValue] = useState("");
  const [error, setError] = useState("");

  async function getGoals(e) {
    e.preventDefault();
    setError("");

    // const goal_type = newGoalType.trim();
    // const starting_value = startingValue.trim();
    // const current_value = currentValue.trim();
    // const goal_value = goalValue.trim();
    // if (!goal_type) return;
    // if (!starting_value) return;
    // if (!current_value) return;
    // if (!goal_value) return;

    try {
      const goalInfo = await apiGet(`/api/goals/${client_id}`, {
        goal_type,
        starting_value,
        current_value,
        goal_value,
        client_id: id,
      });
      setBeginningValues(goalInfo);
    } catch (err) {
      console.error(err);
      setError("Falied to update goal.");
    }
  }

  // try {
  //     const created = await apiPost("/api/goals", {goal_type, starting_value, current_value, goal_value, client_id: id});
  //     setGoals((prev) => [created, ...prev]);
  //     setNewGoalType("");
  //     setStartingValue("");
  //     setCurrentValue("");
  //     setGoalValue("");
  // } catch (err) {
  //     console.error(err);
  //     //     setError("Falied to add goal.")
  //     }
  // }

  // async function removeGoal(goalId) {
  //   setError("");
  //   try {
  //     await apiDelete(`/api/goals/${goalId}`);
  //     setClients((prev) => prev.filter((g) => g.goal_id !== goalId));
  //   } catch (err) {
  //     console.error(err);
  //     setError("Failed to remove goal.");
  //   }
  // }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <span style={{ flex: 1 }}>Update Goals</span>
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

        <form onSubmit={getGoals}>
          <TextField
            label="Goal Type"
            value={beginningValues.goal_type}
            onChange={(e) => setUpdateGoalType(e.target.value)}
            size="small"
            fullWidth
          />

          <TextField
            label="Starting Value"
            value={beginningValues.starting_value}
            onChange={(e) => setUpdateStartingValue(e.target.value)}
            size="small"
            fullWidth
          />

          <TextField
            label="Current Value"
            value={beginningValues.current_value}
            onChange={(e) => setUpdateCurrentValue(e.target.value)}
            size="small"
            fullWidth
          />

          <TextField
            label="Goal Value"
            value={beginningValues.goal_value}
            onChange={(e) => setUpdateGoalValue(e.target.value)}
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
        </form>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
