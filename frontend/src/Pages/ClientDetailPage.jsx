import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Layout from "../components/Layout";
import { apiGet, apiPatch, apiPost } from "../api";
import ClientProgressList from "../components/ClientProgressList";

function ClientDetailPage() {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [workouts, setWorkouts] = useState([]);

  const [notes, setNotes] = useState();
  const [loading, setLoading] = useState(true);

  const [goals, setGoals] = useState([]);
  const [newGoal, setNewGoal] = useState("");

  useEffect(() => {
    const loadClient = async () => {
      try {
        // client details
        const clientData = await apiGet(`/api/clients/${id}`);
        setClient(clientData);
        setNotes(clientData.notes);

        // workouts (backend doesn’t support filtering yet)
        const allWorkouts = await apiGet("/api/workouts");
        const filtered = allWorkouts.filter(
          (w) => String(w.client_id) === String(id),
        );
        setWorkouts(filtered);
        // goals (backend doesn’t support filtering yet)
        const allGoals = await apiGet("/api/goals");
        const found = allGoals.filter(
          (g) => String(g.client_id) === String(id),
        );
        setGoals(found);
      } catch (err) {
        console.error("Failed to load client page data", err);
      } finally {
        setLoading(false);
      }
    };

    loadClient();
  }, [id]);

  const updateText = async () => {
    try {
      await apiPatch(`/api/clients/${id}`, { notes: notes });
    } catch (error) {
      console.log(error);
    }
  };

  async function addGoal() {
    if (newGoal.trim() === "") return;

    try {
      const createdGoal = await apiPost("/api/goals", {
        goal_type: newGoal,
        client_id: id,
      });

      setGoals((goals) => [...goals, createdGoal]);
      setNewGoal("");
    } catch (error) {
      console.error("Failed to create goal:", error);
    }
  }

  const handleChange = (e) => {
    setNotes(e.target.value);
  };

  function handleSubmit(e) {
    e.preventDefault();
    addGoal();
  }

  function handleGoalUpdate(e) {
    setNewGoal(e.target.value);
  }

  return (
    <Layout>
      {loading ? (
        <p className="muted">Loading client…</p>
      ) : !client ? (
        <p className="muted">Client not found.</p>
      ) : (
        <>
          <h1>{client.name}</h1>

          <div className="clientGrid">
            {/* PROGRESS PANEL */}
            <ClientProgressList
              goals={goals}
              newGoal={newGoal}
              handleGoalUpdate={handleGoalUpdate}
              handleSubmit={handleSubmit}
            />

            {/* WORKOUTS PANEL */}
            <section className="panel">
              <div className="panelHeader">
                <h2>Workouts</h2>
              </div>

              {workouts.length === 0 ? (
                <p className="muted">No workouts yet.</p>
              ) : (
                <ul className="list">
                  {workouts.map((w) => (
                    <li key={w.workout_id} className="listItem">
                      {w.description}
                    </li>
                  ))}
                </ul>
              )}

              <button type="button" className="btn">
                Add a workout
              </button>
            </section>

            {/* NOTES PANEL */}
            <section className="panel">
              <div className="panelHeader">
                <h2>Notes</h2>
              </div>
              {/* alter textarea className and CSS styling  */}
              <textarea
                className="listItem"
                value={notes ?? ""}
                placeholder="Notes display/edit will go here (trainer-only notes)."
                onChange={handleChange}
                onBlur={updateText}
              ></textarea>
            </section>
          </div>
        </>
      )}
    </Layout>
  );
}

export default ClientDetailPage;
