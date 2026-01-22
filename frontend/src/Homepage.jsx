import { Link } from "react-router-dom"

function Homepage() {
    return (
        <>
            <nav className="navbar">
                <ul>
                    <li><Link to={`/dashboard`}>Dashboard</Link></li>
                </ul>
            </nav>
            <h1>Welcome to CoachHub</h1>
        </>
    )
}

export default Homepage
