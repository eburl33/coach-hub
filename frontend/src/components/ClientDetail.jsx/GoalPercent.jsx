export default function GoalPercent({
    starting_value,
    current_value,
    goal_value})
    {
    const start = Number(starting_value);
    const current = Number(current_value);
    const goal = Number(goal_value);
    if (![start, current, goal].every(Number.isFinite))
        return 0;
    if (goal === start)
        return 100;

    const raw = (current - start) / (goal - start);
    const clamped = Math.min(1, Math.max(0, raw));
        return Math.round(clamped * 100);
    }
