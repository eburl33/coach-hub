import { useState } from "react";
import GoalCreateModal from "./GoalCreateModal";
import GoalUpdateModal from "./GoalUpdateModal";
import GoalPercent from "./GoalPercent";

import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";

export default function ClientProgressList({
  goals,
  handleSubmit,
  isGoalCreateModalOpen,
  setIsGoalCreateModalOpen,
  isGoalUpdateModalOpen,
  setIsGoalUpdateModalOpen,
  setGoals,
}) {
  const [selectedGoal, setSelectedGoal] = useState(null);
  const openUpdate = (g) => {
    setSelectedGoal(g);
    setIsGoalUpdateModalOpen(true);
  };

  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>Client Goals</h2>

        <form onSubmit={handleSubmit} className="formRow">
          <button
            type="button"
            className="iconBtn"
            onClick={(e) => {
              e.currentTarget.blur();
              setIsGoalCreateModalOpen(true);
            }}
          >
            <IconButton
              className="iconAction"
              size="small"
              aria-label="Add client"
              onClick={() => setIsClientModalOpen(true)}
            >
              <AddIcon fontSize="small" />
            </IconButton>
          </button>
          <GoalCreateModal
            open={isGoalCreateModalOpen}
            onClose={() => setIsGoalCreateModalOpen(false)}
            goals={goals}
            setGoals={setGoals}
          />
        </form>
      </div>

      <div className="progressRows">
        {goals.length === 0 ? (
          <p className="muted">No goals yet.</p>
        ) : (
          <ul className="list">
            {goals.map((g) => {
              const percent = GoalPercent(g);
              return (
                <li
                  key={g.goal_id}
                  className="goalRow"
                  onClick={() => openUpdate(g)}
                >
                  {/* header row */}
                  <div className="goalRowTop">
                    <div className="goalTitle">{g.goal_type}</div>

                    {/* optional edit button (still opens modal, but doesn’t require clicking the whole row we can change if we prefer ...) */}
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        openUpdate(g);
                      }}
                      aria-label="Update goal"
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </div>

                  {/* progress */}
                  <Stack spacing={0.75}>
                    <LinearProgress
                      variant="determinate"
                      value={percent}
                      sx={{
                        height: 10,
                        borderRadius: 999,
                        backgroundColor: "rgba(16, 24, 40, 0.08)",
                        "& .MuiLinearProgress-bar": {
                          backgroundColor: "var(--accent)",
                          borderRadius: 999,
                        },
                      }}
                    />

                    {/* numbers */}
                    <div className="goalMeta">
                      <span className="goalMetaItem">
                        <strong>{g.starting_value}</strong>
                        <span className="muted">Start</span>
                      </span>

                      <span className="goalMetaCenter">
                        <strong>{percent}%</strong>
                        <span className="muted">Progress</span>
                      </span>

                      <span className="goalMetaItem">
                        <strong>{g.goal_value}</strong>
                        <span className="muted">Goal</span>
                      </span>
                    </div>

                    {/* current value */}
                    <div className="goalCurrent">
                      Current: <strong>{g.current_value}</strong>
                    </div>
                  </Stack>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <GoalUpdateModal
        open={isGoalUpdateModalOpen}
        onClose={() => setIsGoalUpdateModalOpen(false)}
        goal={selectedGoal}
        setGoals={setGoals}
      />
    </section>
  );
}
