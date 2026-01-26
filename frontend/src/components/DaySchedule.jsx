import { useMemo, useState } from "react";

function formatTime(time24) {
  const [hourStr, minute] = time24.split(":");
  let hour = Number(hourStr);
  const ampm = hour >= 12 ? "PM" : "AM";

  hour = hour % 12;
  if (hour === 0) hour = 12;

  return `${hour}:${minute} ${ampm}`;
}

export default function DaySchedule() {
  const [selectedDay, setSelectedDay] = useState(1);

  // MVP mock sessions (replace with backend later)
  // day -> sessions
  const sessionsByDay = useMemo(
    () => ({
      1: [
        { time: "09:00", title: "Dannielle — Strength" },
        { time: "14:00", title: "Eric — Cardio" },
      ],
      3: [{ time: "11:00", title: "Nate — Mobility" }],
      7: [{ time: "16:00", title: "Dannielle — Check-in" }],
    }),
    [],
  );

  const sessionsToday = sessionsByDay[selectedDay] ?? [];

  // Basic time slots for a daily view
  const timeSlots = [
    "08:00",
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00",
  ];

  const goPrev = () => setSelectedDay((d) => Math.max(1, d - 1));
  const goNext = () => setSelectedDay((d) => Math.min(28, d + 1));

  return (
    <section className="panel">
      <div className="panelHeader">
        <div>
          <h2>Daily Schedule</h2>
          <div className="muted">Day {selectedDay}</div>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button className="iconBtn" type="button" onClick={goPrev}>
            ‹
          </button>
          <button className="iconBtn" type="button" onClick={goNext}>
            ›
          </button>
        </div>
      </div>

      <ul className="taskList">
        {timeSlots.map((t) => {
          const session = sessionsToday.find((s) => s.time === t);

          return (
            <li key={t} className={`taskRow ${session ? "scheduled" : ""}`}>
              <div className="taskText">
                <strong>{formatTime(t)}</strong>

                {session ? (
                  <span className="slotTitle" title={session.title}>
                    {session.title}
                  </span>
                ) : (
                  <span className="muted slotTitle">Available</span>
                )}
              </div>

              {session ? (
                <span className="muted">Scheduled</span>
              ) : (
                <button className="primary" type="button">
                  Add
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
