import React, { useState } from "react";
import { Box, Button, TextField, Typography, useTheme } from "@mui/material";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:8080/auth/login";

export default function Login() {
  const theme = useTheme();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const redirectByRole = (role) => {
    if (role === "ADMIN") return navigate("/admin/dashboard");
    if (role === "ANALYST") return navigate("/analyst/dashboard");
    if (role === "MANAGER") return navigate("/manager/sales");
    return navigate("/not-authorized");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (res.status === 403) {
        setError("Access denied. You are not allowed to login.");
        return;
      }

      if (res.status === 401) {
        setError("Invalid email or password");
        return;
      }

      const data = await res.json();
      localStorage.setItem("token", data.token);

      const payload = JSON.parse(atob(data.token.split(".")[1]));
      const user = { id:payload.id, name: payload.sub, role: payload.role };

      localStorage.setItem("user", JSON.stringify(user));

      
      redirectByRole(user.role);

    } catch (err) {
      console.error(err);
      setError("Server error. Please try again later.");
    }
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      height="100vh"
      bgcolor={theme.palette.primary.main}
      color={theme.palette.grey[100]}
      p={3}
    >
      <Box
        component="form"
        onSubmit={handleLogin}
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          width: 360,
          bgcolor: theme.palette.background.paper,
          p: 4,
          borderRadius: 2,
          boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
        }}
      >
        <Typography variant="h5" textAlign="center" mb={2}>
          Login
        </Typography>

        <TextField
          label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          size="small"
        />

        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          size="small"
        />

        {error && (
          <Typography color="error" fontSize={14}>
            {error}
          </Typography>
        )}

        <Button
          type="submit"
          variant="contained"
          sx={{ bgcolor: theme.palette.secondary.main }}
        >
          Login
        </Button>
      </Box>
    </Box>
  );
}
