import { useState, useRef,useMemo } from "react";


const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function pad2(n) {
  return String(n).padStart(2, "0");
}

function timeLabel(hour24) {
  const suffix = hour24 >= 12 ? "p" : "a"
  const h12 = ((hour24 + 11) % 12) + 1
  return `${h12}${suffix}`;
}

function buildEmptyGrid(days, slots) {
  return Array.from({ length: days}, () => Array(slots).fill(false));
}

export default function Availability({
  startHour = 7,
  endHour = 21,
  slotsPerHour = 2
}) {
  const totalSlots = (endHour - startHour) * slotsPerHour
  const [unavailable, setUnavailable] = useState(() =>
  buildEmptyGrid(7, totalSlots)
);

const isMouseDown = useRef(false);
const dragValue = useRef(null);

const columnLabels = useMemo(() => {
  return Array.from({ length: endHour - startHour}, (_, i) => timeLabel(startHour + i))
}, [startHour, endHour]);

const toggleCell = (dayIdx )
  return (
    <aside>
      {/* Availability Placeholder */}
      <div className="panel">
        <div className="panelHeader">
          <h2>Availability</h2>
        </div>
        <p className="muted">Availability settings coming soon</p>
      </div>
    </aside>
  );
}
