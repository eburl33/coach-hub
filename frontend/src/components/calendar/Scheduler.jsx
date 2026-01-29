import { useState, useEffect } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { apiGet } from "../../api";
import SchedulerUpdateModal from "./SchedulerUpdateModal";
const localizer = momentLocalizer(moment);

const minTime = new Date();
minTime.setHours(7, 0, 0, 0);
const maxTime = new Date();
maxTime.setHours(21, 0, 0, 0)

const CLIENT_COLORS = [
  "#2563EB", // blue
  "#1D4ED8", // deep blue
  "#15803D", // deep green
  "#A16207", // amber-brown
  "#EA580C", // orange
  "#F97316", // brand-orange vibe
  "#C2410C", // burnt orange
  "#DC2626", // red
  "#B91C1C", // deep red
  "#DB2777", // pink
  "#A21CAF", // magenta
  "#7C3AED", // purple
  "#6D28D9", // deep purple
  "#4B5563", // slate
  "#334155", // deep slate
  ]

function colorForClient(clientId) {
  return CLIENT_COLORS[clientId % CLIENT_COLORS.length];
}

export default function Scheduler() {
  const [appointments, setAppointments] = useState([]);
  const [view, setView] = useState("day");
  const [date, setDate] = useState(new Date())
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isSchedulerUpdateModalOpen, setIsSchedulerUpdateModalOpen] =
    useState(false);

  const openUpdate = (a) => {
    setSelectedAppointment(a);
    setIsSchedulerUpdateModalOpen(true);
  };

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const data = await apiGet("/api/appointments");
        setAppointments(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchAppointments();
  }, []);

  const events = appointments.map((a) => ({
    id: a.appointment_id,
    title: `${a.service_type ?? "Session"}`,
    start: new Date(a.start_at),
    end: new Date(a.end_at),
    service_type: a.service_type,
    status: a.status,
  }));

  return (
    <section>
      <div>
        <h1>Schedule</h1>
      </div>
      <div style={{ height: 520 }}>
        <Calendar
          localizer={localizer}
          events={events}
          date={date}
          onNavigate={setDate}
          onSelectEvent={openUpdate}
          view={view}
          onView={setView}
          views={["month", "week", "day", "agenda"]}
          min={minTime}
          max={maxTime}
          selectable
          startAccessor="start"
          endAccessor="end"
          eventPropGetter={(event) => {
              const bg = colorForClient(event.client_id)
                return {
                    style: {
                        backgroundColor: bg,
                        border: "none",
                        color: "white",
                        borderRadius: "6px",
                        opacity: 0.95
                    }
                }
              }
            }
        />
      </div>
      <SchedulerUpdateModal
        open={isSchedulerUpdateModalOpen}
        onClose={() => setIsSchedulerUpdateModalOpen(false)}
        appointment={selectedAppointment}
        setAppointments={setAppointments}
      />
    </section>
  );
}
