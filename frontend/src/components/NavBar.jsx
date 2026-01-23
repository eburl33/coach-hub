import { NavLink } from "react-router-dom";

function NavBar() {
  return (
    <div>
      <nav>
        {/* LEFT: PT Account info */}
        <div>
          <span>PT Account: Nate</span>
        </div>

        {/* CENTER: App name + Calendar link */}
        <div>
          <NavLink to="/" end>
            Home
          </NavLink>
          <span>Coachhub</span>
          {" | "}
          <NavLink to="/dashboard">Dashboard</NavLink>
        </div>

        {/* RIGHT: Log out */}
        <div>
          <button type="button">Log out</button>
        </div>
      </nav>
    </div>
  );
}

export default NavBar;
