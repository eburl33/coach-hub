CREATE TABLE IF NOT EXISTS trainers (
trainer_id SERIAL PRIMARY KEY,
name VARCHAR(50),
email VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS clients (
    client_id SERIAL PRIMARY KEY,
    name VARCHAR(50),
    email VARCHAR(100),
    trainer_id INT REFERENCES trainers(trainer_id) ON DELETE CASCADE,
    notes TEXT
);

CREATE TABLE IF NOT EXISTS workouts (
    workout_id SERIAL PRIMARY KEY,
    description TEXT,
    name VARCHAR(100),
    muscle VARCHAR(50),
    difficulty VARCHAR(50),
    equipment VARCHAR(100),
    type VARCHAR(50),
    instructions TEXT,
    client_id INT REFERENCES clients(client_id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS goals (
    goal_id SERIAL PRIMARY KEY,
    goal_type VARCHAR(20),
    starting_value INT,
    current_value INT,
    goal_value INT,
    client_id INT REFERENCES clients(client_id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tasks (
task_id SERIAL PRIMARY KEY,
description VARCHAR(100),
is_complete BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS availabilities (
    availability_id SERIAL PRIMARY KEY,
    trainer_id INT NOT NULL REFERENCES trainers(trainer_id) ON DELETE CASCADE,
    day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL CHECK (end_time > start_time)
);

CREATE UNIQUE INDEX IF NOT EXISTS uniq_trainer_day_time
ON availabilities (trainer_id, day_of_week, start_time, end_time);

CREATE INDEX IF NOT EXISTS idx_trainer_availability_lookup
ON availabilities (trainer_id, day_of_week);


CREATE TABLE IF NOT EXISTS appointments (
    appointment_id SERIAL PRIMARY KEY,
    client_id INT NOT NULL REFERENCES clients(client_id) ON DELETE CASCADE,
    trainer_id INT NOT NULL REFERENCES trainers(trainer_id) ON DELETE RESTRICT,
    service_type VARCHAR(50),
    start_at TIMESTAMP NOT NULL,
    end_at TIMESTAMP NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'scheduled',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT end_after_start CHECK (end_at > start_at)
);

CREATE INDEX IF NOT EXISTS idx_appointments_start_at ON appointments(start_at);
CREATE INDEX IF NOT EXISTS idx_appointments_trainer_start ON appointments(trainer_id, start_at);

INSERT INTO trainers (name, email)
VALUES
('Riley Dallas', 'rileydallas@gmail.com');


INSERT INTO clients (name, email, trainer_id, notes)
VALUES
('Nate Brungardt', 'natebrungardt15@gmail.com', 1, 'Right shoulder surgery. Tight hamstrings. Has a tendency to push himself too hard. Dislikes cardio.'),
('Dannielle Swain', 'dannielleswain@gmail.com', 1, 'Focuses heavily on establishing proper form.'),
('Eric Burleson', 'eburl33@gmail.com', 1, 'Knee injury last summer. Needs gamified routines. Frequently reschedules.'),
('Ethan Castro', 'ethancastro@gmail.com', 1, 'Requires insentives. Has a bad back after an undetermined injury.'),
('Roman Moore', 'romanmoore@gmail.com', 1, 'Full of energy. Loves cardio.'),
('Danielle Mierzejewski', 'daniellemierzejewski@gmail.com', 1, 'Likes to have it all planned out. Loves routine completion.'),
('Rushan Husain', 'rushanhusain@gmail.com', 1, 'Concussion two months ago. Needs time to recover.');


INSERT INTO workouts (description, client_id)
VALUES
('Bench Press 3x12', 1),
('Run 2 miles', 1),
('Squat 3x12', 1),
('Squat 3x12', 2),
('Bench Press 3x12', 2),
('Run 2 miles', 2),
('Squat 3x12', 3),
('Cardio 1 hour', 3),
('Bench 3x12', 3),
('Bench Press 3x12', 4),
('Run 2 miles', 4),
('Squat 3x12', 4),
('Squat 3x12', 5),
('Bench Press 3x12', 5),
('Run 2 miles', 5),
('Cardio 1 hour', 6),
('Squat 3x12', 6),
('Bench Press 3x12', 6),
('Bench Press 3x12', 7),
('Cardio 1 hour', 7),
('Squat 3x12', 7);

INSERT INTO goals (goal_type, starting_value, current_value, goal_value, client_id)
VALUES
('Bench', 100, 120, 200, 1),
('Squat', 100, 120, 200, 1),
('Weight', 200, 120, 100, 1),
('Deadlift', 100, 120, 200, 1),
('Bench', 100, 120, 200, 2),
('Squat', 100, 120, 200, 2),
('Weight', 200, 120, 100, 2),
('Deadlift', 100, 120, 200, 2),
('Bench', 100, 120, 200, 3),
('Squat', 100, 120, 200, 3),
('Weight', 200, 120, 100, 3),
('Deadlift', 100, 120, 200, 3),
('Bench', 100, 120, 200, 4),
('Squat', 100, 120, 200, 4),
('Weight', 200, 120, 100, 4),
('Deadlift', 100, 120, 200, 4),
('Bench', 100, 120, 200, 5),
('Squat', 100, 120, 200, 5),
('Weight', 200, 120, 100, 5),
('Deadlift', 100, 120, 200, 5),
('Bench', 100, 120, 200, 6),
('Squat', 100, 120, 200, 6),
('Weight', 200, 120, 100, 6),
('Deadlift', 100, 120, 200, 6),
('Bench', 100, 120, 200, 7),
('Squat', 100, 120, 200, 7),
('Weight', 200, 120, 100, 7),
('Deadlift', 100, 120, 200, 7);


INSERT INTO tasks (description, is_complete) VALUES
('Stretch Nate hamstrings', false),
('Create routine for Danielle M', false),
('Increase Bench goal for Ethan', false),
('Time Roman during mile run', false),
('Add jump rope to Dannielle S cardio', false),
('Meet with manager about schedule updates', false),
('Have Rushan study new workout plan', false),
('decrease Eric weight goal', false),
('Call Nate about reschedule for 2/15', false);


INSERT INTO appointments (client_id, trainer_id, service_type, start_at, end_at, status) VALUES
(1, 1, 'Strength - Nate', '2026-02-09T11:15:00', '2026-02-09T11:45:00', 'scheduled'),
(2, 1, 'Strength - Dannielle', '2026-02-09T12:15:00', '2026-02-09T12:45:00', 'scheduled'),
(3, 1, 'Strength - Eric', '2026-02-10T12:15:00', '2026-02-10T12:45:00', 'scheduled'),
(4, 1, 'Strength - Ethan', '2026-02-09T15:15:00', '2026-02-09T15:45:00', 'scheduled'),
(5, 1, 'Strength - Roman', '2026-02-09T10:15:00', '2026-02-09T10:45:00', 'scheduled'),
(6, 1, 'Strength - Danielle', '2026-02-13T12:15:00', '2026-02-13T12:45:00', 'scheduled'),
(7, 1, 'Strength - Rushan', '2026-02-12T09:15:00', '2026-02-12T09:45:00', 'scheduled'),
(1, 1, 'Cardio - Nate', '2026-02-12T12:15:00', '2026-02-12T12:45:00', 'scheduled'),
(2, 1, 'Cardio - Dannielle', '2026-02-11T12:15:00', '2026-02-11T12:45:00', 'scheduled'),
(3, 1, 'Cardio - Eric', '2026-02-14T15:15:00', '2026-02-14T15:45:00', 'scheduled'),
(4, 1, 'Cardio - Ethan', '2026-02-14T10:15:00', '2026-02-14T10:45:00', 'scheduled'),
(5, 1, 'Cardio - Roman', '2026-02-15T16:15:00', '2026-02-15T16:45:00', 'scheduled'),
(6, 1, 'Cardio - Danielle', '2026-02-15T15:15:00', '2026-02-15T15:45:00', 'scheduled'),
(7, 1, 'Cardio - Rushan', '2026-02-09T14:15:00', '2026-02-09T14:45:00', 'scheduled'),
(1, 1, 'Mobility - Nate', '2026-02-11T10:15:00', '2026-02-11T10:45:00', 'scheduled'),
(2, 1, 'Mobility - Dannielle', '2026-02-10T15:15:00', '2026-02-10T15:45:00', 'scheduled'),
(3, 1, 'Mobility - Eric', '2026-02-10T10:15:00', '2026-02-10T10:45:00', 'scheduled'),
(4, 1, 'Mobility - Ethan', '2026-02-15T12:15:00', '2026-02-15T12:45:00', 'scheduled'),
(5, 1, 'Mobility - Roman', '2026-02-09T09:15:00', '2026-02-09T09:45:00', 'scheduled'),
(6, 1, 'Mobility - Danielle', '2026-02-09T13:15:00', '2026-02-09T13:45:00', 'scheduled'),
(7, 1, 'Mobility - Rushan', '2026-02-13T11:15:00', '2026-02-13T11:45:00', 'scheduled');


INSERT INTO availabilities (trainer_id, day_of_week, start_time, end_time) VALUES
(1, 0, '07:00', '12:00'),
(1, 0, '13:00', '18:00'),
(1, 1, '07:00', '12:00'),
(1, 1, '13:00', '18:00'),
(1, 2, '07:00', '12:00'),
(1, 2, '13:00', '18:00'),
(1, 3, '07:00', '12:00'),
(1, 3, '13:00', '18:00'),
(1, 4, '07:00', '12:00'),
(1, 4, '13:00', '18:00'),
(1, 5, '07:00', '12:00'),
(1, 5, '13:00', '18:00'),
(1, 6, '07:00', '12:00'),
(1, 6, '13:00', '18:00');
