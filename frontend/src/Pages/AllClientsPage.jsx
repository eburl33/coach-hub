import Layout from "../layouts/AppLayout";
import { useState, useEffect } from "react";
import { apiGet, apiDelete, apiPost } from "../api";
import Button from "@mui/material/Button";
import { Link } from "react-router-dom";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";

import SearchBar from "../components/SearchBar";

function AllClientsPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newClientName, setNewClientName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [error, setError] = useState("");

  const [clientSearch, setClientSearch] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredClientName = clients.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()),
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

  async function removeClient(clientId) {
    const ok = window.confirm("Remove this client? This cannot be undone.");
    if (!ok) return;

    try {
      await apiDelete(`/api/clients/${clientId}`);
      setClients((prev) => prev.filter((c) => c.client_id !== clientId));
    } catch (err) {
      console.error(err);
      alert("Failed to remove client.");
    }
  }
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

  return (
    <Layout>
      <h1>All Clients Page</h1>
      <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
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
                      removeClient(c.client_id);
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
    </Layout>
  );
}

export default AllClientsPage;
