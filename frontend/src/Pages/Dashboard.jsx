import { useEffect, useState } from "react";
import Layout from "../layouts/AppLayout";
import ClientListModal from "../components/dashboard/ClientListModal";
import ClientProgressSnapshot from "../components/dashboard/ClientProgressSnapshot";
import { apiGet, apiDelete } from "../api";
import { NavLink } from "react-router-dom";
import { colorForClient } from "../components/calendar/Scheduler";
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";
import TextField from "@mui/material/TextField";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";

import Availability from "../components/dashboard/Availability";

function Dashboard() {
  const [clients, setClients] = useState([]);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");

  // Confirm modal state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingClient, setPendingClient] = useState(null);

  const filteredClientName = clients.filter((c) =>
    (c.name || "").toLowerCase().includes((searchTerm || "").toLowerCase()),
  );

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const data = await apiGet("/api/clients");
        setClients(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load clients", err);
        setClients([]);
      } finally {
        setLoading(false);
      }
    };

    fetchClients();
  }, []);

  // This is the delete handler
  async function handleDeleteClient(clientId) {
    // optimistic UI
    const prev = clients;
    setClients((curr) => curr.filter((c) => c.client_id !== clientId));

    try {
      await apiDelete(`/api/clients/${clientId}`);
    } catch (err) {
      console.error("Failed to delete client", err);
      // rollback if delete fails
      setClients(prev);
    }
  }

  // Open confirm dialog
  function requestRemove(client) {
    setPendingClient(client);
    setConfirmOpen(true);
  }

  function closeConfirm() {
    setConfirmOpen(false);
    setPendingClient(null);
  }

  async function confirmRemove() {
    if (!pendingClient) return;

    try {
      await handleDeleteClient(pendingClient.client_id);
    } finally {
      closeConfirm();
    }
  }

  return (
    <Layout>
      <h1>Dashboard</h1>

      {/* GRID WRAPPER */}
      <div className="dashLayout">
        {/* LEFT TOP: Clients panel */}
        <div className="clientsPanel">
          <div className="panel">
            <div className="panelHeader">
              <h2>Clients</h2>
              <div>
                <TextField
                  placeholder="Search clients..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  size="small"
                  fullWidth
                />
              </div>

              <IconButton
                className="iconAction"
                size="small"
                aria-label="Add client"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setIsClientModalOpen(true);
                }}
              >
                <AddIcon fontSize="small" />
              </IconButton>
            </div>

            {loading ? (
              <p className="muted">Loading clients…</p>
            ) : clients.length === 0 ? (
              <p className="muted">No clients yet</p>
            ) : (
              <ul className="list">
                {filteredClientName.map((client) => (
                  <li
                    key={client.client_id}
                    className="listItem clientRow"
                    style={{
                      "--client-color":
                        client.color || colorForClient(client.client_id),
                    }}
                  >
                    <NavLink
                      className="clientLink"
                      to={`/clients/${client.client_id}`}
                    >
                      <span
                        className="clientColorSwatch"
                        aria-hidden="true"
                      ></span>
                      <span className="clientName">{client.name}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* RIGHT: Snapshot spans both rows */}
        <div className="progressPanel">
          <ClientProgressSnapshot clients={clients} />
        </div>

        {/* LEFT BOTTOM: Availability panel */}
        <div className="availabilityPanelWrap">
          <div className="panel availabilityPanel">
            <div className="panelHeader availabilityHeader">
              <h2>Availability</h2>

              <div className="availabilityLegend">
                <span className="legendItem">
                  <span className="legendBox unavailable" />
                  Unavailable
                </span>
                <span className="legendItem">
                  <span className="legendBox available" />
                  Available
                </span>
              </div>
            </div>

            <div className="availabilityBody">
              <Availability />
            </div>
          </div>
        </div>
      </div>

      {/* Client List Modal (plus button) */}
      <ClientListModal
        open={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        clients={clients}
        setClients={setClients}
        // IMPORTANT: ClientListModal should call this with the full client object
        onRemoveClient={requestRemove}
      />

      {/* Confirm Delete Modal */}
      <Dialog open={confirmOpen} onClose={closeConfirm}>
        <DialogTitle>Remove client?</DialogTitle>

        <DialogContent dividers>
          <Typography sx={{ mb: 1 }}>
            This will permanently remove{" "}
            <strong>{pendingClient?.name ?? "this client"}</strong>.
          </Typography>
          <Typography color="text.secondary">This cannot be undone.</Typography>
        </DialogContent>

        <DialogActions>
          <Button onClick={closeConfirm} variant="outlined">
            Cancel
          </Button>

          <Button
            onClick={confirmRemove}
            variant="contained"
            sx={{
              bgcolor: "var(--accent)",
              "&:hover": { bgcolor: "var(--accent)" },
              fontWeight: 800,
            }}
          >
            Remove
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}

export default Dashboard;
