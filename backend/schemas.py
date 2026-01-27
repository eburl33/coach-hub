from datetime import datetime
from pydantic import BaseModel


class ClientOut(BaseModel):
    client_id: int
    name: str
    email: str
    trainer_id: int
    notes: str | None = None


class TrainerOut(BaseModel):
    trainer_id: int
    name: str
    email: str


class WorkoutOut(BaseModel):
    workout_id: int
    description: str
    client_id: int
    created_at: datetime


class CreateClient(BaseModel):
    name: str
    email: str
    trainer_id: int | None = 1
    notes: str | None = None


class CreateTrainer(BaseModel):
    name: str
    email: str


class CreateWorkout(BaseModel):
    description: str
    client_id: int


class DeleteStatus(BaseModel):
    success: bool


class UpdateClient(BaseModel):
    name: str | None = None
    email: str | None = None
    trainer_id: int | None = None
    notes: str | None = None


class UpdateTrainer(BaseModel):
    name: str | None = None
    email: str | None = None


class UpdateWorkout(BaseModel):
    description: str | None = None


class TaskOut(BaseModel):
    task_id: int
    description: str
    is_complete: bool


class CreateTask(BaseModel):
    description: str
    is_complete: bool = False


class UpdateTask(BaseModel):
    description: str | None = None
    is_complete: bool | None = None


class GoalOut(BaseModel):
    goal_id: int
    goal_type: str
    starting_value: int
    current_value: int
    goal_value: int
    client_id: int
    created_at: datetime


class CreateGoal(BaseModel):
    goal_type: str
    starting_value: int
    current_value: int
    goal_value: int
    client_id: int


class UpdateGoal(BaseModel):
    goal_type: str | None = None
    starting_value: int | None = None
    current_value: int | None = None
    goal_value: int | None = None
