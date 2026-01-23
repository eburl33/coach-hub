import { Link } from "react-router-dom"
import ToDoList from "../components/ToDoList"

function Homepage() {
    return (
        <>
            <nav className="navbar">
                <ul>
                    <li><Link to={`/dashboard`}>Dashboard</Link></li>
                </ul>
            </nav>
            <h1>Welcome to CoachHub</h1>
            <div>
                <ToDoList />
            </div>
        </>
    )
}

export default Homepage
