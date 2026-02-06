from datetime import datetime, time
from sqlalchemy import create_engine, delete, select, func, CheckConstraint
from sqlalchemy.orm import sessionmaker, DeclarativeBase, Mapped, mapped_column
from typing import Optional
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
    TaskOut,
    CreateTask,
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
    AvailabilityRangeIn,
)

DATABASE_URL = "postgresql+psycopg://postgres:postgres@localhost:5432/coachhub"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(engine)


class Base(DeclarativeBase):
    pass


class DBClient(Base):
    __tablename__ = "clients"
    client_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column()
    email: Mapped[str] = mapped_column()
    trainer_id: Mapped[int] = mapped_column()
    notes: Mapped[str] = mapped_column()


class DBTrainer(Base):
    __tablename__ = "trainers"
    trainer_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column()
    email: Mapped[str] = mapped_column()


class DBWorkout(Base):
    __tablename__ = "workouts"
    workout_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    description: Mapped[str | None] = mapped_column()
    name: Mapped[str | None] = mapped_column()
    muscle: Mapped[str | None] = mapped_column()
    difficulty: Mapped[str | None] = mapped_column()
    equipment: Mapped[str | None] = mapped_column()
    type: Mapped[str | None] = mapped_column()
    instructions: Mapped[str | None] = mapped_column()
    client_id: Mapped[int] = mapped_column()
    created_at: Mapped[datetime] = mapped_column(
        server_default=func.now(), nullable=False
    )


class DBTask(Base):
    __tablename__ = "tasks"
    task_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    description: Mapped[str] = mapped_column()
    is_complete: Mapped[bool] = mapped_column()


class DBGoal(Base):
    __tablename__ = "goals"
    goal_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    goal_type: Mapped[str] = mapped_column()
    starting_value: Mapped[int] = mapped_column()
    current_value: Mapped[int] = mapped_column()
    goal_value: Mapped[int] = mapped_column()
    client_id: Mapped[int] = mapped_column()
    created_at: Mapped[datetime] = mapped_column(
        server_default=func.now(), nullable=False
    )


class DBAppointment(Base):
    __tablename__ = "appointments"
    appointment_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    client_id: Mapped[int] = mapped_column()
    trainer_id: Mapped[int] = mapped_column()
    service_type: Mapped[str | None] = mapped_column()
    start_at: Mapped[datetime] = mapped_column()
    end_at: Mapped[datetime] = mapped_column()
    status: Mapped[str] = mapped_column(default="scheduled")
    created_at: Mapped[datetime] = mapped_column(
        server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        server_default=func.now(), nullable=False
    )


class DBAvailability(Base):
    __tablename__ = "availabilities"
    availability_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    trainer_id: Mapped[int] = mapped_column()
    day_of_week: Mapped[int] = mapped_column(nullable=False)
    start_time: Mapped[time] = mapped_column(nullable=False)
    end_time: Mapped[time] = mapped_column(nullable=False)
    __table_args__ = (
        CheckConstraint("day_of_week BETWEEN 0 AND 6", name="chk_day_of_week"),
        CheckConstraint("end_time > start_time", name="chk_time_order"),
    )


def get_all_clients() -> list[ClientOut]:
    with SessionLocal() as db:
        stmt = select(DBClient).order_by(DBClient.name.asc())
        db_clients = db.scalars(stmt).all()
        clients = []
        for db_client in db_clients:
            clients.append(
                ClientOut(
                    client_id=db_client.client_id,
                    name=db_client.name,
                    email=db_client.email,
                    trainer_id=db_client.trainer_id,
                    notes=db_client.notes,
                )
            )
        return clients


def get_all_trainers() -> list[TrainerOut]:
    with SessionLocal() as db:
        stmt = select(DBTrainer)
        db_trainers = db.scalars(stmt).all()
        trainers = []
        for db_trainer in db_trainers:
            trainers.append(
                TrainerOut(
                    trainer_id=db_trainer.trainer_id,
                    name=db_trainer.name,
                    email=db_trainer.email,
                )
            )
        return trainers


def get_all_workouts() -> list[WorkoutOut]:
    with SessionLocal() as db:
        stmt = select(DBWorkout).order_by(DBWorkout.created_at.desc())
        db_workouts = db.scalars(stmt).all()
        workouts = []
        for db_workout in db_workouts:
            workouts.append(
                WorkoutOut(
                    workout_id=db_workout.workout_id,
                    description=db_workout.description,
                    name=getattr(db_workout, "name", None),
                    muscle=getattr(db_workout, "muscle", None),
                    difficulty=getattr(db_workout, "difficulty", None),
                    equipment=getattr(db_workout, "equipment", None),
                    type=getattr(db_workout, "type", None),
                    instructions=getattr(db_workout, "instructions", None),
                    client_id=db_workout.client_id,
                    created_at=db_workout.created_at,
                )
            )
        return workouts


def get_all_goals() -> list[GoalOut]:
    with SessionLocal() as db:
        stmt = select(DBGoal)
        db_goals = db.scalars(stmt).all()
        goals = []
        for db_goal in db_goals:
            goals.append(
                GoalOut(
                    goal_id=db_goal.goal_id,
                    goal_type=db_goal.goal_type,
                    starting_value=db_goal.starting_value,
                    current_value=db_goal.current_value,
                    goal_value=db_goal.goal_value,
                    client_id=db_goal.client_id,
                    created_at=db_goal.created_at,
                )
            )
        return goals


def get_all_appointments() -> list[AppointmentOut]:
    with SessionLocal() as db:
        stmt = select(DBAppointment)
        db_appointments = db.scalars(stmt).all()
        appointments = []
        for db_appointment in db_appointments:
            appointments.append(
                AppointmentOut(
                    appointment_id=db_appointment.appointment_id,
                    client_id=db_appointment.client_id,
                    trainer_id=db_appointment.trainer_id,
                    service_type=db_appointment.service_type,
                    start_at=db_appointment.start_at,
                    end_at=db_appointment.end_at,
                    status=db_appointment.status,
                    created_at=db_appointment.created_at,
                    updated_at=db_appointment.updated_at,
                )
            )
        return appointments


def get_appointments_by_date_range(
    start_at: datetime,
    end_at: datetime,
    trainer_id: int | None = None,
) -> list[AppointmentOut]:
    with SessionLocal() as db:
        stmt = select(DBAppointment).where(
            DBAppointment.start_at >= start_at, DBAppointment.start_at < end_at
        )
        if trainer_id is not None:
            stmt = stmt.where(DBAppointment.trainer_id == trainer_id)

        stmt = stmt.order_by(DBAppointment.start_at)
        db_apts = db.scalars(stmt).all()
        return [
            AppointmentOut(
                appointment_id=db_apt.appointment_id,
                client_id=db_apt.client_id,
                trainer_id=db_apt.trainer_id,
                service_type=db_apt.service_type,
                start_at=db_apt.start_at,
                end_at=db_apt.end_at,
                status=db_apt.status,
                created_at=db_apt.created_at,
                updated_at=db_apt.updated_at,
            )
            for db_apt in db_apts
        ]


def get_all_availabilities(trainer_id: Optional[int] = None) -> list[AvailabilityOut]:
    with SessionLocal() as db:
        stmt = select(DBAvailability)
        if trainer_id is not None:
            stmt = stmt.where(DBAvailability.trainer_id == trainer_id)

        stmt = stmt.order_by(DBAvailability.day_of_week, DBAvailability.start_time)
        rows = db.scalars(stmt).all()
        return [
            AvailabilityOut(
                availability_id=r.availability_id,
                trainer_id=r.trainer_id,
                day_of_week=r.day_of_week,
                start_time=r.start_time,
                end_time=r.end_time,
            )
            for r in rows
        ]


def get_client(client_id: int) -> ClientOut | None:
    with SessionLocal() as db:
        stmt = select(DBClient).where(DBClient.client_id == client_id)
        db_client = db.scalar(stmt)
        if db_client is None:
            return None
        client = ClientOut(
            client_id=db_client.client_id,
            name=db_client.name,
            email=db_client.email,
            trainer_id=db_client.trainer_id,
            notes=db_client.notes,
        )
        return client


def get_trainer(trainer_id: int) -> TrainerOut | None:
    with SessionLocal() as db:
        stmt = select(DBTrainer).where(DBTrainer.trainer_id == trainer_id)
        db_trainer = db.scalar(stmt)
        if db_trainer is None:
            return None
        trainer = TrainerOut(
            trainer_id=db_trainer.trainer_id,
            name=db_trainer.name,
            email=db_trainer.email,
        )
        return trainer


def get_workout(workout_id: int) -> WorkoutOut | None:
    with SessionLocal() as db:
        stmt = select(DBWorkout).where(DBWorkout.workout_id == workout_id)
        db_workout = db.scalar(stmt)
        if db_workout is None:
            return None
        workout = WorkoutOut(
            workout_id=db_workout.workout_id,
            description=db_workout.description,
            name=getattr(db_workout, "name", None),
            muscle=getattr(db_workout, "muscle", None),
            difficulty=getattr(db_workout, "difficulty", None),
            equipment=getattr(db_workout, "equipment", None),
            type=getattr(db_workout, "type", None),
            instructions=getattr(db_workout, "instructions", None),
            client_id=db_workout.client_id,
            created_at=db_workout.created_at,
        )

        return workout


def get_goal(goal_id: int) -> GoalOut | None:
    with SessionLocal() as db:
        stmt = select(DBGoal).where(DBGoal.goal_id == goal_id)
        db_goal = db.scalar(stmt)
        if db_goal is None:
            return None
        goal = GoalOut(
            goal_id=db_goal.goal_id,
            goal_type=db_goal.goal_type,
            starting_value=db_goal.starting_value,
            current_value=db_goal.current_value,
            goal_value=db_goal.goal_value,
            client_id=db_goal.client_id,
            created_at=db_goal.created_at,
        )
        return goal


def get_availability(availability_id: int) -> AvailabilityOut | None:
    with SessionLocal() as db:
        stmt = select(DBAvailability).where(
            DBAvailability.availability_id == availability_id
        )
        db_availability = db.scalar(stmt)
        if db_availability is None:
            return None
        availability = AvailabilityOut(
            availability_id=db_availability.availability_id,
            trainer_id=db_availability.trainer_id,
            day_of_week=db_availability.day_of_week,
            start_time=db_availability.start_time,
            end_time=db_availability.end_time,
        )
        return availability


def create_client(client: CreateClient) -> ClientOut:
    with SessionLocal() as db:
        db_client = DBClient(**client.model_dump())
        db.add(db_client)
        db.commit()
        db.refresh(db_client)
        client_out = ClientOut(
            client_id=db_client.client_id,
            name=db_client.name,
            email=db_client.email,
            trainer_id=db_client.trainer_id,
            notes=db_client.notes,
        )
    return client_out


def create_trainer(trainer: CreateTrainer) -> TrainerOut:
    with SessionLocal() as db:
        db_trainer = DBTrainer(**trainer.model_dump())
        db.add(db_trainer)
        db.commit()
        db.refresh(db_trainer)
        trainer_out = TrainerOut(
            trainer_id=db_trainer.trainer_id,
            name=db_trainer.name,
            email=db_trainer.email,
        )
    return trainer_out


def create_workout(workout: CreateWorkout) -> WorkoutOut:
    with SessionLocal() as db:
        db_workout = DBWorkout(**workout.model_dump())
        db.add(db_workout)
        db.commit()
        db.refresh(db_workout)
        workout_out = WorkoutOut(
            workout_id=db_workout.workout_id,
            description=db_workout.description,
            name=getattr(db_workout, "name", None),
            muscle=getattr(db_workout, "muscle", None),
            difficulty=getattr(db_workout, "difficulty", None),
            equipment=getattr(db_workout, "equipment", None),
            type=getattr(db_workout, "type", None),
            instructions=getattr(db_workout, "instructions", None),
            client_id=db_workout.client_id,
            created_at=db_workout.created_at,
        )

    return workout_out


def create_goal(goal: CreateGoal) -> GoalOut:
    with SessionLocal() as db:
        db_goal = DBGoal(**goal.model_dump())
        db.add(db_goal)
        db.commit()
        db.refresh(db_goal)
        goal_out = GoalOut(
            goal_id=db_goal.goal_id,
            goal_type=db_goal.goal_type,
            starting_value=db_goal.starting_value,
            current_value=db_goal.current_value,
            goal_value=db_goal.goal_value,
            client_id=db_goal.client_id,
            created_at=db_goal.created_at,
        )
    return goal_out


def create_appointment(payload: CreateAppointment) -> AppointmentOut:
    with SessionLocal() as db:
        db_appointment = DBAppointment(**payload.model_dump())
        db.add(db_appointment)
        db.commit()
        db.refresh(db_appointment)
        appointment_out = AppointmentOut(
            appointment_id=db_appointment.appointment_id,
            client_id=db_appointment.client_id,
            trainer_id=db_appointment.trainer_id,
            service_type=db_appointment.service_type,
            start_at=db_appointment.start_at,
            end_at=db_appointment.end_at,
            status=db_appointment.status,
            created_at=db_appointment.created_at,
            updated_at=db_appointment.updated_at,
        )
    return appointment_out


def create_availability(payload: CreateAvailability) -> AvailabilityOut:
    with SessionLocal() as db:
        db_availability = DBAvailability(**payload.model_dump())
        db.add(db_availability)
        db.commit()
        db.refresh(db_availability)
        availability_out = AvailabilityOut(
            availability_id=db_availability.availability_id,
            trainer_id=db_availability.trainer_id,
            day_of_week=db_availability.day_of_week,
            start_time=db_availability.start_time,
            end_time=db_availability.end_time,
        )
    return availability_out


def delete_client(client_id: int) -> DeleteStatus | None:
    with SessionLocal() as db:
        stmt = select(DBClient).where(DBClient.client_id == client_id)
        client = db.scalar(stmt)
        if not client:
            return None
        db.delete(client)
        db.commit()
        return DeleteStatus(success=True)


def delete_trainer(trainer_id: int) -> DeleteStatus | None:
    with SessionLocal() as db:
        stmt = select(DBTrainer).where(DBTrainer.trainer_id == trainer_id)
        trainer = db.scalar(stmt)
        if not trainer:
            return None
        db.delete(trainer)
        db.commit()
        return DeleteStatus(success=True)


def delete_workout(workout_id: int) -> DeleteStatus | None:
    with SessionLocal() as db:
        stmt = select(DBWorkout).where(DBWorkout.workout_id == workout_id)
        workout = db.scalar(stmt)
        if not workout:
            return None
        db.delete(workout)
        db.commit()
        return DeleteStatus(success=True)


def delete_goal(goal_id: int) -> DeleteStatus | None:
    with SessionLocal() as db:
        stmt = select(DBGoal).where(DBGoal.goal_id == goal_id)
        goal = db.scalar(stmt)
        if not goal:
            return None
        db.delete(goal)
        db.commit()
        return DeleteStatus(success=True)


def delete_appointment(appointment_id: int) -> DeleteStatus | None:
    with SessionLocal() as db:
        stmt = select(DBAppointment).where(
            DBAppointment.appointment_id == appointment_id
        )
        appointment = db.scalar(stmt)
        if not appointment:
            return None
        db.delete(appointment)
        db.commit()
        return DeleteStatus(success=True)


def update_client(client_id: int, update_client: UpdateClient) -> ClientOut | None:
    with SessionLocal() as db:
        stmt = select(DBClient).where(DBClient.client_id == client_id)
        db_client = db.scalar(stmt)
        if not db_client:
            return None
        if update_client.name is not None:
            db_client.name = update_client.name
        if update_client.email is not None:
            db_client.email = update_client.email
        if update_client.trainer_id is not None:
            db_client.trainer_id = update_client.trainer_id
        if update_client.notes is not None:
            db_client.notes = update_client.notes
        db.commit()
        db.refresh(db_client)

        return ClientOut(
            client_id=db_client.client_id,
            name=db_client.name,
            email=db_client.email,
            trainer_id=db_client.trainer_id,
            notes=db_client.notes,
        )


def update_trainer(trainer_id: int, update_trainer: UpdateTrainer) -> TrainerOut | None:
    with SessionLocal() as db:
        stmt = select(DBTrainer).where(DBTrainer.trainer_id == trainer_id)
        db_trainer = db.scalar(stmt)
        if not db_trainer:
            return None
        if update_trainer.name is not None:
            db_trainer.name = update_trainer.name
        if update_trainer.email is not None:
            db_trainer.email = update_trainer.email
        db.commit()
        db.refresh(db_trainer)

        return TrainerOut(
            trainer_id=db_trainer.trainer_id,
            name=db_trainer.name,
            email=db_trainer.email,
        )


def update_workout(workout_id: int, update_workout: UpdateWorkout) -> WorkoutOut | None:
    with SessionLocal() as db:
        stmt = select(DBWorkout).where(DBWorkout.workout_id == workout_id)
        db_workout = db.scalar(stmt)
        if not db_workout:
            return None
        if update_workout.description is not None:
            db_workout.description = update_workout.description
        if update_workout.instructions is not None:
            db_workout.instructions = update_workout.instructions
        db.commit()
        db.refresh(db_workout)

        return WorkoutOut(
            workout_id=db_workout.workout_id,
            description=db_workout.description,
            name=getattr(db_workout, "name", None),
            muscle=getattr(db_workout, "muscle", None),
            difficulty=getattr(db_workout, "difficulty", None),
            equipment=getattr(db_workout, "equipment", None),
            type=getattr(db_workout, "type", None),
            instructions=getattr(db_workout, "instructions", None),
            client_id=db_workout.client_id,
            created_at=db_workout.created_at,
        )


def update_goal(goal_id: int, update_goal: UpdateGoal) -> GoalOut | None:
    with SessionLocal() as db:
        stmt = select(DBGoal).where(DBGoal.goal_id == goal_id)
        db_goal = db.scalar(stmt)
        if not db_goal:
            return None
        if update_goal.goal_type is not None:
            db_goal.goal_type = update_goal.goal_type
        if update_goal.starting_value is not None:
            db_goal.starting_value = update_goal.starting_value
        if update_goal.current_value is not None:
            db_goal.current_value = update_goal.current_value
        if update_goal.goal_value is not None:
            db_goal.goal_value = update_goal.goal_value
        db.commit()
        db.refresh(db_goal)
        return GoalOut(
            goal_id=db_goal.goal_id,
            goal_type=db_goal.goal_type,
            starting_value=db_goal.starting_value,
            current_value=db_goal.current_value,
            goal_value=db_goal.goal_value,
            client_id=db_goal.client_id,
            created_at=db_goal.created_at,
        )


def update_appointment(
    appointment_id: int, update_appointment: UpdateAppointment
) -> AppointmentOut | None:
    with SessionLocal() as db:
        stmt = select(DBAppointment).where(
            DBAppointment.appointment_id == appointment_id
        )
        db_appointment = db.scalar(stmt)
        if not db_appointment:
            return None

        new_start = (
            update_appointment.start_at
            if update_appointment.start_at is not None
            else db_appointment.start_at
        )
        new_end = (
            update_appointment.end_at
            if update_appointment.end_at is not None
            else db_appointment.end_at
        )

        if new_end <= new_start:
            raise ValueError("End time must be after start time")

        if update_appointment.client_id is not None:
            db_appointment.client_id = update_appointment.client_id
        if update_appointment.trainer_id is not None:
            db_appointment.trainer_id = update_appointment.trainer_id
        if update_appointment.service_type is not None:
            db_appointment.service_type = update_appointment.service_type
        if update_appointment.start_at is not None:
            db_appointment.start_at = update_appointment.start_at
        if update_appointment.end_at is not None:
            db_appointment.end_at = update_appointment.end_at
        if update_appointment.status is not None:
            db_appointment.status = update_appointment.status
        db.commit()
        db.refresh(db_appointment)
        return AppointmentOut(
            appointment_id=db_appointment.appointment_id,
            client_id=db_appointment.client_id,
            trainer_id=db_appointment.trainer_id,
            service_type=db_appointment.service_type,
            start_at=db_appointment.start_at,
            end_at=db_appointment.end_at,
            status=db_appointment.status,
            created_at=db_appointment.created_at,
            updated_at=db_appointment.updated_at,
        )


def update_availability(
    availability_id: int, update_availability: UpdateAvailability
) -> AvailabilityOut | None:
    with SessionLocal() as db:
        stmt = select(DBAvailability).where(
            DBAvailability.availability_id == availability_id
        )
        db_availability = db.scalar(stmt)
        if not db_availability:
            return None
        if update_availability.trainer_id is not None:
            db_availability.trainer_id = update_availability.trainer_id
        if update_availability.day_of_week is not None:
            db_availability.day_of_week = update_availability.day_of_week
        if update_availability.start_time is not None:
            db_availability.start_time = update_availability.start_time
        if update_availability.end_time is not None:
            db_availability.end_time = update_availability.end_time
        db.commit()
        db.refresh(db_availability)
        return AvailabilityOut(
            availability_id=db_availability.availability_id,
            trainer_id=db_availability.trainer_id,
            day_of_week=db_availability.day_of_week,
            start_time=db_availability.start_time,
            end_time=db_availability.end_time,
        )


def replace_weekly_availability(
    trainer_id: int, ranges: list[AvailabilityRangeIn]
) -> list[AvailabilityOut]:
    with SessionLocal() as db:
        db.execute(
            delete(DBAvailability).where(DBAvailability.trainer_id == trainer_id)
        )
        new_rows: list[DBAvailability] = []
        for r in ranges:
            row = DBAvailability(
                trainer_id=trainer_id,
                day_of_week=r.day_of_week,
                start_time=r.start_time,
                end_time=r.end_time,
            )
            db.add(row)
            new_rows.append(row)
        db.commit()
        for row in new_rows:
            db.refresh(row)
        return [
            AvailabilityOut(
                availability_id=row.availability_id,
                trainer_id=row.trainer_id,
                day_of_week=row.day_of_week,
                start_time=row.start_time,
                end_time=row.end_time,
            )
            for row in new_rows
        ]


def get_all_tasks() -> list[TaskOut]:
    with SessionLocal() as db:
        stmt = select(DBTask).order_by(DBTask.task_id.desc())
        db_tasks = db.scalars(stmt).all()
        tasks = []
        for db_task in db_tasks:
            tasks.append(
                TaskOut(
                    task_id=db_task.task_id,
                    description=db_task.description,
                    is_complete=db_task.is_complete,
                )
            )
        return tasks


def get_task(task_id: int) -> TaskOut | None:
    with SessionLocal() as db:
        stmt = select(DBTask).where(DBTask.task_id == task_id)
        db_task = db.scalar(stmt)
        if db_task is None:
            return None
        task = TaskOut(
            task_id=db_task.task_id,
            description=db_task.description,
            is_complete=db_task.is_complete,
        )
        return task


def create_task(task: CreateTask) -> TaskOut:
    with SessionLocal() as db:
        db_task = DBTask(**task.model_dump())
        db.add(db_task)
        db.commit()
        db.refresh(db_task)
        task_out = TaskOut(
            task_id=db_task.task_id,
            description=db_task.description,
            is_complete=db_task.is_complete,
        )
    return task_out


def update_task(task_id: int, update_task: UpdateTask) -> TaskOut | None:
    with SessionLocal() as db:
        stmt = select(DBTask).where(DBTask.task_id == task_id)
        db_task = db.scalar(stmt)
        if not db_task:
            return None
        if update_task.description is not None:
            db_task.description = update_task.description
        if update_task.is_complete is not None:
            db_task.is_complete = update_task.is_complete
        db.commit()
        db.refresh(db_task)

        return TaskOut(
            task_id=db_task.task_id,
            description=db_task.description,
            is_complete=db_task.is_complete,
        )


def delete_task(task_id: int) -> DeleteStatus | None:
    with SessionLocal() as db:
        stmt = select(DBTask).where(DBTask.task_id == task_id)
        task = db.scalar(stmt)
        if not task:
            return None
        db.delete(task)
        db.commit()
        return DeleteStatus(success=True)
