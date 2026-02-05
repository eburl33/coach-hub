const BASE = "https://api.api-ninjas.com/v1/exercises";

export async function fetchExercises({
  muscle,
  difficulty,
  equipment,
  type,
  limit = 6,
} = {}) {
  const key = import.meta.env.VITE_NINJAS_API_KEY;
  if (!key) throw new Error("Missing VITE_NINJAS_API_KEY in frontend .env");

  const params = new URLSearchParams();
  if (muscle) params.set("muscle", muscle);
  if (difficulty) params.set("difficulty", difficulty);
  if (equipment) params.set("equipment", equipment);
  if (type) params.set("type", type);

  const res = await fetch(`${BASE}?${params.toString()}`, {
    headers: { "X-Api-Key": key, Accept: "application/json" },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API Ninjas error ${res.status}: ${text}`);
  }

  const data = await res.json();
  return Array.isArray(data) ? data.slice(0, limit) : [];
}
