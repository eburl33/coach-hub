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


CREATE TABLE IF NOT EXISTS tasks (
task_id SERIAL PRIMARY KEY,
description VARCHAR(100),
is_complete BOOLEAN DEFAULT FALSE
);

INSERT INTO tasks (description, is_complete) VALUES
('Take out the trash', false),
('Walk the dogs', false),
('Join writing meeting', false),
('Finish react project', false),
('clean the kitchen', false),
('Do the laundry', false);
