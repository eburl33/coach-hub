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


CREATE TABLE IF NOT EXISTS appointments (
    appointment_id SERIAL PRIMARY KEY,
    client_id INT NOT NULL REFERENCES clients(client_id) ON DELETE CASCADE,
    trainer_id INT NOT NULL REFERENCES trainers(trainer_id) ON DELETE RESTRICT,
    service_type VARCHAR(50),
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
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
('Nate Brungardt', 'natebrungardt15@gmail.com', 1, 'notes for Nate'),
('Dannielle Swain', 'dannielleswain@gmail.com', 1, 'notes for Dannielle'),
('Eric Burleson', 'eburl33@gmail.com', 1, 'notes for Eric');


INSERT INTO workouts (description, client_id)
VALUES
('Bench Press 3x12', 1),
('Run 2 miles', 2),
('Cardio 1 hour', 3),
('Squat 3x12', 1);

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
('Deadlift', 100, 120, 200, 3);


INSERT INTO tasks (description, is_complete) VALUES
('Take out the trash', false),
('Walk the dogs', false),
('Join writing meeting', false),
('Finish react project', false),
('clean the kitchen', false),
('Do the laundry', false);


INSERT INTO appointments (client_id, trainer_id, service_type, start_at, end_at, status) VALUES
(1, 1, 'Strength', '2026-01-28T09:15:00.000000Z', '2026-01-28T09:45:00.000000Z', 'completed'),
(2, 1, 'Strength', '2026-01-28T02:15:00.000000Z', '2026-01-28T02:45:00.000000Z', 'canceled'),
(3, 1, 'Strength', '2026-01-29T02:15:00.000000Z', '2026-01-29T02:45:00.000000Z', 'scheduled'),
(1, 1, 'Cardio', '2026-01-28T03:15:00.000000Z', '2026-01-28T03:45:00.000000Z', 'canceled'),
(2, 1, 'Cardio', '2026-01-28T10:15:00.000000Z', '2026-01-28T10:45:00.000000Z', 'completed'),
(3, 1, 'Cardio', '2026-01-30T04:15:00.000000Z', '2026-01-30T04:45:00.000000Z', 'scheduled');
