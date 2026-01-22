import { Link } from "react-router-dom"

function ClientPage() {
    return (
        <>
            <nav className="navbar">
                <ul>
                    <li><Link to={`/dashboard`}>Dashboard</Link></li>
                    <li><Link to={`/`}>Home</Link></li>
                </ul>
            </nav>
            <h1>Welcome to the Client page</h1>
        </>
    )
}

export default ClientPage
