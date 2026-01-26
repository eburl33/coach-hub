export default function ClientWorkouts({ workouts }) {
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

      <button type="button" className="btn">
        Add a workout
      </button>
    </section>
  );
}
