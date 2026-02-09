
export async function fetchExercises({
  muscle,
  difficulty,
  equipment,
  type,
  limit = 6,
} = {}) {
  const params = new URLSearchParams();
  if (muscle) params.set("muscle", muscle);
  if (difficulty) params.set("difficulty", difficulty);
  if (equipment) params.set("equipment", equipment);
  if (type) params.set("type", type);
  params.set("limit", String(limit));

  const res = await fetch(`/api/external/exercises?${params.toString()}`);

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Backend proxy error ${res.status}: ${text}`);
  }

  return await res.json();
}
