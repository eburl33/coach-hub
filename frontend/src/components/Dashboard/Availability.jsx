import React, { useState, useRef, useMemo, useEffect } from "react";
import {
  fetchAvail,
  rangesToUnavailableGrid,
  replaceWeeklyAvailability,
} from "../../utils/availGrid";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function pad2(n) {
  return String(n).padStart(2, "0");
}

function timeLabel(hour24) {
  const suffix = hour24 >= 12 ? "p" : "a";
  const h12 = ((hour24 + 11) % 12) + 1;
  return `${h12}${suffix}`;
}

function buildEmptyGrid(days, slots) {
  return Array.from({ length: days }, () => Array(slots).fill(false));
}

export default function Availability({
  startHour = 7,
  endHour = 21,
  slotsPerHour = 1,
}) {
  const trainerId = 1;
  const totalSlots = (endHour - startHour) * slotsPerHour;
  const [unavailable, setUnavailable] = useState(() =>
    buildEmptyGrid(7, totalSlots),
  );

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const data = await fetchAvail(trainerId, { signal: controller.signal });
        const nextGrid = rangesToUnavailableGrid(
          data,
          startHour,
          endHour,
          slotsPerHour,
        );
        setUnavailable(nextGrid);
      } catch (error) {
        if (error?.name !== "AbortError") {
          console.error(error);
        }
      }
    }
    load();
    return () => controller.abort();
  }, [trainerId, startHour, endHour, slotsPerHour]);

  const isMouseDown = useRef(false);
  const dragValue = useRef(null);

  const columnLabels = useMemo(() => {
    return Array.from({ length: endHour - startHour }, (_, i) =>
      timeLabel(startHour + i),
    );
  }, [startHour, endHour]);

  const toggleCell = (dayIdx, slotIdx, nextValue = null) => {
    setUnavailable((prev) => {
      const copy = prev.map((row) => row.slice());
      copy[dayIdx][slotIdx] = nextValue ?? !copy[dayIdx][slotIdx];
      return copy;
    });
  };
  const onCellDown = (dayIdx, slotIdx) => {
    isMouseDown.current = true;

    const current = unavailable[dayIdx][slotIdx];
    const next = !current;
    dragValue.current = next;

    toggleCell(dayIdx, slotIdx, next);
  };

  const onCellEnter = (dayIdx, slotIdx) => {
    if (!isMouseDown.current) return;
    toggleCell(dayIdx, slotIdx, dragValue.current);
  };

  function toTimeString(totalMinutes) {
    const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
    const mm = String(totalMinutes % 60).padStart(2, "0");
    return `${hh}:${mm}:00`;
  }
  function gridToRanges(unavailable, startHour, endHour, slotsPerHour) {
    const slotMinutes = 60 / slotsPerHour;
    const ranges = [];
    for (let day = 0; day < 7; day++) {
      let runStart = null;

      for (let slot = 0; slot < totalSlots; slot++) {
        const isAvailable =
          slot < totalSlots ? unavailable[day][slot] === false : false;

        if (isAvailable && runStart === null) {
          runStart = slot;
        }

        const runEnds =
          (!isAvailable || slot === totalSlots) && runStart !== null;
        if (runEnds) {
          const startMinutes = startHour * 60 + runStart * slotMinutes;
          const endMinutes = startHour * 60 + slot * slotMinutes;

          ranges.push({
            day_of_week: day,
            start_time: toTimeString(startMinutes),
            end_time: toTimeString(endMinutes),
          });
          runStart = null;
        }
      }
    }
    return ranges;
  }

  const onMouseUp = async () => {
    isMouseDown.current = false;
    dragValue.current = null;
    try {
      const ranges = gridToRanges(
        unavailable,
        startHour,
        endHour,
        slotsPerHour,
      );
      await replaceWeeklyAvailability(trainerId, ranges);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      style={{ userSelect: "none" }}
    >
      <div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `40px repeat(${totalSlots}, 18px)`,
            gap: 3,
            alignItems: "center",
            minWidth: 70 + totalSlots * 22,
          }}
        >
          <div />
          {Array.from({ length: totalSlots }, (_, slotIdx) => {
            const isHourStart =
              slotsPerHour === 1 ? true : slotIdx % slotsPerHour === 0;

            const hourIndex = Math.floor(slotIdx / slotsPerHour);
            const showLabel = isHourStart;

            return (
              <div
                className="dashboardGrid"
                key={`label-${slotIdx}`}
                style={{
                  fontSize: 12,
                  color: "#64748b",
                  textAlign: "center",
                  height: 18,
                }}
              >
                {showLabel ? columnLabels[hourIndex] : ""}
              </div>
            );
          })}

          {DAYS.map((day, dayIdx) => (
            <React.Fragment key={`day-${dayIdx}`}>
              <div
                style={{
                  fontWeight: 600,
                  textAlign: "right",
                  paddingRight: 8,
                }}
              >
                {day}
              </div>

              {Array.from({ length: totalSlots }, (_, slotIdx) => {
                const isOff = unavailable[dayIdx][slotIdx];
                return (
                  <div
                    key={`${dayIdx}-${slotIdx}`}
                    onMouseDown={() => onCellDown(dayIdx, slotIdx)}
                    onMouseEnter={() => onCellEnter(dayIdx, slotIdx)}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 4,
                      border: "1px solid #cbd5e1",
                      background: isOff ? "#f97316" : "#f8fafc",
                      cursor: "pointer",
                    }}
                    title={`${day} ${startHour}:${pad2(0)} slot ${slotIdx}`}
                  />
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
