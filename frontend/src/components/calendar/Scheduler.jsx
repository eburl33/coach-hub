import { useState, useEffect } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { apiGet } from "../../api";
import SchedulerUpdateModal from "./SchedulerUpdateModal";
const localizer = momentLocalizer(moment);

export default function Scheduler() {
  const [appointments, setAppointments] = useState([]);
  const [view, setView] = useState("day");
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
          onSelectEvent={openUpdate}
          view={view}
          onView={setView}
          views={["month", "week", "day", "agenda"]}
          selectable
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
