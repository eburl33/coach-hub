import GoalCreateModal from "../GoalCreateModal";


export default function ClientProgressList({
  goals,
  newGoal,
  handleGoalUpdate,
  handleSubmit,
  isGoalCreateModalOpen,
  setIsGoalCreateModalOpen,
  setGoals
}) {
  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>Client Goals</h2>

        <form onSubmit={handleSubmit} className="formRow">
          {/* <input
            type="text"
            placeholder="Add a Goal..."
            value={newGoal}
            onChange={handleGoalUpdate}
          /> */}
          <button type="button" className="iconBtn" onClick={() => setIsGoalCreateModalOpen(true)}>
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
            {goals.map((g) => (
              <li key={g.goal_id} className="listItem">
                {g.starting_value}
                {g.goal_type}
                {g.goal_value}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
