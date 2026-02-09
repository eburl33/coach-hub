import { useState, useEffect } from "react";
import { apiPatch, apiDelete } from "../../utils/api";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import RemoveIcon from "@mui/icons-material/Remove";
import Stack from "@mui/material/Stack";

export default function GoalUpdateModal({ open, onClose, goal, setGoals }) {
  const [goalType, setGoalType] = useState("");
  const [startingValue, setStartingValue] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [goalValue, setGoalValue] = useState("");
  const [error, setError] = useState("");

  // delete-confirm modal state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  useEffect(() => {
    if (!goal) return;
    setGoalType(goal.goal_type);
    setStartingValue(goal.starting_value);
    setCurrentValue(goal.current_value);
    setGoalValue(goal.goal_value);
    setError("");
  }, [goal]);

  async function handleSave(e) {
    e.preventDefault();
    if (!goal) return;

    const updates = {
      goal_type: goalType.trim(),
      starting_value: Number(startingValue),
      current_value: Number(currentValue),
      goal_value: Number(goalValue),
    };

    try {
      const updatedGoal = await apiPatch(`/api/goals/${goal.goal_id}`, updates);

      setGoals((prev) =>
        prev.map((g) => (g.goal_id === goal.goal_id ? updatedGoal : g)),
      );

      onClose();
    } catch (err) {
      console.error(err);
      setError("Failed to update goal.");
    }
  }

  // actual delete happens here
  const handleConfirmDelete = async () => {
    if (!goal) return;

    try {
      await apiDelete(`/api/goals/${goal.goal_id}`);

      setGoals((prev) => prev.filter((g) => g.goal_id !== goal.goal_id));

      setIsDeleteOpen(false);
      onClose();
    } catch (err) {
      console.error("Failed to delete goal", err);
      alert("Failed to delete goal");
    }
  };

  return (
    <>
      {/* UPDATE MODAL*/}
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <span style={{ flex: 1 }}>Update Goal</span>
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

          <form onSubmit={handleSave}>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                label="Goal Type"
                value={goalType}
                onChange={(e) => setGoalType(e.target.value)}
                size="small"
                fullWidth
              />

              <TextField
                label="Starting Value"
                type="number"
                value={startingValue}
                onChange={(e) => setStartingValue(e.target.value)}
                size="small"
                fullWidth
              />

              <TextField
                label="Current Value"
                type="number"
                value={currentValue}
                onChange={(e) => setCurrentValue(e.target.value)}
                size="small"
                fullWidth
              />

              <TextField
                label="Goal Value"
                type="number"
                value={goalValue}
                onChange={(e) => setGoalValue(e.target.value)}
                size="small"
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
                }}
              >
                Update Goal
              </Button>
            </Stack>
          </form>
        </DialogContent>

        <DialogActions
          sx={{
            display: "flex",
            justifyContent: "space-between",
            px: 3,
            pb: 2,
          }}
        >
          {/* LEFT: Delete */}
          <Button
            startIcon={<RemoveIcon />}
            color="error"
            sx={{ fontWeight: 700 }}
            onClick={() => setIsDeleteOpen(true)}
          >
            Delete Goal
          </Button>

          {/* RIGHT: Close */}
          <Button onClick={onClose}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* DELETE CONFIRM MODAL */}
      <Dialog
        open={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Delete Goal?</DialogTitle>

        <DialogContent>
          <p className="muted" style={{ margin: 0 }}>
            This action cannot be undone. This goal will be permanently removed.
          </p>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setIsDeleteOpen(false)}>Cancel</Button>

          <Button
            color="error"
            variant="contained"
            onClick={handleConfirmDelete}
            sx={{ fontWeight: 700 }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
