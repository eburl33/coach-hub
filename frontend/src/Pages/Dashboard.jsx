import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import ClientListModal from "../Dashboard/ClientListModal";
import { apiGet } from "../api";
import { NavLink } from "react-router-dom";
import Calendar from "../components/Calendar";
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";

function Dashboard() {
  const [clients, setClients] = useState([]);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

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
              <button
                type="button"
                className="iconBtn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setIsClientModalOpen(true);
                }}
              >
                <IconButton
                  className="iconAction"
                  size="small"
                  aria-label="Add client"
                  onClick={() => setIsClientModalOpen(true)}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              </button>
            </div>

            {loading ? (
              <p className="muted">Loading clients…</p>
            ) : clients.length === 0 ? (
              <p className="muted">No clients yet</p>
            ) : (
              <ul className="list">
                {clients.map((client) => (
                  <NavLink
                    to={`/clients/${client.client_id}`}
                    key={client.client_id}
                  >
                    <li className="listItem">{client.name}</li>
                  </NavLink>
                ))}
              </ul>
            )}
          </div>

          {/* Availability Placeholder */}
          <div className="panel">
            <div className="panelHeader">
              <h2>Availability</h2>
            </div>
            <p className="muted">Availability settings coming soon</p>
          </div>
        </aside>

        {/* RIGHT COLUMN */}
        <section className="dashRight">
          {/* Full Calendar (Month View) */}
          <Calendar />
        </section>
      </div>

      {/* Client List Modal */}
      <ClientListModal
        open={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        clients={clients}
        setClients={setClients}
      />
    </Layout>
  );
}

export default Dashboard;
