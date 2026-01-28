import { useMemo, useState } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";

const localizer = momentLocalizer(moment);

export default function Scheduler() {
  const [date, setDate] = useState(new Date());

  return (
    <section>
      <div>
        <h1>Schedule</h1>
      </div>
      <div style={{ height: 520 }}>
        <Calendar
          localizer={localizer}
          events={[]}
          //   date={date}
          defaultView="day"
          //   onNavigate={(d) => setDate(d)}
          views={["day", "week", "month"]}
        />
      </div>
    </section>
  );
}
