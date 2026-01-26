import { useState } from "react";

function Calendar() {
  /* ---------------- State ---------------- */

  // Which day the user selected
  const [selectedDay, setSelectedDay] = useState(1);

  // Days that have at least one session (mock for now)
  // Later this comes from the backend
  const daysWithSessions = new Set([1, 3, 7, 12, 18]);

  // Days to display (28-day view)
  const days = Array.from({ length: 28 }, (_, i) => i + 1);

  /* ---------------- UI ---------------- */

  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>Schedule</h2>
        <div className="muted">
          Selected: <strong>Day {selectedDay}</strong>
        </div>
      </div>

      <div className="calendarGrid">
        {days.map((day) => {
          const isSelected = day === selectedDay;
          const hasSession = daysWithSessions.has(day);

          return (
            <div
              key={day}
              role="button"
              tabIndex={0}
              className={`calendarCell ${isSelected ? "selected" : ""}`}
              onClick={() => setSelectedDay(day)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setSelectedDay(day);
                }
              }}
            >
              Day {day}
              {hasSession && <span className="sessionDot" />}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Calendar;
