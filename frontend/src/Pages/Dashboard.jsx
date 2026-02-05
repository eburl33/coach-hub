// frontend/src/Pages/Dashboard.jsx
import { useEffect, useMemo, useRef, useState } from "react";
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

/* ---------- helpers ---------- */
function clamp(n, a, b) {
  return Math.min(b, Math.max(a, n));
}

function daysSince(dateValue) {
  const t = new Date(dateValue).getTime();
  if (!Number.isFinite(t)) return null;
  return Math.floor((Date.now() - t) / (1000 * 60 * 60 * 24));
}

function goalPercent(g) {
  const start = Number(g?.starting_value);
  const current = Number(g?.current_value);
  const target = Number(g?.goal_value);

  if (![start, current, target].every(Number.isFinite)) return null;
  if (target === start) return null;

  const raw = (current - start) / (target - start);
  return Math.round(clamp(raw, 0, 1) * 100);
}

function goalTone(g) {
  const age = daysSince(g?.created_at) ?? 0;
  const start = Number(g?.starting_value);
  const current = Number(g?.current_value);
  const target = Number(g?.goal_value);
  const pct = goalPercent(g);

  if ([start, current, target].every(Number.isFinite) && target === start) {
    return "risk";
  }

  // No updates after 3 days
  if (
    age >= 3 &&
    Number.isFinite(start) &&
    Number.isFinite(current) &&
    current === start
  ) {
    return "risk";
  }

  // Very low progress after 5 days
  if (age >= 5 && pct != null && pct < 15) {
    return "risk";
  }

  // Low progress after 5 days
  if (age >= 5 && pct != null && pct < 35) {
    return "watch";
  }

  return "track";
}

export default function Dashboard() {
  const [clients, setClients] = useState([]);
  const [goals, setGoals] = useState([]);

  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingClient, setPendingClient] = useState(null);

  const clientsCardRef = useRef(null);
  const clientsHeaderRef = useRef(null);
  const clientsListWrapRef = useRef(null);
  const progressPanelRef = useRef(null);

  const filteredClientName = clients.filter((c) =>
    (c.name || "").toLowerCase().includes((searchTerm || "").toLowerCase()),
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clientsData, goalsData] = await Promise.all([
          apiGet("/api/clients"),
          apiGet("/api/goals"),
        ]);

        setClients(Array.isArray(clientsData) ? clientsData : []);
        setGoals(Array.isArray(goalsData) ? goalsData : []);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
        setClients([]);
        setGoals([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const clientsEl = clientsCardRef.current;
    const headerEl = clientsHeaderRef.current;
    const listWrapEl = clientsListWrapRef.current;
    const progressEl = progressPanelRef.current;

    if (!clientsEl || !headerEl || !listWrapEl || !progressEl) return;

    const getPx = (v) => {
      const n = Number.parseFloat(v);
      return Number.isFinite(n) ? n : 0;
    };

    const applyHeights = () => {
      const progressH = progressEl.getBoundingClientRect().height;
      if (progressH > 0) {
        clientsEl.style.height = `${progressH}px`;
        clientsEl.style.maxHeight = `${progressH}px`;
      }

      const headerH = headerEl.getBoundingClientRect().height;
      const cs = window.getComputedStyle(clientsEl);

      const usable =
        progressH -
        headerH -
        getPx(cs.paddingTop) -
        getPx(cs.paddingBottom) -
        getPx(cs.borderTopWidth) -
        getPx(cs.borderBottomWidth);

      if (usable > 0) {
        listWrapEl.style.height = `${usable}px`;
        listWrapEl.style.maxHeight = `${usable}px`;
        listWrapEl.style.overflowY = "auto";
        listWrapEl.style.minHeight = "0";
      }
    };

    applyHeights();
    requestAnimationFrame(applyHeights);

    const ro = new ResizeObserver(() => applyHeights());
    ro.observe(progressEl);

    window.addEventListener("resize", applyHeights);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", applyHeights);
    };
  }, [clients.length, goals.length, loading]);

  async function handleDeleteClient(clientId) {
    const prev = clients;
    setClients((curr) => curr.filter((c) => c.client_id !== clientId));

    try {
      await apiDelete(`/api/clients/${clientId}`);
    } catch (err) {
      console.error("Failed to delete client", err);
      setClients(prev);
    }
  }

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

  const goalBreakdown = useMemo(() => {
    const counts = { track: 0, watch: 0, risk: 0, total: 0 };

    for (const g of goals) {
      const tone = goalTone(g);
      if (tone === "track") counts.track += 1;
      if (tone === "watch") counts.watch += 1;
      if (tone === "risk") counts.risk += 1;
      counts.total += 1;
    }

    return counts;
  }, [goals]);

  const donut = useMemo(() => {
    const total = goalBreakdown.total;
    if (!total) {
      return {
        trackPct: 0,
        watchPct: 0,
        riskPct: 0,
        conic: "conic-gradient(rgba(16,24,40,0.08) 0% 100%)",
      };
    }

    const trackPct = (goalBreakdown.track / total) * 100;
    const watchPct = (goalBreakdown.watch / total) * 100;
    const riskPct = (goalBreakdown.risk / total) * 100;

    const trackEnd = trackPct;
    const watchEnd = trackPct + watchPct;

    return {
      trackPct,
      watchPct,
      riskPct,
      conic: `conic-gradient(
        rgba(16, 185, 129, 0.95) 0% ${trackEnd}%,
        rgba(245, 158, 11, 0.95) ${trackEnd}% ${watchEnd}%,
        rgba(239, 68, 68, 0.95) ${watchEnd}% 100%
      )`,
    };
  }, [goalBreakdown]);

  return (
    <Layout>
      <h1>Dashboard</h1>

      <div className="dashLayout">
        {/* Clients */}
        <section
          ref={clientsCardRef}
          className="panel clientsCard"
          style={{
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            boxSizing: "border-box",
          }}
        >
          <div ref={clientsHeaderRef} className="panelHeader">
            <h2>Clients</h2>

            <div className="clientsSearch">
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

          <div
            ref={clientsListWrapRef}
            className="clientsListWrap"
            style={{
              flex: "1 1 auto",
              minHeight: 0,
              overflowY: "auto",
            }}
          >
            {loading ? (
              <p className="muted">Loading clients…</p>
            ) : clients.length === 0 ? (
              <p className="muted">No clients yet</p>
            ) : (
              <ul className="clientsList">
                {filteredClientName.map((client) => (
                  <li
                    key={client.client_id}
                    className="clientRow"
                    style={{
                      "--client-color":
                        client.color || colorForClient(client.client_id),
                    }}
                  >
                    <NavLink
                      className="clientLink"
                      to={`/clients/${client.client_id}`}
                    >
                      <span className="clientColorSwatch" aria-hidden="true" />
                      <span className="clientName">{client.name}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Progress Snapshot */}
        <section ref={progressPanelRef} className="progressPanel">
          <ClientProgressSnapshot clients={clients} />
        </section>

        {/* Goal Health */}
        <section style={{ gridColumn: "1 / -1", minWidth: 0 }}>
          <div className="panel" style={{ minWidth: 0 }}>
            <div className="panelHeaderRow">
              <h2>Goal Health</h2>
              <span className="muted">Distribution</span>
            </div>

            {loading ? (
              <p className="muted">Loading…</p>
            ) : goalBreakdown.total === 0 ? (
              <p className="muted">No goals yet.</p>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "160px 1fr",
                  gap: 16,
                  alignItems: "center",
                }}
              >
                <div
                  aria-label="Goal Health Donut"
                  style={{
                    width: 150,
                    height: 150,
                    borderRadius: "999px",
                    background: donut.conic,
                    position: "relative",
                    boxShadow: "0 10px 18px rgba(16,24,40,0.12)",
                    justifySelf: "start",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      inset: 18,
                      borderRadius: "999px",
                      background: "var(--card)",
                      border: "1px solid var(--border)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexDirection: "column",
                      lineHeight: 1.1,
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: 22 }}>
                      {goalBreakdown.total}
                    </div>
                    <div className="muted" style={{ fontSize: 12 }}>
                      goals
                    </div>
                  </div>
                </div>

                <div style={{ display: "grid", gap: 10 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 999,
                          background: "rgba(16,185,129,0.95)",
                        }}
                      />
                      <strong>On Track</strong>
                    </div>
                    <span className="muted">
                      {donut.trackPct.toFixed(1)}% • {goalBreakdown.track}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 999,
                          background: "rgba(245,158,11,0.95)",
                        }}
                      />
                      <strong>Watch</strong>
                    </div>
                    <span className="muted">
                      {donut.watchPct.toFixed(1)}% • {goalBreakdown.watch}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 999,
                          background: "rgba(239,68,68,0.95)",
                        }}
                      />
                      <strong>At Risk</strong>
                    </div>
                    <span className="muted">
                      {donut.riskPct.toFixed(1)}% • {goalBreakdown.risk}
                    </span>
                  </div>

                  <div className="muted" style={{ fontSize: 12 }}>
                    Classification based on goal values + created_at
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      <ClientListModal
        open={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        clients={clients}
        setClients={setClients}
        onRemoveClient={requestRemove}
      />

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
