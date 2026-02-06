import os
import httpx
from fastapi import FastAPI, HTTPException, Query
from dotenv import load_dotenv
from pathlib import Path
from datetime import date, datetime, timedelta
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import db
from schemas import (
    ClientOut,
    TrainerOut,
    WorkoutOut,
    CreateClient,
    CreateTrainer,
    CreateWorkout,
    DeleteStatus,
    UpdateClient,
    UpdateTrainer,
    UpdateWorkout,
    CreateTask,
    TaskOut,
    UpdateTask,
    GoalOut,
    CreateGoal,
    UpdateGoal,
    AppointmentOut,
    CreateAppointment,
    UpdateAppointment,
    AvailabilityOut,
    CreateAvailability,
    UpdateAvailability,
    WeeklyAvailabilityIn,
    NinjaExerciseIn,
)

load_dotenv(Path(__file__).resolve().parent / ".env")


app = FastAPI()

API_URL = os.getenv("EXTERNAL_BASE_URL")
API_KEY = os.getenv("API_NINJAS_API_KEY")

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/external/exercises")
async def get_exercises(
    muscle: str | None = None,
    difficulty: str | None = None,
    equipment: str | None = None,
    type: str | None = None,
    limit: int = Query(6, ge=1, le=50),
):
    if not API_URL or not API_KEY:
        raise HTTPException(status_code=500, detail="Missing API config in backend env")

    params = {}
    if muscle:
        params["muscle"] = muscle
    if difficulty:
        params["difficulty"] = difficulty
    if equipment:
        params["equipment"] = equipment
    if type:
        params["type"] = type

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                API_URL,
                params=params,
                headers={"X-Api-Key": API_KEY, "Accept": "application/json"},
            )
        if resp.status_code >= 400:
            try:
                detail = resp.json()
            except ValueError:
                detail = resp.text
            raise HTTPException(status_code=resp.status_code, detail=detail)
        try:
            data = resp.json()
        except ValueError:
            raise HTTPException(
                status_code=502,
                detail=f"External API returned non-JSON: {resp.text[:200]}",
            )

        return data[:limit] if isinstance(data, list) else data

    except httpx.RequestError as e:
        raise HTTPException(
            status_code=502, detail=f"External API network error: {str(e)}"
        )

    except Exception as e:
        raise HTTPException(
            status_code=502, detail=f"External API request failed: {str(e)}"
        )


# get all clients
@app.get("/api/clients")
def get_all_clients_endpoint() -> list[ClientOut]:
    return db.get_all_clients()


# get all trainers
@app.get("/api/trainers")
def get_all_trainers_endpoint() -> list[TrainerOut]:
    return db.get_all_trainers()


# get all workouts
@app.get("/api/workouts")
def get_all_workouts_endpoint() -> list[WorkoutOut]:
    return db.get_all_workouts()


# get all goals
@app.get("/api/goals")
def get_all_goals_endpoint() -> list[GoalOut]:
    return db.get_all_goals()


# get all appointments
@app.get("/api/appointments")
def get_all_appointments_endpoint() -> list[AppointmentOut]:
    return db.get_all_appointments()


# get appointments by date range
@app.get("/api/appointments/range")
def get_appointments_by_date_range(
    day: date | None = Query(default=None),
    start: date | None = Query(default=None),
    end: date | None = Query(default=None),
    trainer_id: int | None = Query(default=None),
) -> list[AppointmentOut]:

    if day is None and (start is None or end is None):
        raise HTTPException(
            status_code=400,
            detail="Provide either day=YYYY-MM-DD or start=YYYY-MM-DD&end=YYYY-MM-DD",
        )
    if day is not None and (start is not None or end is not None):
        raise HTTPException(
            status_code=400, detail="Use either day OR start/end, not both"
        )
    if day is not None:
        range_start = datetime.combine(day, datetime.min.time())
        range_end = range_start + timedelta(days=1)
    else:
        assert start is not None
        assert end is not None

        range_start = datetime.combine(start, datetime.min.time())
        range_end = datetime.combine(end, datetime.min.time()) + timedelta(days=1)

    return db.get_appointments_by_date_range(
        range_start, range_end, trainer_id=trainer_id
    )


# get all availabilities
@app.get("/api/availabilities")
def get_all_availabilities_endpoint(
    trainer_id: Optional[int] = None,
) -> list[AvailabilityOut]:
    return db.get_all_availabilities(trainer_id=trainer_id)


# get client
@app.get("/api/clients/{client_id}")
def get_client_endpoint(client_id: int) -> ClientOut:
    client = db.get_client(client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return client


# get trainer
@app.get("/api/trainers/{trainer_id}")
def get_trainer_endpoint(trainer_id: int) -> TrainerOut:
    trainer = db.get_trainer(trainer_id)
    if not trainer:
        raise HTTPException(status_code=404, detail="Trainer not found")
    return trainer


# get workout
@app.get("/api/workouts/{workout_id}")
def get_workout_endpoint(workout_id: int) -> WorkoutOut:
    workout = db.get_workout(workout_id)
    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    return workout


# get goal
@app.get("/api/goals/{goal_id}")
def get_goal_endpoint(goal_id: int) -> GoalOut:
    goal = db.get_goal(goal_id)
    if not goal:
        raise HTTPException(status_code=404, detail="goal not found")
    return goal


# get availability
@app.get("/api/availabilities/{availability_id}")
def get_availability_endpoint(availability_id: int) -> AvailabilityOut:
    availability = db.get_availability(availability_id)
    if not availability:
        raise HTTPException(status_code=404, detail="availability not found")
    return availability


# create client
@app.post("/api/clients")
def create_client_endpoint(client: CreateClient) -> ClientOut:
    client_in = db.create_client(client)
    if not client_in:
        raise HTTPException(status_code=400, detail="Failed to create client")
    return client_in


# create trainer
@app.post("/api/trainers")
def create_trainer_endpoint(trainer: CreateTrainer) -> TrainerOut:
    trainer_in = db.create_trainer(trainer)
    if not trainer_in:
        raise HTTPException(status_code=400, detail="Failed to create trainer")
    return trainer_in


# create workout
@app.post("/api/workouts")
def create_workout_endpoint(workout: CreateWorkout) -> WorkoutOut:
    workout_in = db.create_workout(workout)
    if not workout_in:
        raise HTTPException(status_code=400, detail="Failed to create workout")
    return workout_in


def exercise_to_workout(ex: NinjaExerciseIn, client_id: int) -> CreateWorkout:
    return CreateWorkout(
        name=ex.name,
        muscle=ex.muscle,
        difficulty=ex.difficulty,
        type=ex.type,
        instructions=ex.instructions,
        description=ex.name,
        client_id=client_id,
    )


# adding api exercise to workouts
@app.post("/api/clients/{client_id}/workouts/from-exercise")
def add_workout_from_exercise_endpoint(
    client_id: int, ex: NinjaExerciseIn
) -> WorkoutOut:
    workout = exercise_to_workout(ex, client_id)
    workout_in = db.create_workout(workout)
    if not workout_in:
        raise HTTPException(status_code=400, detail="Failed to create workout")
    return workout_in


# create goal
@app.post("/api/goals")
def create_goal_endpoint(goal: CreateGoal) -> GoalOut:
    goal_in = db.create_goal(goal)
    if not goal_in:
        raise HTTPException(status_code=400, detail="Failed to create goal")
    return goal_in


# create appointment
@app.post("/api/appointments")
def create_appointment_endpoint(payload: CreateAppointment) -> AppointmentOut:
    if payload.end_at <= payload.start_at:
        raise HTTPException(status_code=400, detail="End time must be after start time")
    appointment_in = db.create_appointment(payload)
    return appointment_in


# create availability
@app.post("/api/availabilities")
def create_availability_endpoint(payload: CreateAvailability) -> AvailabilityOut:
    if payload.end_time <= payload.start_time:
        raise HTTPException(status_code=400, detail="End time must be after start time")
    availability_in = db.create_availability(payload)
    return availability_in


# delete client
@app.delete("/api/clients/{client_id}")
def delete_client_endpoint(client_id: int) -> DeleteStatus:
    client = db.delete_client(client_id=client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return client


# delete trainer
@app.delete("/api/trainers/{trainer_id}")
def delete_trainer_endpoint(trainer_id: int) -> DeleteStatus:
    trainer = db.delete_trainer(trainer_id=trainer_id)
    if not trainer:
        raise HTTPException(status_code=404, detail="Trainer not found")
    return trainer


# delete workout
@app.delete("/api/workouts/{workout_id}")
def delete_workout_endpoint(workout_id: int) -> DeleteStatus:
    workout = db.delete_workout(workout_id=workout_id)
    if not workout:
        raise HTTPException(status_code=404, detail="Workout not found")
    return workout


# delete goal
@app.delete("/api/goals/{goal_id}")
def delete_goal_endpoint(goal_id: int) -> DeleteStatus:
    goal = db.delete_goal(goal_id=goal_id)
    if not goal:
        raise HTTPException(status_code=404, detail="goal not found")
    return goal


# delete appointment
@app.delete("/api/appointments/{appointment_id}")
def delete_appointment_endpoint(appointment_id: int) -> DeleteStatus:
    appointment = db.delete_appointment(appointment_id=appointment_id)
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appointment


# update client
@app.patch("/api/clients/{client_id}")
def update_client_endpoint(client_id: int, update_client: UpdateClient) -> ClientOut:
    updated = db.update_client(client_id=client_id, update_client=update_client)
    if not updated:
        raise HTTPException(status_code=404, detail="Client not found")
    return updated


# update trainer
@app.patch("/api/trainers/{trainer_id}")
def update_trainer_endpoint(
    trainer_id: int, update_trainer: UpdateTrainer
) -> TrainerOut:
    updated = db.update_trainer(trainer_id=trainer_id, update_trainer=update_trainer)
    if not updated:
        raise HTTPException(status_code=404, detail="Trainer not found")
    return updated


# update workout
@app.patch("/api/workouts/{workout_id}")
def update_workout_endpoint(
    workout_id: int, update_workout: UpdateWorkout
) -> WorkoutOut:
    updated = db.update_workout(workout_id=workout_id, update_workout=update_workout)
    if not updated:
        raise HTTPException(status_code=404, detail="Workout not found")
    return updated


# update goal
@app.patch("/api/goals/{goal_id}")
def update_goal_endpoint(goal_id: int, update_goal: UpdateGoal) -> GoalOut:
    updated = db.update_goal(goal_id=goal_id, update_goal=update_goal)
    if not updated:
        raise HTTPException(status_code=404, detail="goal not found")
    return updated


# update appointment
@app.patch("/api/appointments/{appointment_id}")
def update_appointment_endpoint(
    appointment_id: int, payload: UpdateAppointment
) -> AppointmentOut:
    try:
        updated = db.update_appointment(
            appointment_id=appointment_id, update_appointment=payload
        )
    except ValueError:
        raise HTTPException(status_code=400, detail="End time must be after start time")
    if not updated:
        raise HTTPException(status_code=404, detail="appointment not found")
    return updated


# update availability
@app.patch("/api/availabilities/{availability_id}")
def update_availability_endpoint(
    availability_id: int, payload: UpdateAvailability
) -> AvailabilityOut:
    updated = db.update_availability(
        availability_id=availability_id, update_availability=payload
    )
    if not updated:
        raise HTTPException(status_code=404, detail="availabilty not found")
    return updated


# update availability by week
@app.put("/api/trainers/{trainer_id}/availabilities")
def replace_weekly_availability_endpoint(
    trainer_id: int, payload: WeeklyAvailabilityIn
) -> list[AvailabilityOut]:
    return db.replace_weekly_availability(trainer_id=trainer_id, ranges=payload.ranges)


# get all tasks
@app.get("/api/tasks")
def get_all_tasks_endpoint() -> list[TaskOut]:
    return db.get_all_tasks()


# get task
@app.get("/api/tasks/{task_id}")
def get_task_endpoint(task_id: int) -> TaskOut:
    task = db.get_task(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="task not found")
    return task


# create task
@app.post("/api/tasks")
def create_task_endpoint(task: CreateTask) -> TaskOut:
    task_in = db.create_task(task)
    if not task_in:
        raise HTTPException(status_code=400, detail="Failed to create task")
    return task_in


# delete task
@app.delete("/api/tasks/{task_id}")
def delete_task_endpoint(task_id: int) -> DeleteStatus:
    task = db.delete_task(task_id=task_id)
    if not task:
        raise HTTPException(status_code=404, detail="task not found")
    return task


# update task
@app.patch("/api/tasks/{task_id}")
def update_task_endpoint(task_id: int, update_task: UpdateTask) -> TaskOut:
    updated = db.update_task(task_id=task_id, update_task=update_task)
    if not updated:
        raise HTTPException(status_code=404, detail="task not found")
    return updated
