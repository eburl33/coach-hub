import { apiGet, apiPut } from "./api";

export async function fetchAvail(trainerId, { signal } = {}) {
    const qs = new URLSearchParams({ trainer_id: String(trainerId) })
    return apiGet(`/api/availabilities?${qs.toString()}`, { signal })
}

export async function replaceWeeklyAvailability(trainerId, ranges) {
    return apiPut(`/api/trainers/${trainerId}/availabilities`, { ranges });

}

function parseTimeToMinutes(t) {
    const [hh, mm] = t.split(":");
    return Number(hh) * 60 + Number(mm);
}

function minutesToSlotIndex(minutes, startHour, slotsPerHour) {
    const startMinutes = startHour * 60;
    const slotMinutes = 60 / slotsPerHour;
    return Math.round((minutes - startMinutes) / slotMinutes)
}

export function rangesToUnavailableGrid(availabilities, startHour, endHour, slotsPerHour) {
    const totalSlots = (endHour - startHour) * slotsPerHour;
    const grid = Array.from({ length: 7 }, () => Array(totalSlots).fill(true));
    for (const a of availabilities) {
        const day = a.day_of_week;
        const startM = parseTimeToMinutes(a.start_time)
        const endM = parseTimeToMinutes(a.end_time);

        let startIdx = minutesToSlotIndex(startM, startHour, slotsPerHour)
        let endIdx = minutesToSlotIndex(endM, startHour, slotsPerHour)

        startIdx = Math.max(0, Math.min(totalSlots, startIdx));
        endIdx = Math.max(0, Math.min(totalSlots, endIdx));

        for (let i = startIdx; i < endIdx; i++) {
            grid[day][i] = false;
        }
    }
    return grid
}
