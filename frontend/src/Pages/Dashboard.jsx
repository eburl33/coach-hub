import { useEffect, useState } from "react";
import Layout from "../layouts/AppLayout";
import ClientListModal from "../components/dashboard/ClientListModal";
import ClientProgressSnapshot from "../components/dashboard/ClientProgressSnapshot";
import { apiGet, apiDelete } from "../api";
import { NavLink } from "react-router-dom";
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";
import SearchBar from "../components/SearchBar";
import Availability from "../components/Dashboard/Availability";

// IMPORTANT: do NOT import Scheduler if we aren't using it
// import Scheduler from "../components/calendar/Scheduler";

function Dashboard() {
  const [clients, setClients] = useState([]);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [clientSearch, setClientSearch] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredClientName = clients.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()),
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

  return (
    <Layout>
      <h1>Dashboard</h1>

      <div className="dash">
        {/* LEFT COLUMN */}
        <aside className="dashLeft">
          {/* Clients Panel */}
          <div className="panel">
            <div className="panelHeader">
              <h2>Clients</h2>
              <SearchBar
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
              />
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
                  <li key={client.client_id} className="listItem">
                    <NavLink to={`/clients/${client.client_id}`}>
                      {client.name}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </div>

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

            <Availability />
          </div>
        </aside>

        {/* RIGHT COLUMN */}
        <section className="dashRight">
          <ClientProgressSnapshot clients={clients} />

          {/*
            <Scheduler />
          */}
        </section>
      </div>

      {/* Client List Modal */}
      <ClientListModal
        open={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        clients={clients}
        setClients={setClients}
        onRemoveClient={removeClient}
      />
    </Layout>
  );
}

export default Dashboard;
