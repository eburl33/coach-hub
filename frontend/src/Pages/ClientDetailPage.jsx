import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Layout from "../layouts/AppLayout";
import { apiGet, apiPatch, apiPost } from "../utils/api";
import ClientProgressList from "../components/clientdetails/ClientProgressList";
import ClientNotes from "../components/clientdetails/ClientNotes";
import ClientWorkouts from "../components/clientdetails/ClientWorkouts";

import Avatar from "@mui/material/Avatar";
import ExerciseFinder from "../components/ExerciseFinder";

function ClientDetailPage() {
  const { id } = useParams();

  const [client, setClient] = useState(null);

  const [workouts, setWorkouts] = useState([]);
  const [description, setDescription] = useState("");

  const [notes, setNotes] = useState();
  const [loading, setLoading] = useState(true);
  const [isGoalCreateModalOpen, setIsGoalCreateModalOpen] = useState(false);
  const [isGoalUpdateModalOpen, setIsGoalUpdateModalOpen] = useState(false);
  const [isWorkoutInstructionsModalOpen, setIsWorkoutInstructionsModalOpen] =
    useState(false);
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
        const filteredWorkouts = allWorkouts.filter(
          (w) => String(w.client_id) === String(id),
        );
        setWorkouts(filteredWorkouts);

        // goals (backend doesn’t support filtering yet)
        const allGoals = await apiGet("/api/goals");
        const foundGoals = allGoals.filter(
          (g) => String(g.client_id) === String(id),
        );
        setGoals(foundGoals);
      } catch (err) {
        console.error("Failed to load client page data", err);
      } finally {
        setLoading(false);
      }
    };

    loadClient();
  }, [id]);

  async function addNewWorkout(e) {
    e.preventDefault();
    if (!description.trim()) return;

    const created = await apiPost("/api/workouts", {
      description,
      client_id: id,
    });

    setWorkouts((prev) => [created, ...prev]);
    setDescription("");
  }

  async function refreshWorkouts() {
    try {
      const allWorkouts = await apiGet(`/api/workouts`);
      if (!Array.isArray(allWorkouts)) {
        console.warn("Expected array from /api/workouts, got:", allWorkouts);
        return;
      }
      const filtered = allWorkouts.filter(
        (w) => String(w.client_id) === String(id),
      );
      setWorkouts(filtered);
    } catch (error) {
      console.error("Failed to refresh workouts", error);
    }
  }
  function onWorkoutCreated(created) {
    setWorkouts((prev) => [created, ...prev]);
  }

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

  const handleNoteChange = (e) => {
    setNotes(e.target.value);
  };

  function handleGoalSubmit(e) {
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
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <h1>{client.name}</h1>
            <div
              style={{
                borderRadius: "50%",
                background: "rgba(255,255,255,0.92)",
                backdropFilter: "blur(8px)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "translateX(-100px)",
              }}
            >
              <Avatar
                sx={{
                  width: 125,
                  height: 125,
                  border: "3px solid rgba(255,255,255,0.95)",
                  boxShadow: "0 10px 18px rgba(16,24,40,0.18)",
                }}
                src={`https://robohash.org/${encodeURIComponent(client.name)}.png`}
              />
            </div>
          </div>

          <div className="clientGrid">
            {/* LEFT */}
            <div className="clientGoalsCol">
              <ClientProgressList
                goals={goals}
                newGoal={newGoal}
                handleGoalUpdate={handleGoalUpdate}
                handleSubmit={handleGoalSubmit}
                setGoals={setGoals}
                isGoalCreateModalOpen={isGoalCreateModalOpen}
                setIsGoalCreateModalOpen={setIsGoalCreateModalOpen}
                isGoalUpdateModalOpen={isGoalUpdateModalOpen}
                setIsGoalUpdateModalOpen={setIsGoalUpdateModalOpen}
                isWorkoutInstructionsModalOpen={isWorkoutInstructionsModalOpen}
                setIsWorkoutInstructionsModalOpen={
                  setIsWorkoutInstructionsModalOpen
                }
              />
            </div>

            {/* RIGHT */}
            <div className="clientRightCol">
              <ClientWorkouts
                workouts={workouts}
                setWorkouts={setWorkouts}
                description={description}
                setDescription={setDescription}
                addNewWorkout={addNewWorkout}
                isWorkoutInstructionsModalOpen={isWorkoutInstructionsModalOpen}
                setIsWorkoutInstructionsModalOpen={
                  setIsWorkoutInstructionsModalOpen
                }
              />

              <ClientNotes
                notes={notes}
                handleChange={handleNoteChange}
                updateText={updateText}
              />
            </div>
          </div>

          {/* FULL WIDTH: Quick Workout Builder (same as Dashboard) */}
          <section className="workoutPanelWrap">
            <div className="panel workoutPanel quickWorkoutBuilder">
              <ExerciseFinder
                id={id}
                onWorkoutCreated={onWorkoutCreated}
                refreshWorkouts={refreshWorkouts}
              />
            </div>
          </section>
        </>
      )}
    </Layout>
  );
}

export default ClientDetailPage;
