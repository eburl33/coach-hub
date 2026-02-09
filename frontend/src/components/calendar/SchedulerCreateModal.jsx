import { useEffect, useState } from "react";
import moment from "moment";
import { apiPost } from "../../utils/api";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import Stack from "@mui/material/Stack";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";

export const TYPE_OPTIONS = [
  "Cardio",
  "Olympic Weightlifting",
  "Plyometrics",
  "Powerlifting",
  "Strength",
  "Stretching",
  "Strongman",
];

export default function SchedulerCreateModal({
  open,
  onClose,
  slot,
  clients,
  setAppointments,
}) {
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [appointmentType, setAppointmentType] = useState("");
  const [selectedClientId, setSelectedClientId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slot) return;

    const start = moment(slot.start);
    const end = moment(slot.start).add(1, "hour");

    setStartAt(moment(start).format("YYYY-MM-DDTHH:mm"));
    setEndAt(moment(end).format("YYYY-MM-DDTHH:mm"));
    setSelectedClientId("");
    setAppointmentType("");
    setError("");
  }, [slot, clients]);

  async function handleCreate(e) {
    e.preventDefault();

    if (!selectedClientId) {
      setError("Select a client.");
      return;
    }
    if (!appointmentType) {
      setError("Select an appointment type.");
      return;
    }

    const payload = {
      trainer_id: 1,
      client_id: Number(selectedClientId),
      start_at: moment(startAt).format("YYYY-MM-DDTHH:mm:ss"),
      end_at: moment(endAt).format("YYYY-MM-DDTHH:mm:ss"),
      service_type: appointmentType,
      status: "scheduled",
    };

    try {
      const created = await apiPost("/api/appointments", payload);
      setAppointments((prev) => [...prev, created]);
      onClose();
    } catch (err) {
      console.error(err);
      setError("Could not create appointment. Check backend route + payload.");
    }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <span style={{ flex: 1 }}>Create Appointment</span>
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

        <form onSubmit={handleCreate}>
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
              <InputLabel id="type-label">Appointment Type</InputLabel>
              <Select
                labelId="type-label"
                label="Appointment Type"
                value={appointmentType}
                onChange={(e) => setAppointmentType(e.target.value)}
              >
                {TYPE_OPTIONS.map((options) => (
                  <MenuItem key={options} value={options}>
                    {options}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              type="datetime-local"
              label="Start"
              value={startAt}
              onChange={(e) => setStartAt(e.target.value)}
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              type="datetime-local"
              label="End"
              value={endAt}
              onChange={(e) => setEndAt(e.target.value)}
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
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
              Create
            </Button>
          </Stack>
        </form>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
      </DialogActions>
    </Dialog>
  );
}
