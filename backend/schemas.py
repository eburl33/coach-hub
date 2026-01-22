from datetime import datetime
from pydantic import BaseModel


class ClientOut(BaseModel):
    client_id: int
    name: str
    email: str
    trainer_id: int
    notes: str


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
    trainer_id: int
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
