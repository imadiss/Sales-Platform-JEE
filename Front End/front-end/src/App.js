import { ColorModeContext, useMode } from "./theme";
import { CssBaseline, ThemeProvider } from "@mui/material";
import AdminRoutes from "./pages/Admin/Routes.jsx";
import AnalystRoutes from "./pages/Analyst/Routes.jsx";
import ManagerRoutes from "./pages/Manager/Routes.jsx";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/login";
import { Navigate } from "react-router-dom";
import RoleRoute from "./pages/routesProtection.jsx";

function App() {
  const [theme, colorMode] = useMode();

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div className="app">
          <main className="content">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/Admin/*" element={
                                                          <RoleRoute allowedRoles={["ADMIN"]}>
                                                            <AdminRoutes />
                                                          </RoleRoute>
                                                            }
                                                          />
                <Route path="/Analyst/*" element={
                                                          <RoleRoute allowedRoles={["ANALYST"]}>
                                                            <AnalystRoutes />
                                                          </RoleRoute>
                                                            }
                                                          />
                <Route path="/Manager/*" element={
                                                          <RoleRoute allowedRoles={["MANAGER"]}>
                                                            <ManagerRoutes />
                                                          </RoleRoute>
                                                            }
                                                          />
                <Route path="*" element={<Navigate to="/login" />} />
              </Routes>

          </main>
        </div>
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export default App;
