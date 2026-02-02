import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "../../api";

export default function ClientProgressSnapshot({clients = []}) {
  // const [clients, setClients] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  // useEffect(() => {
  //   let alive = true;
  //   (async () => {
  //     setLoading(true);
  //     try {
  //       const [clientData, goalData] = await Promise.all([
  //         apiGet("/api/clients"),
  //         apiGet("/api/goals"), // change if needed
  //       ]);
  //       if (!alive) return;
  //       setClients(Array.isArray(clientData) ? clientData : []);
  //       setGoals(Array.isArray(goalData) ? goalData : []);
  //     } catch (e) {
  //       console.error(e);
  //       if (!alive) return;
  //       setClients([]);
  //       setGoals([]);
  //     } finally {
  //       if (alive) setLoading(false);
  //     }
  //   })();
  //   return () => (alive = false);
  // }, []);


  useEffect(() => {
  let alive = true;

  (async () => {
   setLoading(true);
   try {
    const goalData = await apiGet("/api/goals");
    if (!alive) return;
    setGoals(Array.isArray(goalData) ? goalData : []);
   } catch (e) {
    console.error(e);
    if (!alive) return;
    setGoals([]);
   } finally {
    if (alive) setLoading(false);
   }
  })();

  return () => (alive = false);
 }, []);


  const goalsByClient = useMemo(() => {
    const map = new Map();
    for (const g of goals) {
      const key = String(g.client_id);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(g);
    }
    return map;
  }, [goals]);

  const rows = useMemo(() => {
    const computed = clients.map((c) => {
      const id = c.client_id ?? c.id;
      const name =
        c.name ||
        [c.first_name, c.last_name].filter(Boolean).join(" ") ||
        "Client";

      const clientGoals = goalsByClient.get(String(id)) || [];
      const percents = clientGoals.map(calcGoalPercent01);
      const overall =
        percents.length === 0
          ? 0
          : percents.reduce((a, b) => a + b, 0) / percents.length;

      return {
        id,
        name,
        goalsCount: clientGoals.length,
        overall,
        status: getStatus(overall, clientGoals.length),
      };
    });

    // show those who need attention first
    computed.sort((a, b) => a.overall - b.overall);
    return computed;
  }, [goalsByClient]);

  if (loading) {
    return (
      <section className="panel">
        <div className="panelHeader">
          <h2>Client Progress Snapshot</h2>
          <span className="muted">Loading…</span>
        </div>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>Client Progress Snapshot</h2>
        <span className="muted">Quick view of goal progress</span>
      </div>

      {rows.length === 0 ? (
        <p className="muted">No clients/goals yet.</p>
      ) : (
        <div className="snapshotList">
          {rows.map((r) => (
            <div key={String(r.id)} className="snapshotRow">
              <div className="snapshotMain">
                <div className="snapshotName">{r.name}</div>
                <div className="muted">
                  {r.goalsCount} goal{r.goalsCount === 1 ? "" : "s"} •{" "}
                  <span className={`statusPill ${r.status}`}>
                    {labelStatus(r.status)}
                  </span>
                </div>
              </div>

              <div className="snapshotProgress">
                <div className="progressTrack" aria-label="overall progress">
                  <div
                    className="progressFill"
                    style={{ width: `${Math.round(r.overall * 100)}%` }}
                  />
                </div>
                <div className="muted">{Math.round(r.overall * 100)}%</div>
              </div>

              <Link className="snapshotLink" to={`/clients/${r.id}`}>
                View
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function calcGoalPercent01(goal) {
  // Adapt to your fields. These match your earlier GoalPercent pattern.
  const start = Number(goal.starting_value);
  const current = Number(goal.current_value);
  const target = Number(goal.goal_value);

  if (![start, current, target].every(Number.isFinite)) return 0;
  if (target === start) return current === target ? 1 : 0;

  const raw = (current - start) / (target - start);
  return Math.min(1, Math.max(0, raw));
}

function getStatus(overall, goalsCount) {
  if (goalsCount === 0) return "no-goals";
  if (overall < 0.33) return "needs-attention";
  if (overall < 0.75) return "in-progress";
  return "on-track";
}

function labelStatus(status) {
  if (status === "needs-attention") return "Needs attention";
  if (status === "in-progress") return "Building momentum";
  if (status === "on-track") return "On track";
  return "No goals";
}
