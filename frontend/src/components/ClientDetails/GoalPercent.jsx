export default function GoalPercent(goal) {
  const start = Number(goal?.starting_value);
  const current = Number(goal?.current_value);
  const target = Number(goal?.goal_value);

  if (![start, current, target].every(Number.isFinite)) return 0;
  if (target === start) return 100;

  const raw = (current - start) / (target - start);
  const clamped = Math.min(1, Math.max(0, raw));
  return Math.round(clamped * 100);
}
