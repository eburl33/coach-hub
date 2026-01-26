from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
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
    UpdateGoal
)

app = FastAPI()

origins = ["http://localhost:5173", "http://localhost:8000"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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


# create client
@app.post("/api/clients")
def create_client_endpoint(client: CreateClient) -> ClientOut:
    client_in = db.create_client(client)
    if not client_in:
        raise HTTPException(status_code=404, detail="Failed to create client")
    return client_in


# create trainer
@app.post("/api/trainers")
def create_trainer_endpoint(trainer: CreateTrainer) -> TrainerOut:
    trainer_in = db.create_trainer(trainer)
    if not trainer_in:
        raise HTTPException(status_code=404, detail="Failed to create trainer")
    return trainer_in


# create workout
@app.post("/api/workouts")
def create_workout_endpoint(workout: CreateWorkout) -> WorkoutOut:
    workout_in = db.create_workout(workout)
    if not workout_in:
        raise HTTPException(status_code=404, detail="Failed to create workout")
    return workout_in


# create goal
@app.post("/api/goals")
def create_goal_endpoint(goal: CreateGoal) -> GoalOut:
    goal_in = db.create_goal(goal)
    if not goal_in:
        raise HTTPException(status_code=404, detail="Failed to create goal")
    return goal_in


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
def update_goal_endpoint(
    goal_id: int, update_goal: UpdateGoal
) -> GoalOut:
    updated = db.update_goal(goal_id=goal_id, update_goal=update_goal)
    if not updated:
        raise HTTPException(status_code=404, detail="goal not found")
    return updated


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
        raise HTTPException(status_code=404, detail="Failed to create task")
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
