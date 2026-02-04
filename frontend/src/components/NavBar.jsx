import { NavLink } from "react-router-dom";

import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

function NavBar() {
  const linkStyle = ({ isActive }) => ({
    textTransform: "none",
    fontWeight: isActive ? 800 : 700,
    color: isActive ? "var(--accent)" : "rgba(255,255,255,0.92)",
    background: isActive ? "rgba(255,255,255,0.14)" : "transparent",
    borderRadius: 10,
    padding: "6px 10px",
    textDecoration: "none",
  });

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "#0b1020",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "12px",
      }}
    >
      <Toolbar sx={{ maxWidth: 1100, width: "100%", mx: "auto", px: 2 }}>
        {/* LEFT — App / Brand */}
        <Box sx={{ flex: 1 }}>
          <Typography
            component={NavLink}
            to="/"
            end
            variant="body2"
            sx={{
              // make it behave like a proper "logo button"
              display: "inline-flex",
              alignItems: "center",

              // lock typography so it doesn't look warped
              fontSize: 14,
              lineHeight: 1.2,
              fontWeight: 800,
              letterSpacing: 0.6,

              // link styling overrides (kills underline + weird visited colors)
              textDecoration: "none",
              color: "rgba(255,255,255,0.92)",

              // active state (NavLink adds .active in v5, and aria-current in v6)
              "&.active": {
                color: "var(--accent)",
              },
              '&[aria-current="page"]': {
                color: "var(--accent)",
              },

              "&:hover": { opacity: 0.85 },
            }}
          >
            COACHHUB
          </Typography>
        </Box>

        {/* CENTER — Navigation */}
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <NavLink to="/" end style={linkStyle}>
            Home
          </NavLink>

          <Typography sx={{ opacity: 0.35 }}>|</Typography>

          <NavLink to="/dashboard" style={linkStyle}>
            Dashboard
          </NavLink>

          <NavLink to="/clients" style={linkStyle}>
            Clients
          </NavLink>

          <NavLink to="/command-center" style={linkStyle}>
            Command Center
          </NavLink>
        </Box>

        {/* RIGHT — User + Logout */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          {/* Trainer Name */}
          <Typography
            variant="body2"
            sx={{
              fontWeight: 700,
              color: "rgba(255,255,255,0.9)",
              whiteSpace: "nowrap",
            }}
          >
            Riley Dallas
          </Typography>

          {/* Logout */}
          <Button
            component={NavLink}
            to="/login"
            variant="outlined"
            size="small"
            sx={{
              textTransform: "none",
              borderRadius: 2,
              borderColor: "rgba(255,255,255,0.16)",
              color: "white",
              bgcolor: "rgba(255,255,255,0.1)",
              "&:hover": { bgcolor: "rgba(255,255,255,0.16)" },
            }}
            type="button"
          >
            Log out
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default NavBar;
