from datetime import datetime
from sqlalchemy import create_engine, select, func
from sqlalchemy.orm import sessionmaker, DeclarativeBase, Mapped, mapped_column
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
    UpdateWorkout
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
    description: Mapped[str] = mapped_column()
    client_id: Mapped[int] = mapped_column()
    created_at: Mapped[datetime] = mapped_column(
        server_default=func.now(), nullable=False
    )


def get_all_clients() -> list[ClientOut]:
    with SessionLocal() as db:
        stmt = select(DBClient)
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
        stmt = select(DBWorkout)
        db_workouts = db.scalars(stmt).all()
        workouts = []
        for db_workout in db_workouts:
            workouts.append(
                WorkoutOut(
                    workout_id=db_workout.workout_id,
                    description=db_workout.description,
                    client_id=db_workout.client_id,
                    created_at=db_workout.created_at,
                )
            )
        return workouts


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
            client_id=db_workout.client_id,
            created_at=db_workout.created_at,
        )
        return workout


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
            client_id=db_workout.client_id,
            created_at=db_workout.created_at,
        )
    return workout_out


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
        db.commit()
        db.refresh(db_workout)

        return WorkoutOut(
            workout_id=db_workout.workout_id,
            description=db_workout.description,
            client_id=db_workout.client_id,
            created_at=db_workout.created_at,
        )
