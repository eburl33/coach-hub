from datetime import datetime, time
from pydantic import BaseModel
from typing import Literal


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
    description: str | None = None
    name: str | None = None
    muscle: str | None = None
    difficulty: str | None = None
    equipment: str | None = None
    type: str | None = None
    instructions: str | None = None
    client_id: int
    created_at: datetime


class NinjaExerciseIn(BaseModel):
    name: str
    muscle: str | None = None
    difficulty: str | None = None
    equipment: str | None = None
    type: str | None = None
    instructions: str | None = None


class CreateClient(BaseModel):
    name: str
    email: str
    trainer_id: int | None = 1
    notes: str | None = None


class CreateTrainer(BaseModel):
    name: str
    email: str


class CreateWorkout(BaseModel):
    description: str | None = None
    name: str | None = None
    muscle: str | None = None
    difficulty: str | None = None
    equipment: str | None = None
    type: str | None = None
    instructions: str | None = None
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
    instructions: str | None = None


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


class AppointmentOut(BaseModel):
    appointment_id: int
    client_id: int
    trainer_id: int
    service_type: str | None = None
    start_at: datetime
    end_at: datetime
    status: str
    created_at: datetime
    updated_at: datetime


class CreateAppointment(BaseModel):
    client_id: int
    trainer_id: int
    service_type: str | None = None
    start_at: datetime | None = None
    end_at: datetime | None = None
    status: Literal["scheduled", "completed", "canceled"] | None = None


class UpdateAppointment(BaseModel):
    client_id: int | None = None
    trainer_id: int | None = None
    service_type: str | None = None
    start_at: datetime | None = None
    end_at: datetime | None = None
    status: Literal["scheduled", "completed", "canceled"] | None = None


class AvailabilityOut(BaseModel):
    availability_id: int
    trainer_id: int
    day_of_week: int
    start_time: time
    end_time: time


class CreateAvailability(BaseModel):
    trainer_id: int | None = 1
    day_of_week: int
    start_time: time
    end_time: time


class UpdateAvailability(BaseModel):
    trainer_id: int | None = None
    day_of_week: int | None = None
    start_time: time | None = None
    end_time: time | None = None


class AvailabilityRangeIn(BaseModel):
    day_of_week: int
    start_time: time
    end_time: time


class WeeklyAvailabilityIn(BaseModel):
    ranges: list[AvailabilityRangeIn]
