import { useEffect, useState } from "react";
import { BASE_URL } from "../../api";

import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import CloseIcon from "@mui/icons-material/Close";

const handleOpenTask = (task) => setOpenTask(task);
const handleCloseTask = () => setOpenTask(null);

function ToDoList() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const url = `${BASE_URL}/api/tasks`;
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error("Failed to fetch task");
        }
        const data = await response.json();
        setTasks(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchTasks();
  }, []);

  function handleInputChange(e) {
    setNewTask(e.target.value);
  }

  async function addTask() {
    if (newTask.trim() === "") return;
    try {
      const url = `${BASE_URL}/api/tasks`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: newTask,
          is_complete: false,
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to create task");
      }
      const createdTask = await response.json();
      setTasks((tasks) => [...tasks, createdTask]);
      setNewTask("");
    } catch (error) {
      console.error(error);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    addTask();
  }

  async function ToggleComplete(task) {
    const taskId = task.task_id;
    const nextIsComplete = !task.is_complete;

    // UI update
    setTasks((tasks) =>
      tasks.map((t) =>
        t.task_id === taskId ? { ...t, is_complete: nextIsComplete } : t,
      ),
    );

    try {
      const response = await fetch(`${BASE_URL}/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: task.description,
          is_complete: nextIsComplete,
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "update failed");
      }

      const updatedTask = await response.json();
      setTasks((tasks) =>
        tasks.map((t) => (t.task_id === taskId ? updatedTask : t)),
      );
    } catch (error) {
      console.error(error);

      setTasks((tasks) =>
        tasks.map((t) =>
          t.task_id === taskId ? { ...t, is_complete: task.is_complete } : t,
        ),
      );
    }
  }

  async function deleteTask(taskId) {
    const prevTasks = tasks;
    setTasks((prev) => prev.filter((t) => t.task_id !== taskId));

    try {
      const response = await fetch(`${BASE_URL}/api/tasks/${taskId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Delete failed");
      }
    } catch (error) {
      console.error(error);
      setTasks(prevTasks);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
          <TextField
            label="Add task"
            placeholder="Add To do List..."
            value={newTask}
            onChange={handleInputChange}
            size="small"
            fullWidth
          />

          <Button
            type="submit"
            variant="contained"
            sx={{
              bgcolor: "var(--accent)",
              "&:hover": { bgcolor: "var(--accent)" },
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            Add Task
          </Button>
        </Stack>
      </form>

      <ul className="todoList">
        {tasks.map((task) => (
          <li
            key={task.task_id}
            className={`todoItem ${task.is_complete ? "completed" : ""}`}
          >
            <Tooltip
              title={task.description ?? "(no description)"}
              placement="top"
              arrow
            >
              <span className="todoText">
                {task.description ?? "(no description)"}
              </span>
            </Tooltip>

            <Checkbox
              checked={!!task.is_complete}
              onChange={() => ToggleComplete(task)}
              size="small"
              inputProps={{ "aria-label": "Toggle complete" }}
              sx={{ padding: 0.5 }}
            />

            <IconButton
              size="small"
              onClick={() => deleteTask(task.task_id)}
              aria-label="Delete task"
              title="Delete"
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </li>
        ))}
      </ul>
    </>
  );
}

export default ToDoList;
