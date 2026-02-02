import { useEffect, useState } from "react";
import moment from "moment";

import { apiPatch, apiGet, apiDelete } from "../../api";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import RemoveIcon from "@mui/icons-material/Remove";
import Stack from "@mui/material/Stack";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";

export default function SchedulerUpdateModal({
  open,
  onClose,
  appointment,
  setAppointments,
}) {
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");

  const [appointmentType, setAppointmentType] = useState("");
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState("");

  const [error, setError] = useState("");

  useEffect(() => {
    if (!appointment) return;

    setAppointmentType((appointment.service_type ?? "").trim());
    setStartAt(moment(appointment.start).format("YYYY-MM-DDTHH:mm"));
    setEndAt(moment(appointment.end).format("YYYY-MM-DDTHH:mm"));
    setSelectedClientId(appointment.client_id ?? "");

    setError("");
  }, [appointment]);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const data = await apiGet("/api/clients");
        setClients(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchClients();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    if (!appointment) return;

    const updates = {
      service_type: appointmentType.trim(),
      start_at: moment(startAt).format("YYYY-MM-DDTHH:mm:ss"),
      end_at: moment(endAt).format("YYYY-MM-DDTHH:mm:ss"),
      client_id: Number(selectedClientId),
    };

    try {
      const updatedAppointment = await apiPatch(
        `/api/appointments/${appointment.id}`,
        updates,
      );
      setAppointments((prev) =>
        prev.map((a) =>
          a.appointment_id === appointment.id ? updatedAppointment : a,
        ),
      );
      onClose();
    } catch (err) {
      console.error(err);
      setError("Failed to update appointment.");
    }
  }
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  async function handleDeleteConfirmed() {
    if (!appointment?.id) return;

    try {
      await apiDelete(`/api/appointments/${appointment.id}`);
      setAppointments((prev) =>
        prev.filter((a) => a.appointment_id !== appointment.id),
      );
      setIsDeleteConfirmOpen(false);
      onClose();
    } catch (err) {
      console.error("Delete failed", err);
      alert("Could not delete appointment.");
    }
  }

  function openDeleteConfirm() {
    setIsDeleteConfirmOpen(true);
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <span style={{ flex: 1 }}>Update Appointment</span>
        <IconButton onClick={onClose} aria-label="Close">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {error && (
          <p className="muted" style={{ marginTop: 0 }}>
            {error}
          </p>
        )}

        <form onSubmit={handleSave}>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <FormControl fullWidth size="small">
              <InputLabel id="client-label">Client Name</InputLabel>
              <Select
                labelId="client-label"
                label="Client Name"
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
              >
                {clients.map((c) => (
                  <MenuItem key={c.client_id} value={c.client_id}>
                    {c.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel id="status-label">Appointment Type</InputLabel>
              <Select
                labelId="status-label"
                label="Appointment Type"
                value={appointmentType}
                onChange={(e) => setAppointmentType(e.target.value)}
              >
                <MenuItem value="Session">Session</MenuItem>
                <MenuItem value="Cardio">Cardio</MenuItem>
                <MenuItem value="Strength">Strength</MenuItem>
                <MenuItem value="Mobility">Mobility</MenuItem>
              </Select>
            </FormControl>

            <TextField
              type="datetime-local"
              value={startAt}
              onChange={(e) => setStartAt(e.target.value)}
              size="small"
              fullWidth
            />

            <TextField
              type="datetime-local"
              value={endAt}
              onChange={(e) => setEndAt(e.target.value)}
              size="small"
              fullWidth
            />

            <Button
              type="submit"
              variant="contained"
              sx={{
                alignSelf: "flex-start",
                bgcolor: "var(--accent)",
                "&:hover": { bgcolor: "var(--accent-hover)" },
                fontWeight: 700,
              }}
            >
              Save
            </Button>
          </Stack>
        </form>
      </DialogContent>

      <DialogActions sx={{ justifyContent: "space-between" }}>
        <Button
          onClick={openDeleteConfirm}
          variant="outlined"
          color="error"
          sx={{ fontWeight: 700 }}
        >
          Delete
        </Button>

        <div>
          <Button onClick={onClose}>Close</Button>
        </div>
      </DialogActions>
      <Dialog
        open={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
      >
        <DialogTitle>Delete appointment?</DialogTitle>
        <DialogContent>
          <p className="muted" style={{ marginTop: 0 }}>
            This cannot be undone.
          </p>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsDeleteConfirmOpen(false)}>Cancel</Button>
          <Button
            onClick={handleDeleteConfirmed}
            variant="contained"
            color="error"
            sx={{ fontWeight: 700 }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Dialog>
  );
}
