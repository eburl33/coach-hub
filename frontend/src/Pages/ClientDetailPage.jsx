import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Layout from "../components/Layout";
import { apiGet, apiPatch } from "../api";

function ClientDetailPage() {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [workouts, setWorkouts] = useState([]);
  const [notes, setNotes] = useState();
  const [loading, setLoading] = useState(true);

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
      } catch (err) {
        console.error("Failed to load client page data", err);
      } finally {
        setLoading(false);
      }
    };

    loadClient();
  }, [id]);

  const updateText = async () => {
    // const [newNotes, setNewNotes] = useState();
    try {
      await apiPatch(`/api/clients/${id}`, { notes: notes });
    } catch (error) {
      console.log(error);
    }
  };

  const handleChange = (e) => {
    setNotes(e.target.value);
  };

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
            <section className="panel">
              <div className="panelHeader">
                <h2>Progress</h2>
              </div>

              <p className="muted">
                Progress tracker UI goes here (weight, squat, bench, mile, etc.)
              </p>

              {/* placeholders for wireframe */}
              <div className="progressRows">
                <div className="progressRow">Weight Goal (placeholder)</div>
                <div className="progressRow">Bench Goal (placeholder)</div>
                <div className="progressRow">Squat Goal (placeholder)</div>
                <div className="progressRow">Mile Goal (placeholder)</div>
              </div>
            </section>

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
                value={
                  !notes === "" ? (
                    <p className="muted">
                      Notes display/edit will go here (trainer-only notes).
                    </p>
                  ) : (
                    notes
                  )
                }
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
