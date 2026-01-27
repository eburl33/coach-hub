import { useState } from "react";
import GoalCreateModal from "./GoalCreateModal";
import GoalUpdateModal from "./GoalUpdateModal";
import GoalPercent from "./GoalPercent";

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
            +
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
                  className="listItem"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setSelectedGoal(g);
                    setIsGoalUpdateModalOpen(true);
                  }}
                >
                  <span>{g.starting_value}</span>
                  <span>{g.goal_type}</span>
                  <span>{percent}%</span>
                  <span>{g.goal_value}</span>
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
