import { useMemo } from "react";
import Layout from "../layouts/AppLayout";

/* ---------------- Helper tools ---------------- */

const CLIENT_COLORS = [
  "#2563EB", // blue
  "#1D4ED8", // deep blue
  "#15803D", // deep green
  "#A16207", // amber-brown
  "#EA580C", // orange
  "#F97316", // brand orange
  "#C2410C", // burnt orange
  "#DC2626", // red
  "#B91C1C", // deep red
  "#7C3AED", // purple
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}
function clamp(n, a, b) {
  return Math.min(b, Math.max(a, n));
}
function fmtTime(ms) {
  return new Date(ms).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}
function startOfMonth(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}
function isSameDay(a, b) {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

/* ---------------- Mock Generator ---------------- */

function generateMockData() {
  const now = Date.now();
  const mStart = startOfMonth();

  const firstNames = [
    "Ava",
    "Marcus",
    "Sofia",
    "Noah",
    "Layla",
    "Jamal",
    "Mia",
    "Ethan",
    "Zoe",
    "Riley",
  ];
  const lastNames = [
    "Johnson",
    "Lee",
    "Ramirez",
    "Patel",
    "Brooks",
    "Carter",
    "Nguyen",
    "Kim",
    "Davis",
    "Allen",
  ];

  const sessionTitles = [
    "Strength Session",
    "Mobility + Core",
    "Conditioning",
    "Technique Work",
    "Upper Body",
    "Lower Body",
    "Recovery",
    "Form Check",
  ];

  const taskTemplates = [
    "Send program update to {name}",
    "Check-in with {name} (no reply)",
    "Upload form videos for {name}",
    "Schedule {name} reassessment",
    "Invoice {name} for package",
    "Update notes after today’s session ({name})",
    "Confirm next week availability ({name})",
  ];

  const winTemplates = [
    "{name} hit a new PR (+{n} lbs)",
    "{name} completed all workouts this week",
    "{name} improved mile time by {n}s",
    "{name} increased consistency (4/4 sessions)",
  ];

  const flagTemplates = [
    "{name} plateaued for {n} weeks",
    "{name} missed {n} sessions this month",
    "{name} hasn’t checked-in for {n} days",
    "{name} reported low energy this week",
  ];

  // Clients
  const clientCount = randInt(10, 22);
  const clients = Array.from({ length: clientCount }, (_, i) => {
    const name = `${pick(firstNames)} ${pick(lastNames)}`;
    return {
      id: i + 1,
      name,
      color: CLIENT_COLORS[i % CLIENT_COLORS.length],
      hourlyRate: randInt(70, 120),
    };
  });

  // Sessions: generate a mix of upcoming today + completed earlier this month
  const sessions = [];
  const upcomingTodayCount = randInt(3, 8);

  // Upcoming today: within next 6–10 hours, spaced out
  const baseHour = clamp(new Date().getHours(), 7, 14);
  for (let i = 0; i < upcomingTodayCount; i++) {
    const client = pick(clients);
    const hour = clamp(baseHour + i, 7, 20);
    const minute = pick([0, 15, 30, 45]);
    const start = new Date();
    start.setHours(hour, minute, 0, 0);

    const durationMin = pick([30, 45, 60]);
    const price = Math.round((client.hourlyRate * durationMin) / 60);

    sessions.push({
      id: `up-${i}-${client.id}`,
      clientId: client.id,
      title: pick(sessionTitles),
      startISO: start.getTime(),
      durationMin,
      status: "upcoming",
      price,
    });
  }

  // Completed this month: random days since month start
  const completedCount = randInt(12, 45);
  const daysInMonthSoFar = Math.max(
    1,
    Math.floor((now - mStart) / (24 * 60 * 60 * 1000)),
  );
  for (let i = 0; i < completedCount; i++) {
    const client = pick(clients);
    const dayOffset = randInt(0, clamp(daysInMonthSoFar - 1, 0, 27));
    const start = new Date(mStart + dayOffset * 24 * 60 * 60 * 1000);
    start.setHours(randInt(7, 20), pick([0, 15, 30, 45]), 0, 0);

    const durationMin = pick([30, 45, 60]);
    const price = Math.round((client.hourlyRate * durationMin) / 60);

    sessions.push({
      id: `done-${i}-${client.id}`,
      clientId: client.id,
      title: pick(sessionTitles),
      startISO: start.getTime(),
      durationMin,
      status: "completed",
      price,
    });
  }

  // Tasks (top 5)
  const tasks = Array.from({ length: 8 }, (_, i) => {
    const client = pick(clients);
    const template = pick(taskTemplates);
    const label = template.replace("{name}", client.name);
    const priority = pick(["High", "High", "Medium", "Medium", "Low"]); // weighted
    const due = pick(["Today", "Tomorrow", "This week"]);
    return { id: `t-${i}`, label, priority, due };
  });

  // Progress signals (wins + flags)
  const signals = Array.from({ length: 4 }, (_, i) => {
    const client = pick(clients);
    const type = pick(["Win", "Win", "Flag"]); // weighted
    const template = type === "Win" ? pick(winTemplates) : pick(flagTemplates);
    const n = type === "Win" ? randInt(5, 30) : randInt(2, 14);
    const message = template
      .replace("{name}", client.name)
      .replace("{n}", String(n));
    return { id: `p-${i}`, type, message };
  });

  return { clients, sessions, tasks, signals };
}

/* ---------------- Component ---------------- */

export default function CommandCenter() {
  // generates fresh mock data per refresh (and stays stable per render)
  const { clients, sessions, tasks, signals } = useMemo(
    () => generateMockData(),
    [],
  );

  const now = Date.now();
  const sixHoursFromNow = now + 6 * 60 * 60 * 1000;
  const mStart = startOfMonth();

  const todaysSessions = sessions.filter((s) => isSameDay(s.startISO, now));
  const upcomingNext6 = todaysSessions
    .filter((s) => s.startISO >= now && s.startISO <= sixHoursFromNow)
    .sort((a, b) => a.startISO - b.startISO);

  const upcomingCount = todaysSessions.filter(
    (s) => s.status === "upcoming",
  ).length;

  // Revenue: completed sessions in current month
  const mtdRevenue = sessions
    .filter((s) => s.status === "completed" && s.startISO >= mStart)
    .reduce((sum, s) => sum + Number(s.price || 0), 0);

  // Needs attention: no session in last 7 days (any status)
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  const needsAttention = clients.filter((c) => {
    const last = sessions
      .filter((s) => s.clientId === c.id)
      .sort((a, b) => b.startISO - a.startISO)[0];
    return !last || last.startISO < sevenDaysAgo;
  }).length;

  // Revenue breakdown by client (MTD)
  const revenueByClient = clients
    .map((c) => {
      const revenue = sessions
        .filter(
          (s) =>
            s.clientId === c.id &&
            s.status === "completed" &&
            s.startISO >= mStart,
        )
        .reduce((sum, s) => sum + Number(s.price || 0), 0);

      const completed = sessions.filter(
        (s) =>
          s.clientId === c.id &&
          s.status === "completed" &&
          s.startISO >= mStart,
      ).length;

      return { ...c, revenue, completed };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10); // show top 10

  const topTasks = tasks.slice(0, 5);

  const getClient = (clientId) =>
    clients.find((c) => String(c.id) === String(clientId));

  return (
    <Layout>
      <div className="pageHead">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <h1 className="pageTitle" style={{ margin: 0 }}>
              Command Center
            </h1>

            <span className="ccBadge isPro">PRO</span>
          </div>

          <p className="muted">
            Today at a glance • priorities • revenue • progress
          </p>
        </div>

        <div className="pageActions">
          <button className="btnPrimary">+ Quick Session</button>
          <button className="btnGhost">Add Reminder</button>
        </div>
      </div>

      {/* Stat Row */}
      <section className="ccStats">
        <div className="panel statCard">
          <div className="statLabel">Today’s Sessions</div>
          <div className="statValue">{todaysSessions.length}</div>
          <div className="statMeta muted">{upcomingCount} upcoming</div>
        </div>

        <div className="panel statCard">
          <div className="statLabel">Active Clients</div>
          <div className="statValue">{clients.length}</div>
          <div className="statMeta muted">current roster</div>
        </div>

        <div className="panel statCard">
          <div className="statLabel">Revenue (MTD)</div>
          <div className="statValue">
            {mtdRevenue.toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
            })}
          </div>
          <div className="statMeta muted">completed sessions</div>
        </div>

        <div className="panel statCard">
          <div className="statLabel">Needs Attention</div>
          <div className="statValue">{needsAttention}</div>
          <div className="statMeta muted">no session in 7+ days</div>
        </div>
      </section>

      {/* Main Grid */}
      <section className="ccGrid">
        <div className="panel ccWide">
          <div className="panelHeaderRow">
            <h2>Today’s Schedule</h2>
            <span className="muted">Next 6 hours</span>
          </div>

          {upcomingNext6.length === 0 ? (
            <div className="ccPlaceholder muted">
              No upcoming sessions in the next 6 hours.
            </div>
          ) : (
            <ul className="ccList">
              {upcomingNext6.map((s) => {
                const c = getClient(s.clientId);
                return (
                  <li key={s.id} className="ccListItem">
                    <span className="ccDot" style={{ background: c?.color }} />
                    <div className="ccListMain">
                      <div className="ccListTop">
                        <strong>{c?.name}</strong>
                        <span className="muted">• {s.title}</span>
                      </div>
                      <div className="muted">
                        {fmtTime(s.startISO)} • {s.durationMin} min •{" "}
                        {Number(s.price || 0).toLocaleString("en-US", {
                          style: "currency",
                          currency: "USD",
                        })}
                      </div>
                    </div>
                    <span className="ccPill">Upcoming</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="panel">
          <div className="panelHeaderRow">
            <h2>Priority Tasks</h2>
            <span className="muted">Top 5</span>
          </div>

          <ul className="ccList">
            {topTasks.map((t) => (
              <li key={t.id} className="ccListItem">
                <div className="ccListMain">
                  <div className="ccListTop">
                    <strong>{t.label}</strong>
                  </div>
                  <div className="muted">{t.due}</div>
                </div>
                <span
                  className={`ccPill ${t.priority === "High" ? "isHigh" : ""}`}
                >
                  {t.priority}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <div className="panelHeaderRow">
            <h2>Progress Signals</h2>
            <span className="muted">This week</span>
          </div>

          <ul className="ccList">
            {signals.map((p) => (
              <li key={p.id} className="ccListItem">
                <span
                  className={`ccBadge ${p.type === "Flag" ? "isFlag" : "isWin"}`}
                >
                  {p.type}
                </span>
                <div className="ccListMain">
                  <div className="ccListTop">
                    <strong>{p.message}</strong>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel ccWide">
          <div className="panelHeaderRow">
            <h2>Revenue Breakdown</h2>
            <span className="muted">Top clients (MTD)</span>
          </div>

          <div className="ccTableWrap">
            <table className="ccTable">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Completed</th>
                  <th style={{ textAlign: "right" }}>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {revenueByClient.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="ccClientCell">
                        <span
                          className="ccDot"
                          style={{ background: c.color }}
                        />
                        <span>{c.name}</span>
                      </div>
                    </td>
                    <td className="muted">{c.completed}</td>
                    <td style={{ textAlign: "right", fontWeight: 800 }}>
                      {c.revenue.toLocaleString("en-US", {
                        style: "currency",
                        currency: "USD",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="muted" style={{ marginTop: 10 }}>
            *Mock values auto-generated per refresh.
          </div>
        </div>
      </section>
    </Layout>
  );
}
