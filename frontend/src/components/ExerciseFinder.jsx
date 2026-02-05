import { useState } from "react";
import { fetchExercises } from "../exercises";

export default function ExerciseFinder() {
  const [muscle, setMuscle] = useState("chest");
  const [difficulty, setDifficulty] = useState("beginner");
  const [equipment, setEquipment] = useState("dumbbell");
  const [type, setType] = useState("");

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setErr("");
    try {
      const data = await fetchExercises({
        muscle,
        difficulty,
        equipment,
        type,
        limit: 6,
      });
      setResults(data);
    } catch (ex) {
      setErr(ex?.message || "Failed to load exercises");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {/* Match Command Center panel header */}
      <div className="panelHeaderRow">
        <h2>Quick Workout Builder</h2>
        <span className="muted">
          Exercises by muscle • equipment • difficulty
        </span>
      </div>

      {/* Form styled to blend in */}
      <form className="ccExerciseForm" onSubmit={onSubmit}>
        <label className="ccField">
          <span className="muted">Muscle</span>
          <input value={muscle} onChange={(e) => setMuscle(e.target.value)} />
        </label>

        <label className="ccField">
          <span className="muted">Difficulty</span>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="">Any</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="expert">Expert</option>
          </select>
        </label>

        <label className="ccField">
          <span className="muted">Equipment</span>
          <input
            value={equipment}
            onChange={(e) => setEquipment(e.target.value)}
          />
        </label>

        <label className="ccField">
          <span className="muted">Type</span>
          <input
            placeholder="strength, cardio…"
            value={type}
            onChange={(e) => setType(e.target.value)}
          />
        </label>

        {/* Match your page buttons */}
        <button className="btnPrimary" type="submit" disabled={loading}>
          {loading ? "Searching..." : "Get Exercises"}
        </button>
      </form>

      {err ? (
        <div className="ccPlaceholder muted" style={{ color: "crimson" }}>
          {err}
        </div>
      ) : null}

      {/* Results using your Command Center list style */}
      {results.length === 0 && !loading ? (
        <div className="ccPlaceholder muted" style={{ marginTop: 10 }}>
          Try: chest + dumbbell + beginner
        </div>
      ) : (
        <ul className="ccList" style={{ marginTop: 10 }}>
          {results.map((x, i) => (
            <li key={`${x.name}-${i}`} className="ccListItem">
              <div className="ccListMain">
                <div className="ccListTop">
                  <strong>{x.name}</strong>
                  <span className="muted">
                    • {x.muscle} • {x.difficulty} •{" "}
                    {x.equipment || "no equipment"}
                  </span>
                </div>
                {x.instructions ? (
                  <div className="muted" style={{ marginTop: 6 }}>
                    {x.instructions}
                  </div>
                ) : null}
              </div>
              <span className="ccPill">Suggestion</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
