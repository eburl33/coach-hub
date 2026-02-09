import { useEffect, useMemo, useRef, useState } from "react";
import Layout from "../layouts/AppLayout";
import ClientListModal from "../components/dashboard/ClientListModal";
import ClientProgressSnapshot from "../components/dashboard/ClientProgressSnapshot";
import { apiGet, apiDelete } from "../utils/api";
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

/* ---------- helpers (prevents negative outputs) ---------- */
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

  if (
    age >= 3 &&
    Number.isFinite(start) &&
    Number.isFinite(current) &&
    current === start
  ) {
    return "risk";
  }

  if (age >= 5 && pct != null && pct < 15) {
    return "risk";
  }

  if (age >= 5 && pct != null && pct < 35) {
    return "watch";
  }

  return "track";
}

function toneRank(tone) {
  if (tone === "risk") return 2;
  if (tone === "watch") return 1;
  return 0;
}

function toneLabel(tone) {
  if (tone === "risk") return "At Risk";
  if (tone === "watch") return "Watch";
  return "On Track";
}

function goalReason(g) {
  const age = daysSince(g?.created_at) ?? 0;
  const start = Number(g?.starting_value);
  const current = Number(g?.current_value);
  const pct = goalPercent(g);

  if (
    age >= 3 &&
    Number.isFinite(start) &&
    Number.isFinite(current) &&
    current === start
  ) {
    return `No progress (${age}d)`;
  }

  if (age >= 5 && pct != null && pct < 15) {
    return `Very low progress (${pct}%)`;
  }

  if (age >= 5 && pct != null && pct < 35) {
    return `Low progress (${pct}%)`;
  }

  return "On track";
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

  const clientAlerts = useMemo(() => {
    const byClientId = new Map();

    for (const g of goals) {
      const clientId = g?.client_id;
      if (!clientId) continue;

      const tone = goalTone(g);
      const rank = toneRank(tone);
      if (rank === 0) continue;

      const goalInfo = {
        goal_id: g.goal_id,
        goal_type: g.goal_type,
        tone,
        rank,
        created_at: g.created_at,
        reason: goalReason(g),
        pct: goalPercent(g),
      };

      const existing = byClientId.get(clientId);
      if (!existing) {
        byClientId.set(clientId, {
          client_id: clientId,
          worstRank: rank,
          riskGoals: rank === 2 ? 1 : 0,
          watchGoals: rank === 1 ? 1 : 0,
          items: [goalInfo],
        });
      } else {
        existing.worstRank = Math.max(existing.worstRank, rank);
        if (rank === 2) existing.riskGoals += 1;
        if (rank === 1) existing.watchGoals += 1;
        existing.items.push(goalInfo);
      }
    }

    const rows = [];
    for (const [clientId, entry] of byClientId.entries()) {
      const c = clients.find((x) => String(x.client_id) === String(clientId));
      if (!c) continue;

      const oldestDays =
        entry.items
          .map((x) => daysSince(x.created_at) ?? 0)
          .sort((a, b) => b - a)[0] ?? 0;

      const worstTone = entry.worstRank === 2 ? "risk" : "watch";
      const worstItem =
        entry.items
          .slice()
          .sort(
            (a, b) =>
              b.rank - a.rank ||
              (daysSince(b.created_at) ?? 0) - (daysSince(a.created_at) ?? 0),
          )[0] ?? null;

      rows.push({
        ...entry,
        name: c.name,
        color: c.color || colorForClient(c.client_id),
        tone: worstTone,
        oldestDays,
        worstItem,
      });
    }

    rows.sort((a, b) => {
      if (b.worstRank !== a.worstRank) return b.worstRank - a.worstRank;
      if (b.oldestDays !== a.oldestDays) return b.oldestDays - a.oldestDays;
      return (a.name || "").localeCompare(b.name || "");
    });

    return rows;
  }, [goals, clients]);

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
                      <span className="clientColorSwatch" />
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

        {/* Watch List */}
        <section style={{ gridColumn: "1 / -1", minWidth: 0 }}>
          <div className="panel" style={{ minWidth: 0 }}>
            <div className="panelHeaderRow">
              <h2>Watch List</h2>
              <span className="muted">{clientAlerts.length} clients</span>
            </div>

            {loading ? (
              <p className="muted">Loading…</p>
            ) : clientAlerts.length === 0 ? (
              <p className="muted">No clients currently on watch.</p>
            ) : (
              <ul className="clientsList" style={{ margin: 0 }}>
                {clientAlerts.slice(0, 8).map((row) => (
                  <li
                    key={row.client_id}
                    className="clientRow"
                    style={{ "--client-color": row.color }}
                  >
                    <NavLink
                      className="clientLink"
                      to={`/clients/${row.client_id}`}
                    >
                      <span className="clientColorSwatch" />
                      <span className="clientName">{row.name}</span>
                    </NavLink>

                    {/* <span
                      className="muted"
                      style={{
                        marginLeft: "auto",
                        textAlign: "right",
                      }}
                    >
                      {toneLabel(row.tone)} • {row.riskGoals} risk •{" "}
                      {row.watchGoals} watch
                      {row.worstItem?.reason
                        ? ` • ${row.worstItem.reason}`
                        : ""}
                    </span> */}
                  </li>
                ))}
              </ul>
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
