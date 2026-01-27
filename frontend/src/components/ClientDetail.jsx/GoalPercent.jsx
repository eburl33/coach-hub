export default function goalPercent(starting_value, current_value, goal_value) {
    const starting = Number(starting_value);
    const current = Number(current_value);
    const goal = Number(goal_value);
    if (!Number.isFinite(starting) || !Number.isFinite(current) || !Number.isFinite(goal))
        return 0;
    if (goal === starting)
        return 100;

    const raw = (current - starting) / (goal - starting);
    const clamped = Math.min(1, Math.max(0, raw));
        return Math.round(clamped * 100);
    }
