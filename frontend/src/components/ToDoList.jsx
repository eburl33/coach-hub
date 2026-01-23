import { useEffect, useRef, useState } from "react";
import { BASE_URL } from "../api";


function ToDoList() {
    const [tasks, setTasks] = useState([])
    const [newTask, setNewTask] = useState("")

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const url = (`${BASE_URL}/api/tasks`)
                const response = await fetch(url)
                if (!response.ok) {
                    throw new Error("Failed to fetch task")
                }
                const data = await response.json()
                setTasks(data)
            } catch (error) {
                console.error(error);
            }
        }
        fetchTasks()
    }, [])


    function handleInputChange(e) {
        setNewTask(e.target.value);
    }

    async function addTask() {
        if(newTask.trim() === "") return
        try {
            const url = (`${BASE_URL}/api/tasks`)
            const response = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    description: newTask,
                    is_complete: false
                })
            })
            if (!response.ok) {
                throw new Error("Failed to create task")
            }
            const createdTask = await response.json()
            setTasks(tasks => [...tasks, createdTask])
            setNewTask("")
        } catch (error) {
            console.error(error);

        }
    }


    function handleSubmit(e) {
        e.preventDefault()
        addTask()
    }

    async function ToggleComplete(task) {
        const taskId = task.task_id
        const nextIsComplete = !task.is_complete

        setTasks(tasks =>
            tasks.map(task =>
                task.task_id === taskId ? { ...task, is_complete: nextIsComplete} : task
            )
        )
        try {
            const response = await fetch (`${BASE_URL}/api/tasks/${taskId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    desciption: task.desciption,
                    is_complete: nextIsComplete
                })
            })
            if(!response.ok) {
                const text = await response.text()
                throw new Error(text || "update failed")
            }
            const updatedTask = await response.json()
            setTasks(tasks =>
                tasks.map(task => (task.task_id === taskId ? updatedTask : task))
            )
        } catch (error) {
            console.error(error)
            setTasks(tasks =>
                tasks.map(task =>
                    task.task_id === taskId ? { ...task, is_complete: task.is_complete} : task
                )
            )

        }



    }
    return (
        <>
            <div>
                <form onSubmit={handleSubmit}>
                    <input
                    type="text"
                    placeholder="Add New Task..."
                    value={newTask}
                    onChange={handleInputChange}
                    />
                    <button type="submit"
                        className="task-button">
                            Add Task
                        </button>
                </form>
            </div>
            <div>
                <ul>
                    {tasks.map((task) =>
                    <li key={task.task_id} className={task.is_complete ? "completed" : ""}>
                        <input type="checkbox"
                        checked={!!task.is_complete}
                        onChange={() => ToggleComplete(task)}
                    />
                    <span>{task.description}</span>
                    </li>
                    )}
                </ul>
            </div>
        </>
    )
}

export default ToDoList
