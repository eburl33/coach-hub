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
        {/* LEFT — Clickable Trainer Name */}
        <Box sx={{ flex: 1 }}>
          <NavLink
            to="/trainers/1"
            style={{
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: 700,
                opacity: 0.95,
                color: "white",
                "&:hover": {
                  color: "var(--accent)",
                },
              }}
            >
              PT Account: Riley Dallas
            </Typography>
          </NavLink>
        </Box>

        {/* CENTER */}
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

          {/* NEW: Trainer Hub Preview */}
        </Box>

        {/* RIGHT */}
        <Box sx={{ flex: 1, display: "flex", justifyContent: "flex-end" }}>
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
