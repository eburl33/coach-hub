import { useEffect, useState } from "react";
import { BASE_URL, apiPatch } from "../../api";

import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import CloseIcon from "@mui/icons-material/Close";

function ToDoList() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");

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

  async function saveEdit(taskId) {
    if (!editText) {
      deleteTask(taskId);
      setEditId(null);
      setEditText("");
      return;
    }
    const updated = await apiPatch(`/api/tasks/${taskId}`, {
      description: editText,
    });

    setTasks((tasks) => tasks.map((t) => (t.task_id === taskId ? updated : t)));
    setEditId(null);
    setEditText("");
  }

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
      setTasks((tasks) => [createdTask, ...tasks]);
      setNewTask("");
    } catch (error) {
      console.error(error);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    addTask();
  }

  async function toggleComplete(task) {
    const taskId = task.task_id;
    const updated = await apiPatch(`/api/tasks/${taskId}`, {
      is_complete: !task.is_complete,
    });

    setTasks((tasks) => tasks.map((t) => (t.task_id === taskId ? updated : t)));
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
      <form onSubmit={handleSubmit} className="todoForm">
        <div className="todoInputRow">
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
            <TextField
              label="Add task"
              placeholder="Add To do List..."
              value={newTask}
              onChange={handleInputChange}
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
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
        </div>
      </form>

      <ul className="todoList">
        {tasks.map((task) => (
          <li
            key={task.task_id}
            className={`todoItem ${task.is_complete ? "completed" : ""}`}
          >
            {editId === task.task_id ? (
              <TextField
                size="small"
                value={editText}
                autoFocus
                onChange={(e) => setEditText(e.target.value)}
                onBlur={() => saveEdit(task.task_id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveEdit(task.task_id);
                }}
                sx={{ flex: 1 }}
              />
            ) : (
              <Tooltip
                title={task.description || "(no description)"}
                placement="top"
                arrow
              >
                <span
                  className="todoText"
                  onDoubleClick={() => {
                    setEditId(task.task_id);
                    setEditText(task.description ?? "");
                  }}
                >
                  {task.description || "no task"}
                </span>
              </Tooltip>
            )}

            <Checkbox
              checked={!!task.is_complete}
              onChange={() => toggleComplete(task)}
              size="small"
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
