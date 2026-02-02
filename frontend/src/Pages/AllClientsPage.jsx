import Layout from "../layouts/AppLayout";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { apiGet, apiDelete, apiPost } from "../api";

import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Paper from "@mui/material/Paper";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";

import SearchBar from "../components/SearchBar";

function AllClientsPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newClientName, setNewClientName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [error, setError] = useState("");

  const [clientSearch, setClientSearch] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const filteredClientName = clients.filter((c) =>
    (c.name || "").toLowerCase().includes(searchTerm.toLowerCase()),
  );

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const data = await apiGet("/api/clients");
        setClients(data);
      } catch (err) {
        console.error("Failed to load clients", err);
      } finally {
        setLoading(false);
      }
    };

    fetchClients();
  }, []);
  function openDeleteModal(client) {
    setDeleteError("");
    setClientToDelete(client);
    setDeleteOpen(true);
  }

  function closeDeleteModal() {
    if (deleteBusy) return;
    setDeleteOpen(false);
    setClientToDelete(null);
    setDeleteError("");
  }

  async function confirmRemoveClient() {
    if (!clientToDelete?.client_id) return;

    setDeleteBusy(true);
    setDeleteError("");

    try {
      await apiDelete(`/api/clients/${clientToDelete.client_id}`);
      setClients((prev) =>
        prev.filter((c) => c.client_id !== clientToDelete.client_id),
      );
      closeDeleteModal();
    } catch (err) {
      console.error(err);
      setDeleteError("Failed to remove client.");
    } finally {
      setDeleteBusy(false);
    }
  }
  async function addClient(e) {
    e.preventDefault();
    setError("");

    const name = newClientName.trim();
    const email = newEmail.trim();
    if (!name || !email) return;

    try {
      const created = await apiPost("/api/clients", { name, email });

      const newClient = created?.client ?? created;
      const normalized = {
        ...newClient,
        client_id: newClient?.client_id ?? newClient?.id,
        name: newClient?.name ?? name,
        email: newClient?.email ?? email,
      };

      setClients((prev) => [normalized, ...prev]);
      setNewClientName("");
      setNewEmail("");
    } catch (err) {
      console.error(err);
      setError("Failed to add client.");
    }
  }

  return (
    <Layout>
      <h1>Clients</h1>
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          borderRadius: 2,
          display: "grid",
          gridTemplateColumns: "1.5fr 1fr 1fr auto",
          gap: 2,
          alignItems: "end",
        }}
      >
        {/* SEARCH */}
        <div>
          <Typography variant="caption" className="muted" sx={{ mb: 0.5 }}>
            Search clients
          </Typography>

          <TextField
            placeholder="Search clients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            fullWidth
          />
        </div>

        {/* ADD CLIENT — NAME */}
        <div>
          <Typography variant="caption" className="muted" sx={{ mb: 0.5 }}>
            Add client
          </Typography>

          <TextField
            placeholder="Client name"
            value={newClientName}
            onChange={(e) => setNewClientName(e.target.value)}
            size="small"
            fullWidth
          />
        </div>

        {/* ADD CLIENT — EMAIL */}
        <TextField
          placeholder="Email"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          size="small"
          fullWidth
        />

        {/* ADD BUTTON */}
        <Button
          onClick={addClient}
          variant="contained"
          sx={{
            bgcolor: "var(--accent)",
            "&:hover": { bgcolor: "var(--accent)" },
            fontWeight: 700,
            height: 40,
            px: 3,
            whiteSpace: "nowrap",
          }}
        >
          Add
        </Button>
      </Paper>

      {loading ? (
        <p className="muted">Loading clients…</p>
      ) : clients.length === 0 ? (
        <p className="muted">No clients yet</p>
      ) : (
        <ul className="full-list" style={{ marginTop: 16 }}>
          {filteredClientName.map((c) => (
            <li key={c.client_id} className="listItem">
              <Link
                to={`/clients/${c.client_id}`}
                style={{
                  textDecoration: "none",
                  color: "inherit",
                  display: "block",
                }}
              >
                <div style={{ display: "grid", gap: 2, minWidth: 0 }}>
                  <span
                    style={{
                      fontWeight: 600,
                      minWidth: 0,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {c.name}
                  </span>

                  <span
                    className="muted"
                    style={{
                      minWidth: 0,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {c.email || ""}
                  </span>
                  <span
                    className="muted"
                    style={{
                      minWidth: 0,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {c.notes || ""}
                  </span>

                  <Button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      openDeleteModal(c);
                    }}
                  >
                    Remove Client
                  </Button>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Dialog
        open={deleteOpen}
        onClose={closeDeleteModal}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Remove client?</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ color: "var(--muted)" }}>
            This will permanently remove{" "}
            <strong>{clientToDelete?.name || "this client"}</strong>. This
            cannot be undone.
          </Typography>

          {deleteError && (
            <Typography variant="body2" color="error" sx={{ mt: 1.5 }}>
              {deleteError}
            </Typography>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={closeDeleteModal} disabled={deleteBusy}>
            Cancel
          </Button>
          <Button
            onClick={confirmRemoveClient}
            color="error"
            variant="contained"
            disabled={deleteBusy}
          >
            {deleteBusy ? "Removing..." : "Remove"}
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}

export default AllClientsPage;
