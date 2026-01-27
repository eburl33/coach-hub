export default function ClientProgressList({
  goals,
  newGoal,
  handleGoalUpdate,
  handleSubmit,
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
          <button type="submit" className="task-button">
            +
          </button>
        </form>
      </div>

      <div className="progressRows">
        {goals.length === 0 ? (
          <p className="muted">No goals yet.</p>
        ) : (
          <ul className="list">
            {goals.map((g) => (
              <li key={g.goal_id} className="listItem">
                {g.goal_type}
                {/* g.starting_value */}
                {/* g.goal_value */}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
