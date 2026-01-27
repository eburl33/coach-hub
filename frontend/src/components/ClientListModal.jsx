import { useState } from "react";
import { apiPost, apiDelete } from "../api";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import CloseIcon from "@mui/icons-material/Close";
import RemoveIcon from "@mui/icons-material/Remove";

export default function ClientListModal({
  open,
  onClose,
  clients,
  setClients,
}) {
  const [newClientName, setNewClientName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [error, setError] = useState("");

  async function addClient(e) {
    e.preventDefault();
    setError("");

    const name = newClientName.trim();
    const email = newEmail.trim();
    if (!name) return;
    if (!email) return;

    try {
      const created = await apiPost("/api/clients", { name, email });
      setClients((prev) => [created, ...prev]);
      setNewClientName("");
      setNewEmail("");
    } catch (err) {
      console.error(err);
      setError("Failed to add client.");
    }
  }

  // move removeClient out of modal and put it somewhere else
  async function removeClient(clientId) {
    setError("");
    try {
      await apiDelete(`/api/clients/${clientId}`);
      setClients((prev) => prev.filter((c) => c.client_id !== clientId));
    } catch (err) {
      console.error(err);
      setError("Failed to remove client.");
    }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <span style={{ flex: 1 }}>Clients</span>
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

        <form onSubmit={addClient}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
            <TextField
              label="Client name"
              placeholder="Add client name..."
              value={newClientName}
              onChange={(e) => setNewClientName(e.target.value)}
              size="small"
              fullWidth
            />

            <TextField
              label="Email"
              placeholder="Add email here..."
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              size="small"
              fullWidth
            />

            <Button
              type="submit"
              variant="contained"
              sx={{
                bgcolor: "var(--accent)",
                "&:hover": { bgcolor: "var(--accent)" },
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              Add
            </Button>
          </Stack>
        </form>

        <ul className="list" style={{ marginTop: 16 }}>
          {clients.map((c) => (
            <li key={c.client_id} className="listItem">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <span
                  style={{
                    minWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {c.name}
                </span>

                <IconButton
                  size="small"
                  aria-label={`Remove ${c.name}`}
                  onClick={() => removeClient(c.client_id)}
                >
                  <RemoveIcon />
                </IconButton>
              </div>
            </li>
          ))}
        </ul>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
