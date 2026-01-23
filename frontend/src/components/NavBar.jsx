import { NavLink } from "react-router-dom";

function NavBar() {
  return (
    <nav>
      {/* LEFT: PT Account info */}
      <div>
        <span>PT Account: Nate</span>
      </div>

      {/* CENTER: App name (Home) + Dashboard */}
      <div>
        <NavLink to="/" end>
          Coachhub
        </NavLink>
        {" | "}
        <NavLink to="/dashboard">Dashboard</NavLink>
      </div>

      {/* RIGHT: Log out */}
      <div>
        <button type="button">Log out</button>
      </div>
    </nav>
  );
}

export default NavBar;
