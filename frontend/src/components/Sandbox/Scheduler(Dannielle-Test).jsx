import { useEffect, useMemo, useState } from "react";
import moment from "moment";
import { Calendar, momentLocalizer } from "react-big-calendar";
import withDragAndDrop from "react-big-calendar/lib/addons/dragAndDrop";

import "react-big-calendar/lib/css/react-big-calendar.css";
import "react-big-calendar/lib/addons/dragAndDrop/styles.css";

import { apiGet, apiPost, apiPatch, apiDelete } from "../../api";
import AppointmentCreateModal from "./AppointmentCreateModal";

const localizer = momentLocalizer(moment);
const DnDCalendar = withDragAndDrop(Calendar);

export default function Scheduler() {
  const [appointments, setAppointments] = useState([]);

  // Modal state for creating new appointment (replaces window.prompt)
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);

  // ---------- Load ----------
  const loadAppointments = async () => {
    const data = await apiGet("/api/appointments");
    setAppointments(Array.isArray(data) ? data : (data.appointments ?? []));
  };

  useEffect(() => {
    loadAppointments().catch((err) =>
      console.error("Failed to fetch appointments:", err),
    );
  }, []);

  // ---------- Map backend -> RBC events ----------
  const events = useMemo(() => {
    return (appointments ?? []).map((a) => ({
      id: a.appointment_id,
      title: `${a.service_type ?? "Session"}${a.status ? ` (${a.status})` : ""}`,
      start: new Date(a.start_at),
      end: new Date(a.end_at),
      resource: a, // keep full backend record attached
    }));
  }, [appointments]);

  // ---------- Create (open modal) ----------
  const handleSelectSlot = (slotInfo) => {
    setSelectedSlot(slotInfo);
    setIsCreateOpen(true);
  };

  const createAppointment = async (payload) => {
    const created = await apiPost("/api/appointments", payload);
    setAppointments((prev) => [...prev, created]);
  };

  // ---------- Move / Resize helper ----------
  // NOTE: Some backends require full payload on PATCH; this version sends full fields.
  const patchTimeFull = async (event, start, end) => {
    return apiPatch(`/api/appointments/${event.id}`, {
      client_id: event.resource.client_id,
      trainer_id: event.resource.trainer_id,
      service_type: event.resource.service_type,
      status: event.resource.status,
      start_at: start.toISOString(),
      end_at: end.toISOString(),
    });
  };

  const handleEventDrop = async ({ event, start, end }) => {
    if (end <= start) {
      window.alert("Invalid move — end must be after start.");
      return;
    }

    // optimistic UI
    setAppointments((prev) =>
      prev.map((a) =>
        a.appointment_id === event.id
          ? { ...a, start_at: start.toISOString(), end_at: end.toISOString() }
          : a,
      ),
    );

    try {
      await patchTimeFull(event, start, end);
    } catch (err) {
      console.error("Move failed:", err);
      window.alert("Move failed — reloading from server.");
      await loadAppointments();
    }
  };

  const handleEventResize = async ({ event, start, end }) => {
    if (end <= start) {
      window.alert("Invalid resize — end must be after start.");
      return;
    }

    // UI
    setAppointments((prev) =>
      prev.map((a) =>
        a.appointment_id === event.id
          ? { ...a, start_at: start.toISOString(), end_at: end.toISOString() }
          : a,
      ),
    );

    try {
      await patchTimeFull(event, start, end);
    } catch (err) {
      console.error("Resize failed:", err);
      window.alert("Resize failed — reloading from server.");
      await loadAppointments();
    }
  };

  // ---------- Optional: click event to delete ----------
  const handleSelectEvent = async (event) => {
    const ok = window.confirm(`Delete "${event.title}"?`);
    if (!ok) return;

    try {
      await apiDelete(`/api/appointments/${event.id}`);
      setAppointments((prev) =>
        prev.filter((a) => a.appointment_id !== event.id),
      );
    } catch (err) {
      console.error("Delete failed:", err);
      window.alert("Delete failed — reloading from server.");
      await loadAppointments();
    }
  };

  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>Schedule (Sandbox)</h2>
        <p className="muted" style={{ marginTop: 6 }}>
          Drag to create • Drag events to move • Resize in week/day view
        </p>
      </div>

      <div style={{ height: 520 }}>
        <DnDCalendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          defaultView="day"
          views={["month", "week", "day"]}
          selectable
          resizable
          popup
          onSelectSlot={handleSelectSlot}
          onEventDrop={handleEventDrop}
          onEventResize={handleEventResize}
          onSelectEvent={handleSelectEvent}
        />
      </div>

      <AppointmentCreateModal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        slotInfo={selectedSlot}
        onCreate={createAppointment}
        defaults={{ status: "scheduled" }}
      />
    </section>
  );
}
