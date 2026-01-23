import { Link } from "react-router-dom"

function Dashboard() {
    return (
        <>
            <nav className="navbar">
                <ul>
                    <li><Link to={`/`}>Home</Link></li>
                </ul>
            </nav>
            <h1>Welcome to the Dashboard</h1>
        </>
    )
}


export default Dashboard
