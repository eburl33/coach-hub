import { useState } from "react";
import { apiPost, apiDelete } from "../api";

export default function ClientListModal({
  open,
  onClose,
  clients,
  setClients,
}) {
  const [newClientName, setNewClientName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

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
      setError("Failed to add client. Check backend schema for CreateClient.");
    }
  }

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
    <div className="modalOverlay" onClick={onClose}>
      <div className="modalCard" onClick={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h2 style={{ margin: 0 }}>Clients</h2>

          <button
            type="button"
            className="iconBtn"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {error && <p className="muted">{error}</p>}

        <form onSubmit={addClient} className="modalForm">
          <input
            type="text"
            placeholder="Add client name..."
            value={newClientName}
            onChange={(e) => setNewClientName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Add email here..."
            value={newEmail}
            // create setEmail function and input
            onChange={(e) => setNewEmail(e.target.value)}
          />


          {/* orange primary button */}
          <button type="submit" className="primary">
            Add
          </button>
        </form>

        <ul className="list">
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

                <button
                  type="button"
                  className="iconBtn"
                  onClick={() => removeClient(c.client_id)}
                >
                  –
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
