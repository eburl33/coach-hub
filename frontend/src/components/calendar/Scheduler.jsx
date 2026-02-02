// Scheduler.jsx
import { useEffect, useMemo, useState } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import withDragAndDrop from "react-big-calendar/lib/addons/dragAndDrop";
import "react-big-calendar/lib/addons/dragAndDrop/styles.css";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { apiGet, apiPatch } from "../../api";
import SchedulerUpdateModal from "./SchedulerUpdateModal";
import SchedulerCreateModal from "./SchedulerCreateModal";

const localizer = momentLocalizer(moment);
const DnDCalendar = withDragAndDrop(Calendar);

const minTime = new Date();
minTime.setHours(7, 0, 0, 0);

const maxTime = new Date();
maxTime.setHours(21, 0, 0, 0);

const CLIENT_COLORS = [
  "#2563EB",
  "#1D4ED8",
  "#15803D",
  "#A16207",
  "#EA580C",
  "#F97316",
  "#C2410C",
  "#DC2626",
  "#B91C1C",
  "#DB2777",
  "#A21CAF",
  "#7C3AED",
  "#6D28D9",
  "#4B5563",
  "#334155",
];

function colorForClient(clientId) {
  return CLIENT_COLORS[Math.abs(Number(clientId) || 0) % CLIENT_COLORS.length];
}

function EventPill({ event }) {
  if (event.__view === "month") {
    return <span className="evtTitle">{event.clientName}</span>;
  }

  const start = moment(event.start).format("h:mm A");
  const end = moment(event.end).format("h:mm A");

  return (
    <div className="evtWrap">
      <div className="evtTitle">
        {event.clientName} — {event.type}
      </div>
      <div className="evtTime">
        {start} – {end}
      </div>
    </div>
  );
}

export default function Scheduler({
  defaultView = "day",
  views = ["month", "week", "day", "agenda"],
}) {
  const [appointments, setAppointments] = useState([]);
  const [clients, setClients] = useState([]);

  const [view, setView] = useState(defaultView);
  const [date, setDate] = useState(new Date());
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [pendingSlot, setPendingSlot] = useState(null);

  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isSchedulerUpdateModalOpen, setIsSchedulerUpdateModalOpen] =
    useState(false);

  // If parent changes defaultView (rare), keep in sync
  useEffect(() => {
    setView(defaultView);
  }, [defaultView]);

  const openUpdate = (event) => {
    setSelectedAppointment(event);
    setIsSchedulerUpdateModalOpen(true);
  };

  useEffect(() => {
    (async () => {
      try {
        const data = await apiGet("/api/appointments");
        setAppointments(data);
      } catch (err) {
        console.error("Failed to load appointments", err);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiGet("/api/clients");
        setClients(data);
      } catch (err) {
        console.error("Failed to load clients", err);
      }
    })();
  }, []);

  const clientNameById = useMemo(() => {
    return new Map(clients.map((c) => [c.client_id, c.name]));
  }, [clients]);

  const events = useMemo(() => {
    return appointments
      .map((a) => {
        const start = moment(a.start_at);
        const end = moment(a.end_at);

        if (!start.isValid() || !end.isValid()) return null;
        const clientName = clientNameById.get(a.client_id) ?? "Client";
        const type = a.service_type ?? "Strength";

        return {
          id: a.appointment_id,
          title: `${clientName} • ${type}`,
          clientName,
          type,
          start: start.toDate(),
          end: end.toDate(),
          client_id: a.client_id,
          status: a.status,
          service_type: a.service_type,
        };
      })
      .filter(Boolean);
  }, [appointments, clientNameById]);

  const eventsWithView = useMemo(
    () => events.map((e) => ({ ...e, __view: view })),
    [events, view],
  );

  const handleSelectSlot = ({ start, end, action }) => {
    if (view === "month") return;

    if (action !== "doubleClick") return;

    if (!clients?.length) {
      alert("Add a client first, then you can schedule sessions.");
      return;
    }

    setPendingSlot({ start, end });
    setIsCreateOpen(true);
  };

  const handleViewChange = (nextView) => {
    setView(nextView);
    if (nextView === "agenda") setDate(new Date());
  };

  const moveEvent = async ({ event, start, end }) => {
    const startStr = moment(start).format("YYYY-MM-DDTHH:mm:ss");
    const endStr = moment(end).format("YYYY-MM-DDTHH:mm:ss");

    setAppointments((prev) =>
      prev.map((a) =>
        a.appointment_id === event.id
          ? { ...a, start_at: startStr, end_at: endStr }
          : a,
      ),
    );

    try {
      await apiPatch(`/api/appointments/${event.id}`, {
        start_at: startStr,
        end_at: endStr,
      });
    } catch (err) {
      console.error("Failed to move appointment", err);
    }
  };

  const resizeEvent = async ({ event, start, end }) => {
    const startStr = moment(start).format("YYYY-MM-DDTHH:mm:ss");
    const endStr = moment(end).format("YYYY-MM-DDTHH:mm:ss");

    setAppointments((prev) =>
      prev.map((a) =>
        a.appointment_id === event.id
          ? { ...a, start_at: startStr, end_at: endStr }
          : a,
      ),
    );

    try {
      await apiPatch(`/api/appointments/${event.id}`, {
        start_at: startStr,
        end_at: endStr,
      });
    } catch (err) {
      console.error("Failed to resize appointment", err);
    }
  };

  return (
    <>
      <div className="schedulerCard">
        <DnDCalendar
          localizer={localizer}
          events={eventsWithView}
          date={date}
          onNavigate={setDate}
          view={view}
          onView={handleViewChange}
          views={views}
          min={minTime}
          max={maxTime}
          startAccessor="start"
          endAccessor="end"
          selectable="ignoreEvents"
          onSelectSlot={handleSelectSlot}
          step={15}
          timeslots={4}
          onDoubleClickEvent={openUpdate}
          resizable
          onEventDrop={moveEvent}
          onEventResize={resizeEvent}
          components={{ event: EventPill }}
          eventPropGetter={(event) => {
            const bg = colorForClient(event.client_id);
            return {
              style: {
                backgroundColor: bg,
                border: "none",
                color: "white",
                borderRadius: "12px",
              },
            };
          }}
        />
      </div>

      <SchedulerUpdateModal
        open={isSchedulerUpdateModalOpen}
        onClose={() => setIsSchedulerUpdateModalOpen(false)}
        appointment={selectedAppointment}
        setAppointments={setAppointments}
        clients={clients}
      />

      <SchedulerCreateModal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        slot={pendingSlot}
        clients={clients}
        setAppointments={setAppointments}
      />
    </>
  );
}
