import { createContext, useState, useMemo } from "react";
import { createTheme } from "@mui/material/styles";

// Color tokens for dark black + green theme
export const colorTokens = (mode) => ({
  ...(mode === "dark"
    ? {
        grey: {
          100: "#e0e0e0",
          200: "#c2c2c2",
          300: "#a3a3a3",
          400: "#858585",
          500: "#666666",
          600: "#4d4d4d",
          700: "#333333",
          800: "#1a1a1a",
          900: "#000000",
        },
        primary: {
          100: "#cccccc",
          200: "#999999",
          300: "#666666",
          400: "#333333",
          500: "#1a1a1a",
          600: "#141414",
          700: "#0f0f0f",
          800: "#080808",
          900: "#000000",
        },
        greenAccent: {
          100: "#ccf2cc",
          200: "#99cc99",
          300: "#66b266",
          400: "#33a033",
          500: "#008000", // main green
          600: "#006600",
          700: "#004d00",
          800: "#003300",
          900: "#001a00",
        },
      }
    : {
        grey: {
          100: "#f5f5f5",
          200: "#e0e0e0",
          300: "#c2c2c2",
          400: "#a3a3a3",
          500: "#858585",
          600: "#666666",
          700: "#525252",
          800: "#3d3d3d",
          900: "#292929",
        },
        primary: {
          100: "#f5f5f5",
          200: "#e0e0e0",
          300: "#c2c2c2",
          400: "#a3a3a3",
          500: "#858585",
          600: "#666666",
          700: "#525252",
          800: "#3d3d3d",
          900: "#292929",
        },
        greenAccent: {
          100: "#ccf2cc",
          200: "#99cc99",
          300: "#66b266",
          400: "#33a033",
          500: "#008000",
          600: "#006600",
          700: "#004d00",
          800: "#003300",
          900: "#001a00",
        },
      }),
});

// Theme settings
export const themeSettings = (mode) => {
  const tokens = colorTokens(mode);

  return {
    palette: {
      mode,
      ...(mode === "dark"
        ? {
            primary: { main: tokens.primary[900] }, // black
            secondary: { main: tokens.greenAccent[500] }, // green
            neutral: {
              dark: tokens.grey[700],
              main: tokens.grey[500],
              light: tokens.grey[100],
            },
            background: { default: tokens.primary[900] }, // black bg
          }
        : {
            primary: { main: tokens.primary[100] },
            secondary: { main: tokens.greenAccent[500] },
            neutral: {
              dark: tokens.grey[700],
              main: tokens.grey[500],
              light: tokens.grey[100],
            },
            background: { default: "#fcfcfc" },
          }),
    },
    typography: {
      fontFamily: ["Source Code Pro", "monospace"].join(","),
      fontSize: 12,
      h1: { fontSize: 40 },
      h2: { fontSize: 32 },
      h3: { fontSize: 24 },
      h4: { fontSize: 20 },
      h5: { fontSize: 16 },
      h6: { fontSize: 14 },
    },
  };
};

// Context
export const ColorModeContext = createContext({ toggleColorMode: () => {} });

// Hook
export const useMode = () => {
  const [mode, setMode] = useState("dark");

  const colorMode = useMemo(
    () => ({
      toggleColorMode: () => setMode((prev) => (prev === "light" ? "dark" : "light")),
    }),
    []
  );

  const theme = useMemo(() => createTheme(themeSettings(mode)), [mode]);

  return [theme, colorMode];
};
