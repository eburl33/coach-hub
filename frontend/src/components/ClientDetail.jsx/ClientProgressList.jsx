export default function ClientProgressList({
  goals,
  newGoal,
  handleGoalUpdate,
  handleSubmit,
}) {
  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>Progress</h2>

        <form onSubmit={handleSubmit} className="formRow">
          <input
            type="text"
            placeholder="Add a Goal..."
            value={newGoal}
            onChange={handleGoalUpdate}
          />
          <button type="submit" className="task-button">
            Add Goal
          </button>
        </form>
      </div>

      <p className="muted">
        Progress tracker UI goes here (weight, squat, bench, mile, etc.)
      </p>

      <div className="progressRows">
        {goals.length === 0 ? (
          <p className="muted">No goals yet.</p>
        ) : (
          <ul className="list">
            {goals.map((g) => (
              <li key={g.goal_id} className="listItem">
                {g.goal_type}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
