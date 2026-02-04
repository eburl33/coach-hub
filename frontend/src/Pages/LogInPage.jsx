import LogInLayout from "../layouts/LogInLayout";
import { NavLink } from "react-router-dom";

import * as React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import CssBaseline from "@mui/material/CssBaseline";
import FormControlLabel from "@mui/material/FormControlLabel";
import Divider from "@mui/material/Divider";
import FormLabel from "@mui/material/FormLabel";
import FormControl from "@mui/material/FormControl";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import MuiCard from "@mui/material/Card";
import { styled } from "@mui/material/styles";

/* Glass Login Card */
const Card = styled(MuiCard)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignSelf: "center",
  width: "100%",
  maxWidth: 450,
  padding: theme.spacing(4),
  gap: theme.spacing(2),

  /* gives room for the page title above */
  marginTop: 45,
  [theme.breakpoints.up("sm")]: {
    marginTop: 54,
  },

  /* Glass look */
  background: "rgba(255, 255, 255, 0.60)",
  border: "1px solid rgba(255, 255, 255, 0.28)",
  backdropFilter: "blur(18px)",
  WebkitBackdropFilter: "blur(18px)",
  boxShadow:
    "0 20px 60px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.35)",

  /* Rounded border like the rest of the site */
  borderRadius: 16,
  border: "1px solid rgba(255, 255, 255, 0.35)",

  /* Soft shadow */
  boxShadow:
    "0 8px 24px rgba(16, 24, 40, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.35)",

  overflow: "hidden",

  ...theme.applyStyles("dark", {
    background: "rgba(16, 24, 40, 0.55)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    boxShadow:
      "0 8px 24px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
  }),
}));

/* Page Container */
const SignInContainer = styled(Stack)(({ theme }) => ({
  minHeight: "100dvh",
  position: "relative",
  padding: theme.spacing(3),
  alignItems: "center",

  justifyContent: "flex-start",
  paddingTop: 130, // controls how high the card sits

  [theme.breakpoints.up("sm")]: {
    padding: theme.spacing(6),
    paddingTop: 150,
  },
}));

export default function LogInPage() {
  const [emailError, setEmailError] = React.useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = React.useState("");
  const [passwordError, setPasswordError] = React.useState(false);
  const [passwordErrorMessage, setPasswordErrorMessage] = React.useState("");

  const handleSubmit = (event) => {
    if (emailError || passwordError) {
      event.preventDefault();
      return;
    }
    const data = new FormData(event.currentTarget);
    console.log({
      email: data.get("email"),
      password: data.get("password"),
    });
  };

  const validateInputs = () => {
    const email = document.getElementById("email");
    const password = document.getElementById("password");

    let isValid = true;

    if (!email?.value || !/\S+@\S+\.\S+/.test(email.value)) {
      setEmailError(true);
      setEmailErrorMessage("Please enter a valid email address.");
      isValid = false;
    } else {
      setEmailError(false);
      setEmailErrorMessage("");
    }

    if (!password?.value || password.value.length < 6) {
      setPasswordError(true);
      setPasswordErrorMessage("Password must be at least 6 characters.");
      isValid = false;
    } else {
      setPasswordError(false);
      setPasswordErrorMessage("");
    }

    return isValid;
  };

  return (
    <LogInLayout>
      <CssBaseline enableColorScheme />

      <SignInContainer direction="column">
        {/* Brand Header */}
        <Box
          sx={{
            position: "absolute",
            top: { xs: 28, sm: 44 },
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 10,
            pointerEvents: "none",
            display: "inline-flex",
            flexDirection: "column",
            alignItems: "center",
            px: 2,
            py: 0.9,
            borderRadius: 999,
          }}
        >
          {/* Soft blended scrim */}
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              borderRadius: 999,

              // very soft contrast assist
              background:
                "linear-gradient(to bottom, rgba(0,0,0,0.34), rgba(0,0,0,0.18), rgba(0,0,0,0.08))",

              // subtle blur, not glassy
              backdropFilter: "blur(4px)",
              WebkitBackdropFilter: "blur(4px)",

              // no border = no sticker edge
              boxShadow: "0 6px 18px rgba(0,0,0,0.18)",

              zIndex: 0,
            }}
          />

          {/* Text layer */}
          <Box sx={{ position: "relative", zIndex: 1, textAlign: "center" }}>
            <Typography
              sx={{
                fontSize: { xs: 24, sm: 34 },
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.90)",
                lineHeight: 1.1,
                textShadow: "0 6px 18px rgba(0, 0, 0, 0.45)",
              }}
            >
              CoachHub
            </Typography>

            <Typography
              sx={{
                mt: 0.6,
                fontSize: 12,
                letterSpacing: "0.30em",
                textTransform: "uppercase",
                color: "rgba(255, 255, 255, 0.72)",
                lineHeight: 1.35,
                textShadow: "0 4px 12px rgba(0, 0, 0, 0.35)",
              }}
            >
              Train. Track. Transform.
            </Typography>
          </Box>
        </Box>

        {/* Login Card */}
        <Card variant="outlined">
          <Typography
            component="h1"
            variant="h5"
            sx={{ width: "100%", fontWeight: 600, opacity: 0.9 }}
          >
            Sign in
          </Typography>

          <Box
            component="form"
            onSubmit={handleSubmit}
            noValidate
            sx={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              gap: 2,
            }}
          >
            <FormControl>
              <FormLabel htmlFor="email">Email</FormLabel>
              <TextField
                // error={emailError}
                // helperText={emailErrorMessage}
                id="email"
                type="email"
                name="email"
                placeholder="your@email.com"
                autoComplete="email"
                autoFocus
                fullWidth
                variant="outlined"
                color={emailError ? "error" : "primary"}
              />
            </FormControl>

            <FormControl>
              <FormLabel htmlFor="password">Password</FormLabel>
              <TextField
                // error={passwordError}
                // helperText={passwordErrorMessage}
                name="password"
                placeholder="••••••"
                type="password"
                id="password"
                autoComplete="current-password"
                fullWidth
                variant="outlined"
                color={passwordError ? "error" : "primary"}
              />
            </FormControl>

            <FormControlLabel
              control={<Checkbox value="remember" color="primary" />}
              label="Remember me"
            />

            <Button
              component={NavLink}
              to="/"
              type="submit"
              fullWidth
              variant="contained"
              onClick={validateInputs}
            >
              Sign in
            </Button>

            <Link
              component="button"
              type="button"
              variant="body2"
              sx={{ alignSelf: "center" }}
            >
              Forgot your password?
            </Link>
          </Box>

          <Divider>or</Divider>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Typography sx={{ textAlign: "center" }}>
              Don&apos;t have an account?{" "}
              <Link component="button" variant="body2">
                Sign up
              </Link>
            </Typography>
          </Box>
        </Card>
      </SignInContainer>
    </LogInLayout>
  );
}
