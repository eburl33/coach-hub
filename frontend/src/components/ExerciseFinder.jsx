import { useState } from "react";
import { fetchExercises } from "../exercises";

export const TYPE_OPTIONS = [
  "cardio",
  "olympic_weightlifting",
  "plyometrics",
  "powerlifting",
  "strength",
  "stretching",
  "strongman",
];

const MUSCLE_OPTIONS = [
  "abdominals",
  "abductors",
  "adductors",
  "biceps",
  "calves",
  "chest",
  "forearms",
  "glutes",
  "hamstrings",
  "lats",
  "lower_back",
  "middle_back",
  "neck",
  "quadriceps",
  "traps",
  "triceps",
];

const DIFFICULTY_OPTIONS = ["beginner", "intermediate", "expert"];

/* Optional: curated equipment list (API supports partial matches, so text is still great) */
const EQUIPMENT_OPTIONS = [
  "dumbbell",
  "barbell",
  "kettlebell",
  "machine",
  "cable",
  "band",
  "bodyweight",
  "bench",
  "flat bench",
  "pull-up bar",
  "medicine ball",
  "stability ball",
];

export default function ExerciseFinder({ id, refreshWorkouts}) {
  const [muscle, setMuscle] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [equipment, setEquipment] = useState("");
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
        muscle: muscle || undefined,
        difficulty: difficulty || undefined,
        equipment: equipment?.trim() ? equipment.trim() : undefined,
        type: type || undefined,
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

  async function handleAddWorkout(exercise) {
  try {
    setErr("");

    const res = await fetch(`/api/clients/${id}/workouts/from-exercise`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(exercise),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(text || `Failed to add workout (${res.status})`);
    }
    await refreshWorkouts();
  } catch (e) {
    setErr(e.message || "Failed to add workout");
  }
}

  return (
    <div>
      <div className="panelHeaderRow">
        <h2>Quick Workout Builder</h2>
        <span className="muted">
          Exercises by muscle • equipment • difficulty
        </span>
      </div>

      <form className="ccExerciseForm" onSubmit={onSubmit}>
        <label className="ccField">
          <span className="muted">Muscle</span>
          <select value={muscle} onChange={(e) => setMuscle(e.target.value)}
          placeholder="chest"
          >
            <option value="">Any</option>
            {MUSCLE_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label className="ccField">
          <span className="muted">Difficulty</span>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            placeholder="beginner"
          >
            <option value="">Any</option>
            {DIFFICULTY_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>

        <label className="ccField">
          <span className="muted">Equipment</span>

          {/* Option A (recommended): keep text input for partial matches */}
          <input
            value={equipment}
            onChange={(e) => setEquipment(e.target.value)}
            placeholder="dumbbell, flat bench…"
          />

          {/* Option B: switch to dropdown (uncomment to use)
          <select value={equipment} onChange={(e) => setEquipment(e.target.value)}>
            <option value="">Any</option>
            {EQUIPMENT_OPTIONS.map((eq) => (
              <option key={eq} value={eq}>
                {eq}
              </option>
            ))}
          </select>
          */}
        </label>

        <label className="ccField">
          <span className="muted">Type</span>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Any</option>
            {TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>

        <button className="btnPrimary" type="submit" disabled={loading}>
          {loading ? "Searching..." : "Get Exercises"}
        </button>
      </form>

      {err ? (
        <div className="ccPlaceholder muted" style={{ color: "crimson" }}>
          {err}
        </div>
      ) : null}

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
              <button type="button" onClick={() => handleAddWorkout(x)}>
                Add workout
                </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
