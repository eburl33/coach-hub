import Layout from "../layouts/AppLayout";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { apiGet, apiDelete, apiPost } from "../api";

import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import CardActionArea from "@mui/material/CardActionArea";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";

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
    e?.preventDefault();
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
        <Box
          sx={{
            mt: 2,
            display: "grid",
            gap: 2,
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              md: "repeat(3, minmax(0, 1fr))",
              lg: "repeat(4, minmax(0, 1fr))",
            },
          }}
        >
          {filteredClientName.map((c) => {
            const initial = (c.name || "?")[0].toUpperCase();

            return (
              <Card
                key={c.client_id}
                elevation={0}
                sx={{
                  height: 350,
                  width: "100%",
                  borderRadius: 3,
                  border: "1px solid rgba(16, 24, 40, 0.12)",
                  boxShadow: "0 8px 24px rgba(16, 24, 40, 0.08)",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  background: "rgba(255,255,255,0.92)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <CardActionArea
                  component={Link}
                  to={`/clients/${c.client_id}`}
                  sx={{ flex: 1, display: "flex", flexDirection: "column" }}
                >
                  {/* TOP IMAGE PLACEHOLDER */}
                  <Box
                    sx={{
                      height: 95,
                      width: "100%",
                      background:
                        "linear-gradient(135deg, rgba(249,115,22,0.85), rgba(17,24,39,0.65))",
                    }}
                  />

                  {/* AVATAR OVERLAP */}
                  <Avatar
                    sx={{
                      width: 64,
                      height: 64,
                      fontWeight: 800,
                      bgcolor: "var(--card)",
                      color: "var(--text)",
                      border: "3px solid rgba(255,255,255,0.95)",
                      boxShadow: "0 10px 18px rgba(16,24,40,0.18)",
                      mt: -4,
                    }}
                  >
                    <img
                      src={`https://robohash.org/${c.name}.png`}
                      alt="avatar"
                      style={{
                        width: "100%",
                        height: "100%",
                      }}
                    />
                  </Avatar>

                  <CardContent
                    sx={{
                      width: "100%",
                      flex: 1,
                      minHeight: 0,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      textAlign: "center",
                      gap: 0.5,
                      pt: 1.5,
                      pb: 1.5,
                    }}
                  >
                    {/* NAME */}
                    <Typography
                      variant="subtitle1"
                      sx={{
                        fontWeight: 800,
                        lineHeight: 1.1,
                        width: "100%",
                        px: 2,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                      title={c.name}
                    >
                      {c.name}
                    </Typography>

                    {/* EMAIL */}
                    <Typography
                      variant="body2"
                      sx={{
                        color: "var(--muted)",
                        width: "100%",
                        px: 2,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                      title={c.email || ""}
                    >
                      {c.email || "—"}
                    </Typography>

                    {/* NOTES — hard-capped so it can’t push footer */}
                    <Typography
                      variant="body2"
                      sx={{
                        color: "var(--muted)",
                        width: "100%",
                        px: 2,
                        mt: 1,

                        // ✅ EXACT fixed space: 3 lines
                        lineHeight: "1.25rem",
                        height: "3.75rem", // 1.25rem * 3 lines

                        // ✅ ellipsis clamp
                        display: "-webkit-box",
                        WebkitBoxOrient: "vertical",
                        WebkitLineClamp: 3,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                      title={c.notes || ""}
                    >
                      {c.notes?.trim() ? c.notes : "No notes yet."}
                    </Typography>

                    {/* Spacer keeps footer aligned */}
                  </CardContent>
                </CardActionArea>

                <CardActions
                  sx={{
                    px: 2,
                    pb: 2,
                    justifyContent: "center",
                    mt: "auto", // ✅ pins footer to bottom of the card
                  }}
                >
                  <Button
                    type="button"
                    color="error"
                    variant="outlined"
                    sx={{
                      fontWeight: 700,
                      borderRadius: 2,
                      whiteSpace: "nowrap",
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      openDeleteModal(c);
                    }}
                  >
                    Remove
                  </Button>
                </CardActions>
              </Card>
            );
          })}
        </Box>
      )}

      {/* DELETE CONFIRM MODAL */}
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
