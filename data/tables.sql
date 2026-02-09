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
('Rushan Husain', 'rushanhusain@gmail.com', 1, 'Concussion two months ago. Needs time to recover.'),
('Marcus Lee', 'marcuslee@gmail.com', 1, 'Former college athlete. Recovering from ankle sprain. Highly competitive and goal-driven.'),
('Priya Patel', 'priyapatel@gmail.com', 1, 'Prefers yoga and mobility work. Mild wrist pain from desk job. Very consistent with sessions.'),
('Jordan Alvarez', 'jordanalvarez@gmail.com', 1, 'Training for first half marathon. Needs endurance programming. Occasionally struggles with nutrition adherence.');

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
('Squat 3x12', 7),
('Bench Press 3x12', 8),
('Cardio 1 hour', 8),
('Squat 3x12', 8),
('Bench Press 3x12', 9),
('Cardio 1 hour', 9),
('Squat 3x12', 9),
('Bench Press 3x12', 10),
('Cardio 1 hour', 10),
('Squat 3x12', 10);

INSERT INTO goals (goal_type, starting_value, current_value, goal_value, client_id, created_at)
VALUES
('Bench',    100, 190, 200, 1, '2025-12-10T09:15:00-06:00'),
('Squat',    100, 190, 200, 1, '2025-12-10T09:15:00-06:00'),
('Weight',   200, 190, 100, 1, '2025-12-10T09:15:00-06:00'),
('Deadlift', 100, 190, 200, 1, '2025-12-10T09:15:00-06:00'),
('Bench',    100, 100, 200, 2, '2025-12-16T14:20:00-06:00'),
('Squat',    100, 100, 200, 2, '2025-12-16T14:20:00-06:00'),
('Weight',   200, 100, 100, 2, '2025-12-16T14:20:00-06:00'),
('Deadlift', 100, 100, 200, 2, '2025-12-16T14:20:00-06:00'),
('Bench',    100, 150, 200, 3, '2025-12-22T11:05:00-06:00'),
('Squat',    100, 150, 200, 3, '2025-12-22T11:05:00-06:00'),
('Weight',   200, 150, 100, 3, '2025-12-22T11:05:00-06:00'),
('Deadlift', 100, 150, 200, 3, '2025-12-22T11:05:00-06:00'),
('Bench',    100, 120, 200, 4, '2025-12-28T08:40:00-06:00'),
('Squat',    100, 120, 200, 4, '2025-12-28T08:40:00-06:00'),
('Weight',   200, 120, 100, 4, '2025-12-28T08:40:00-06:00'),
('Deadlift', 100, 120, 200, 4, '2025-12-28T08:40:00-06:00'),
('Bench',    100, 160, 200, 5, '2026-01-03T17:10:00-06:00'),
('Squat',    100, 160, 200, 5, '2026-01-03T17:10:00-06:00'),
('Weight',   200, 160, 100, 5, '2026-01-03T17:10:00-06:00'),
('Deadlift', 100, 160, 200, 5, '2026-01-03T17:10:00-06:00'),
('Bench',    100, 115, 200, 6, '2026-01-10T10:30:00-06:00'),
('Squat',    100, 115, 200, 6, '2026-01-10T10:30:00-06:00'),
('Weight',   200, 115, 100, 6, '2026-01-10T10:30:00-06:00'),
('Deadlift', 100, 115, 200, 6, '2026-01-10T10:30:00-06:00'),
('Bench',    100, 185, 200, 7, '2026-01-17T13:55:00-06:00'),
('Squat',    100, 185, 200, 7, '2026-01-17T13:55:00-06:00'),
('Weight',   200, 185, 100, 7, '2026-01-17T13:55:00-06:00'),
('Deadlift', 100, 185, 200, 7, '2026-01-17T13:55:00-06:00'),
('Bench',    100, 200, 200, 8, '2026-01-24T09:05:00-06:00'),
('Squat',    100, 200, 200, 8, '2026-01-24T09:05:00-06:00'),
('Weight',   200, 100, 100, 8, '2026-01-24T09:05:00-06:00'),
('Deadlift', 100, 200, 200, 8, '2026-01-24T09:05:00-06:00'),
('Bench',    100, 132, 200, 9, '2026-01-31T16:25:00-06:00'),
('Squat',    100, 132, 200, 9, '2026-01-31T16:25:00-06:00'),
('Weight',   200, 132, 100, 9, '2026-01-31T16:25:00-06:00'),
('Deadlift', 100, 132, 200, 9, '2026-01-31T16:25:00-06:00'),
('Bench',    100, 155, 200, 10, '2026-02-06T12:10:00-06:00'),
('Squat',    100, 155, 200, 10, '2026-02-06T12:10:00-06:00'),
('Weight',   200, 155, 100, 10, '2026-02-06T12:10:00-06:00'),
('Deadlift', 100, 155, 200, 10, '2026-02-06T12:10:00-06:00');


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
(1, 1, 'Strength Training', '2026-02-02T07:30:00', '2026-02-02T08:00:00', 'scheduled'),
(1, 1, 'Cardio',            '2026-02-06T18:00:00', '2026-02-06T18:30:00', 'scheduled'),
(1, 1, 'Mobility',          '2026-02-12T12:30:00', '2026-02-12T13:00:00', 'scheduled'),
(1, 1, 'Plyometrics',       '2026-02-19T08:15:00', '2026-02-19T08:45:00', 'scheduled'),
(1, 1, 'Stretching',        '2026-02-26T19:15:00', '2026-02-26T19:45:00', 'scheduled'),

(2, 1, 'Mobility',          '2026-02-03T09:00:00', '2026-02-03T09:30:00', 'scheduled'),
(2, 1, 'Strength Training', '2026-02-07T13:15:00', '2026-02-07T13:45:00', 'scheduled'),
(2, 1, 'Cardio',            '2026-02-14T07:45:00', '2026-02-14T08:15:00', 'scheduled'),
(2, 1, 'Stretching',        '2026-02-18T17:30:00', '2026-02-18T18:00:00', 'scheduled'),
(2, 1, 'Plyometrics',       '2026-02-25T19:00:00', '2026-02-25T19:30:00', 'scheduled'),

(3, 1, 'Cardio',            '2026-02-04T12:00:00', '2026-02-04T12:30:00', 'scheduled'),
(3, 1, 'Strength Training', '2026-02-08T18:45:00', '2026-02-08T19:15:00', 'scheduled'),
(3, 1, 'Stretching',        '2026-02-11T07:15:00', '2026-02-11T07:45:00', 'scheduled'),
(3, 1, 'Mobility',          '2026-02-20T15:30:00', '2026-02-20T16:00:00', 'scheduled'),
(3, 1, 'Plyometrics',       '2026-02-27T10:45:00', '2026-02-27T11:15:00', 'scheduled'),

(4, 1, 'Stretching',        '2026-02-01T16:00:00', '2026-02-01T16:30:00', 'scheduled'),
(4, 1, 'Strength Training', '2026-02-05T07:00:00', '2026-02-05T07:30:00', 'scheduled'),
(4, 1, 'Cardio',            '2026-02-10T19:30:00', '2026-02-10T20:00:00', 'scheduled'),
(4, 1, 'Mobility',          '2026-02-16T11:30:00', '2026-02-16T12:00:00', 'scheduled'),
(4, 1, 'Plyometrics',       '2026-02-24T14:15:00', '2026-02-24T14:45:00', 'scheduled'),

(5, 1, 'Strength Training', '2026-02-03T07:45:00', '2026-02-03T08:15:00', 'scheduled'),
(5, 1, 'Mobility',          '2026-02-10T12:45:00', '2026-02-10T13:15:00', 'scheduled'),
(5, 1, 'Cardio',            '2026-02-13T18:15:00', '2026-02-13T18:45:00', 'scheduled'),
(5, 1, 'Stretching',        '2026-02-21T09:30:00', '2026-02-21T10:00:00', 'scheduled'),
(5, 1, 'Plyometrics',       '2026-02-28T17:00:00', '2026-02-28T17:30:00', 'scheduled'),

(6, 1, 'Cardio',            '2026-02-02T19:00:00', '2026-02-02T19:30:00', 'scheduled'),
(6, 1, 'Stretching',        '2026-02-06T08:30:00', '2026-02-06T09:00:00', 'scheduled'),
(6, 1, 'Strength Training', '2026-02-12T16:15:00', '2026-02-12T16:45:00', 'scheduled'),
(6, 1, 'Mobility',          '2026-02-17T07:30:00', '2026-02-17T08:00:00', 'scheduled'),
(6, 1, 'Plyometrics',       '2026-02-23T13:30:00', '2026-02-23T14:00:00', 'scheduled'),

(7, 1, 'Mobility',          '2026-02-04T07:00:00', '2026-02-04T07:30:00', 'scheduled'),
(7, 1, 'Cardio',            '2026-02-07T19:15:00', '2026-02-07T19:45:00', 'scheduled'),
(7, 1, 'Stretching',        '2026-02-15T10:30:00', '2026-02-15T11:00:00', 'scheduled'),
(7, 1, 'Strength Training', '2026-02-20T18:00:00', '2026-02-20T18:30:00', 'scheduled'),
(7, 1, 'Plyometrics',       '2026-02-26T12:00:00', '2026-02-26T12:30:00', 'scheduled'),

(8, 1, 'Strength Training', '2026-02-01T08:15:00', '2026-02-01T08:45:00', 'scheduled'),
(8, 1, 'Cardio',            '2026-02-05T12:30:00', '2026-02-05T13:00:00', 'scheduled'),
(8, 1, 'Mobility',          '2026-02-11T19:00:00', '2026-02-11T19:30:00', 'scheduled'),
(8, 1, 'Stretching',        '2026-02-18T07:45:00', '2026-02-18T08:15:00', 'scheduled'),
(8, 1, 'Plyometrics',       '2026-02-22T16:30:00', '2026-02-22T17:00:00', 'scheduled'),

(9, 1, 'Cardio',            '2026-02-03T18:30:00', '2026-02-03T19:00:00', 'scheduled'),
(9, 1, 'Mobility',          '2026-02-08T07:15:00', '2026-02-08T07:45:00', 'scheduled'),
(9, 1, 'Strength Training', '2026-02-14T12:00:00', '2026-02-14T12:30:00', 'scheduled'),
(9, 1, 'Plyometrics',       '2026-02-19T17:30:00', '2026-02-19T18:00:00', 'scheduled'),
(9, 1, 'Stretching',        '2026-02-27T09:15:00', '2026-02-27T09:45:00', 'scheduled'),

(10, 1, 'Stretching',        '2026-02-02T12:15:00', '2026-02-02T12:45:00', 'scheduled'),
(10, 1, 'Strength Training', '2026-02-06T19:30:00', '2026-02-06T20:00:00', 'scheduled'),
(10, 1, 'Mobility',          '2026-02-10T07:45:00', '2026-02-10T08:15:00', 'scheduled'),
(10, 1, 'Cardio',            '2026-02-16T18:45:00', '2026-02-16T19:15:00', 'scheduled'),
(10, 1, 'Plyometrics',       '2026-02-24T13:00:00', '2026-02-24T13:30:00', 'scheduled'),

(1,  1, 'Cardio', '2026-02-09T07:00:00', '2026-02-09T07:30:00', 'scheduled'),
(2,  1, 'Olympic Weightlifting', '2026-02-09T08:00:00', '2026-02-09T08:45:00', 'scheduled'),
(3,  1, 'Plyometrics', '2026-02-09T09:15:00', '2026-02-09T10:00:00', 'scheduled'),
(4,  1, 'Powerlifting', '2026-02-09T11:00:00', '2026-02-09T12:00:00', 'scheduled'),
(5,  1, 'Strength', '2026-02-09T12:30:00', '2026-02-09T12:45:00', 'scheduled'),
(6,  1, 'Stretching', '2026-02-09T14:00:00', '2026-02-09T14:30:00', 'scheduled'),
(7,  1, 'Strongman', '2026-02-09T15:15:00', '2026-02-09T16:00:00', 'scheduled'),
(8,  1, 'Strength', '2026-02-09T16:30:00', '2026-02-09T17:15:00', 'scheduled'),
(9,  1, 'Cardio', '2026-02-09T18:00:00', '2026-02-09T18:30:00', 'scheduled'),
(10, 1, 'Cardio', '2026-02-09T19:00:00', '2026-02-09T19:45:00', 'scheduled');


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
